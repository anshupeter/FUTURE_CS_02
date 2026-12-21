import { simpleParser } from 'mailparser'
import { parseFragment, type DefaultTreeAdapterMap } from 'parse5'
import { link, type Link } from './links.ts'
import { maxBytes } from '../shared.ts'
import { clean } from './privacy.ts'
import { domainToASCII } from 'node:url'
function senderHost(address?: string) {
  const at = address?.lastIndexOf('@') ?? -1
  if (!address || at <= 0) return ''
  const host = address.slice(at + 1)
  if (/[\s/:?#<>\\]/.test(host)) return ''
  return domainToASCII(host).replace(/\.$/, '')
}

export interface Observation {
  subject: string
  sender: string
  name: string
  reply: string
  body: string
  routes: number
  auth: Record<string, string>
  trusted: boolean
  links: Link[]
  files: { suffix: string; type: string; size: number }[]
  missing: string[]
}
export async function parse(raw: Buffer, boundary: string, eml = false): Promise<Observation> {
  if (!raw.length || raw.length > maxBytes || raw.includes(0)) throw Error()
  const source = raw.toString()
  if (!source.trim() || /[\x01-\x08\x0e-\x1f]/.test(source)) throw Error()
  const headers = source.split(/\r?\n\r?\n/, 1)[0]
  const hasHeaders =
    /^(?:from|to|date|received|subject|reply-to|authentication-results|content-type|mime-version|message-id):/im.test(
      headers,
    )
  if (eml && !hasHeaders) throw Error()
  let parts = 1
  for (const line of source.split(/\r?\n/)) if (line.startsWith('--') && ++parts > 100) throw Error()
  for (const m of source
    .replace(/\r?\n[ \t]+/g, ' ')
    .matchAll(/^content-type:[ \t]*multipart\/[^\r\n;]+(.*)$/gim)) {
    const b = m[1].match(/boundary\s*=\s*"?([^";\s]+)/i)?.[1]
    if (!b || !source.includes('--' + b + '--')) throw Error()
  }
  if (/^content-type:\s*multipart\//im.test(headers) && !/^--/m.test(source)) throw Error()
  const mail = await simpleParser(hasHeaders ? raw : Buffer.from('\r\n' + source), {
    skipHtmlToText: true,
    skipTextToHtml: true,
    skipImageLinks: true,
  })
  const sender = senderHost(mail.from?.value[0]?.address)
  const reply = senderHost(mail.replyTo?.value[0]?.address)
  const lines = mail.headerLines.filter((h) => h.key === 'authentication-results')
  const result = lines[0]?.line.replace(/^.*?:/, '').trim() || ''
  const trusted =
    !!boundary &&
    lines.length === 1 &&
    result.split(';')[0].trim().toLowerCase() === boundary.toLowerCase()
  const auth: Record<string, string> = {}
  for (const key of ['spf', 'dkim', 'dmarc']) {
    auth[key] =
      result
        .match(
          new RegExp(
            '(?:^|;)\\s*' + key + '\\s*=\\s*(pass|fail|softfail|neutral|none|temperror|permerror)\\b',
            'i',
          ),
        )?.[1]
        .toLowerCase() || 'unknown'
  }
  const missing: string[] = []
  const links: Link[] = []
  function add(raw: string, label?: string) {
    const item = link(raw, label)
    if (!item) {
      if (!missing.includes('Unsupported URL')) missing.push('Unsupported URL')
      return
    }
    if (links.length >= 500) throw Error()
    links.push(item)
  }
  let body = mail.text || ''
  if (body.length > 200000) throw Error()
  if (mail.html) {
    function walk(n: DefaultTreeAdapterMap['node']): string {
      if (n.nodeName === '#text' && 'value' in n) return n.value
      if (!('childNodes' in n) || ['script', 'style', 'template', 'head'].includes(n.nodeName)) return ''
      const text = n.childNodes.map(walk).join(' ')
      if ('attrs' in n && n.nodeName === 'a') {
        const href = n.attrs.find((a) => a.name === 'href')?.value
        if (href) add(href, text)
      }
      return text
    }
    body += '\n' + walk(parseFragment(mail.html))
  }
  if (body.length > 200000 || mail.attachments.length >= 100) throw Error()
  for (const m of body.matchAll(/https?:\/\/[^\s<>"']+/gi)) add(m[0].replace(/[.,)]$/, ''))
  if (
    mail.headerLines.filter((h) => h.key === 'from').length !== 1 ||
    !sender.includes('.') ||
    mail.from?.value.length !== 1
  )
    missing.push('Sender unknown or ambiguous')
  if (mail.attachments.some((a) => !a.filename)) missing.push('Attachment filename unavailable')
  if (mail.headerLines.some((h) => h.key === 'reply-to') && !reply) missing.push('Reply-To unavailable')
  if (!body.trim()) missing.push('Body unavailable')
  if (!trusted) missing.push('Unverified authentication')
  if (Object.values(auth).some((v) => !['pass', 'fail'].includes(v)))
    missing.push('Missing authentication results')
  if (!hasHeaders) missing.push('No MIME headers or attachment inventory')
  return {
    subject: mail.subject || '',
    sender,
    name: mail.from?.value[0]?.name || '',
    reply,
    body,
    links,
    auth,
    trusted,
    missing,
    routes: mail.headerLines.filter((h) => h.key === 'received').length,
    files: mail.attachments.map((a) => ({
      suffix: (a.filename || '').toLowerCase().match(/(?:\.[a-z0-9]{1,8}){1,2}$/)?.[0] || 'unknown',
      type: clean(a.contentType),
      size: a.size,
    })),
  }
}
