import { getDomain } from 'tldts'
import { isIP } from 'node:net'
import { hostText } from './privacy.ts'
export function domain(host: string) {
  return getDomain(host, { allowPrivateDomains: true }) || host.toLowerCase()
}
export function link(raw: string, label = '') {
  try {
    if (raw.length > 4096) return
    const u = new URL(raw)
    if (!['http:', 'https:'].includes(u.protocol)) return
    const host = u.hostname.replace(/\.$/, '')
    const shown = label
      .slice(0, 512)
      .trim()
      .match(/^(?:https?:\/\/)?([\w.-]+\.[a-z]{2,})(?:[/:?#]|$)/i)?.[1]
    const mismatch = !!shown && domain(shown) !== domain(host)
    const masked = !!(u.username || u.password || raw.split(/[\\/]/)[2]?.includes('%'))
    const excerpt =
      (shown ? 'Displayed ' + hostText(shown) + ' → ' : '') +
      u.protocol.replace('http', 'hxxp') +
      '//' +
      hostText(host) +
      (masked ? ' (obfuscated)' : '')
    return {
      host,
      excerpt,
      mismatch,
      masked,
      ip: !!isIP(host.replace(/[[\]]/g, '')),
      http: u.protocol === 'http:',
    }
  } catch {
    return
  }
}
export type Link = NonNullable<ReturnType<typeof link>>
