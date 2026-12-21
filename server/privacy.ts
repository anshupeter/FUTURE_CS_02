export function clean(input: string) {
  return input
    .normalize('NFKC')
    .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/(?:https?|ftp):\/\/[^\s<>]+|www\.\S+/gi, '[link]')
    .replace(/\S+/g, (word) => (word.includes('@') ? '[address]' : word))
    .replace(
      /\b(?:bearer|token|secret|password|otp|api[_ -]?key|id)(?:\s*[:=]\s*|\s+)\S+/gi,
      '[private]',
    )
    .replace(/[?&#]\S+|[a-z0-9_+/=-]{20,}|\d{4,}/gi, '[private]')
    .replace(/[<>]/g, '')
    .replaceAll('.', '[.]')
    .trim()
}
export function hostText(host: string) {
  return host
    .replace(/[a-z0-9_-]{24,}/gi, '[private]')
    .replaceAll('.', '[.]')
    .replaceAll(':', '[:]')
}
