import {
  caps,
  version,
  type Analysis,
  type Rule,
  type Evidence,
  type Finding,
  type Group,
} from '../shared.ts'
import type { Observation } from './parser.ts'
import { domain } from './links.ts'
import { clean, hostText } from './privacy.ts'

const rows: [Group, number, string, string, string][] = [
  ['auth', 15, 'Recorded SPF failure', 'Check the receiving gateway log', 'spf=fail'],
  ['auth', 10, 'Recorded DKIM failure', 'Ask IT to inspect the signature result', 'dkim=fail'],
  ['auth', 25, 'Recorded DMARC failure', 'Confirm the sender independently', 'dmarc=fail'],
  [
    'identity',
    15,
    'Replies go to another domain',
    'Use a known contact address',
    'example.com vs example.org',
  ],
  [
    'identity',
    20,
    'Display name claims another brand',
    'Check the official directory',
    'Example via example.org',
  ],
  ['language', 10, 'Pressure to act quickly', 'Pause and confirm the deadline', 'urgent'],
  ['language', 5, 'Generic greeting', 'Check who sent the request', 'Dear customer'],
  ['language', 25, 'Request for credentials', 'Never share a password or code', 'send your OTP'],
  ['URL', 20, 'Numeric destination', 'Use a trusted bookmark', '192[.]0[.]2[.]1'],
  ['URL', 5, 'Unencrypted HTTP link', 'Use the official secure site', 'hxxp://example[.]com'],
  ['URL', 10, 'Short link hides destination', 'Ask for the original destination', 'bit[.]ly'],
  [
    'URL',
    20,
    'Displayed domain differs from link',
    'Avoid the link and verify separately',
    'example.com → example.org',
  ],
  ['attachment', 25, 'Executable or script extension', 'Do not open the file', '.exe'],
  ['attachment', 20, 'Disguised file extension', 'Report the unexpected file', '.pdf.exe'],
  [
    'identity',
    20,
    'Sender resembles a configured brand',
    'Check spelling against the directory',
    'examp1e.com',
  ],
  ['URL', 10, 'Internationalized host encoding', 'Check the domain spelling', 'xn--'],
  ['language', 15, 'Payment or banking request', 'Call a known finance contact', 'wire funds'],
  ['URL', 15, 'User information or encoded host', 'Navigate independently', '%65xample.com'],
]
export const rules: Rule[] = rows.map(([group, weight, explanation, mitigation, example], i) => ({
  id: 'PH-' + String(i + 1).padStart(3, '0'),
  group,
  weight,
  explanation,
  mitigation,
  example,
}))
export function classify(score: number, incomplete: boolean) {
  return score >= 60 ? 'Phishing' : score >= 30 ? 'Suspicious' : incomplete ? 'Review required' : 'Safe'
}
export function analyze(o: Observation, brands: Record<string, string>): Analysis {
  const findings: Finding[] = [],
    evidence: Evidence[] = []
  function record(field: string, excerpt: string, provenance: string) {
    const e = { field, excerpt, provenance }
    evidence.push(e)
    return e
  }
  function hit(n: number, e: Evidence) {
    const rule = rules[n - 1]
    const existing = findings.find((f) => f.id === rule.id)
    if (existing) existing.evidence.push(e)
    else findings.push({ ...rule, evidence: [e] })
  }
  const sender = hostText(o.sender) || 'Unknown'
  const from = record('From', sender, 'Header')
  const reply = record('Reply-To', hostText(o.reply) || 'Unknown', 'Header')
  record('Received', o.routes ? o.routes + ' recorded hops' : 'Unknown', 'Header')
  for (const [i, key] of ['spf', 'dkim', 'dmarc'].entries()) {
    const e = record(
      key.toUpperCase(),
      o.auth[key] || 'unknown',
      o.trusted ? 'Configured receiver assertion' : 'Unverified assertion',
    )
    if (o.trusted && o.auth[key] === 'fail') hit(i + 1, e)
  }
  const d = domain(o.sender)
  if (d && o.reply && domain(o.reply) !== d) {
    hit(4, from)
    hit(4, reply)
  }
  for (const [name, host] of Object.entries(brands)) {
    const target = domain(host)
    if (!d || d === target) continue
    if (
      o.name
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .includes(name.toLowerCase())
    )
      hit(5, record('Brand', clean(name) + ' via ' + sender, 'Display name'))
    if (d.length === target.length && [...d].filter((c, i) => target[i] !== c).length === 1)
      hit(15, record('Lookalike', sender + ' vs ' + hostText(target), 'Header'))
  }
  const phrases: [number, RegExp][] = [
    [
      6,
      /\b(urgent(?:ly)?|immediately|act now|within \d+ hours?|account (?:will be )?suspended|final warning)\b/i,
    ],
    [7, /\bdear (customer|user|member|client|sir|madam)\b/i],
    [
      8,
      /\b(?:send|enter|share|provide|confirm|verify|submit|reply with)\b.{0,40}?\b(?:password|otp|one.time (?:code|password)|verification code)\b/i,
    ],
    [
      17,
      /\b(?:wire (?:funds|money|transfer)|(?:make|send|process|release) (?:a |the )?payment|(?:change|update) (?:your |our )?bank|pay (?:the |this )?invoice)\b/i,
    ],
  ]
  for (const [field, value] of [
    ['Subject', o.subject],
    ['Body', o.body],
  ]) {
    for (const [n, re] of phrases) {
      const match = value.match(re)
      if (match) hit(n, record(field, clean(match[0]), 'Phrase'))
    }
  }
  if (o.body.trim()) record('Body', clean(o.body).slice(0, 320), 'Redacted excerpt')
  for (const u of o.links) {
    const e = record('URL', u.excerpt, 'Destination')
    if (u.ip) hit(9, e)
    if (u.http) hit(10, e)
    if (['bit.ly', 't.co', 'tinyurl.com', 'is.gd', 'goo.gl'].includes(u.host)) hit(11, e)
    if (u.mismatch) hit(12, e)
    if (/(^|\.)xn--/.test(u.host)) hit(16, e)
    if (u.masked) hit(18, e)
  }
  for (const f of o.files) {
    const e = record(
      'Attachment',
      f.suffix + ' / ' + f.type + ' / ' + f.size + ' bytes',
      'Metadata only',
    )
    if (/\.(exe|js|scr|bat|cmd|com|vbs|ps1|msi|hta|jar|lnk)$/.test(f.suffix)) {
      hit(13, e)
      if (/^\.(pdf|txt|docx?|xlsx?|jpe?g|png|zip)\./.test(f.suffix)) hit(14, e)
    }
  }
  const score = Math.min(
    100,
    Object.entries(caps).reduce(
      (sum, [g, cap]) =>
        sum +
        Math.min(
          cap,
          findings.filter((f) => f.group === g).reduce((s, f) => s + f.weight, 0),
        ),
      0,
    ),
  )
  return {
    sender,
    subject: clean(o.subject).slice(0, 180) || 'No subject',
    completeness: o.missing,
    score,
    provisionalVerdict: classify(score, !!o.missing.length),
    findings,
    evidence,
    rulesVersion: version,
  }
}
