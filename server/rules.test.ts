import { expect, it } from 'vitest'
import { analyze, classify, rules } from './rules.ts'
import type { Observation } from './parser.ts'
import { link } from './links.ts'
const blank: Observation = {
  subject: '',
  sender: '',
  reply: '',
  body: '',
  name: '',
  routes: 0,
  auth: {},
  trusted: false,
  links: [],
  files: [],
  missing: ['No headers'],
}
const brands = { Example: 'example.com' }
const risk: Observation = {
  ...blank,
  sender: 'examp1e.com',
  reply: 'example.org',
  name: 'Example',
  trusted: true,
  auth: { spf: 'fail', dkim: 'fail', dmarc: 'fail' },
  body: 'Urgent dear customer, send your OTP and wire funds',
  links: [
    link('http://192.0.2.1', 'https://example.com')!,
    link('http://bit.ly')!,
    link('https://a@bücher.example')!,
  ],
  files: [{ suffix: '.pdf.exe', type: 'unknown', size: 0 }],
}
for (const rule of rules)
  it(rule.id + ' positive, negative, unknown', () => {
    const triggered = (o: Observation) => analyze(o, brands).findings.filter((f) => f.id === rule.id)
    expect(triggered(risk)).toHaveLength(1)
    expect(triggered(blank)).toHaveLength(0)
    expect(
      triggered({
        ...blank,
        sender: 'example.com',
        reply: 'a.example.com',
        body: 'Hello',
        auth: { spf: 'pass', dkim: 'pass', dmarc: 'pass' },
        trusted: true,
        links: [link('https://example.com')!],
        files: [{ suffix: '.txt', type: 'text/plain', size: 0 }],
      }),
    ).toHaveLength(0)
  })
it('caps and trust', () => {
  expect(analyze(risk, brands).score).toBe(100)
  for (const [field, score] of [
    [{ auth: risk.auth, trusted: true }, 30],
    [{ body: risk.body }, 35],
    [{ links: risk.links }, 40],
    [{ files: risk.files }, 30],
    [{ name: risk.name, sender: risk.sender, reply: risk.reply }, 35],
    [{ auth: risk.auth }, 0],
  ] as const)
    expect(analyze({ ...blank, ...field }, brands).score).toBe(score)
  expect([29, 30, 59, 60].map((n) => classify(n, false))).toEqual([
    'Safe',
    'Suspicious',
    'Suspicious',
    'Phishing',
  ])
  expect(classify(0, true)).toBe('Review required')
})
