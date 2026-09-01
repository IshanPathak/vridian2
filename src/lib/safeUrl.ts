/**
 * Sanitize outbound / user-supplied URLs before save or render.
 * Rejects javascript:, data:, vbscript:, and other non-navigational schemes.
 */

const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:'])

function looksDangerous(raw: string): boolean {
  const lower = raw.trim().toLowerCase()
  return (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('blob:')
  )
}

/** True when the string is safe to use as an href (absolute http(s)/mailto/tel, or same-origin path). */
export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url) return false
  const trimmed = url.trim()
  if (!trimmed || looksDangerous(trimmed)) return false

  // Same-origin relative paths (not protocol-relative //evil.com)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true

  try {
    const parsed = new URL(trimmed)
    return ALLOWED_PROTOCOLS.has(parsed.protocol)
  } catch {
    return false
  }
}

/** Return the trimmed URL if safe, otherwise `fallback` (default empty). */
export function safeUrl(url: string | undefined | null, fallback = ''): string {
  if (!url) return fallback
  const trimmed = url.trim()
  return isSafeUrl(trimmed) ? trimmed : fallback
}

/** Drop unsafe optional URL fields; leave empty strings as empty. */
export function sanitizeOptionalUrl(url: string | undefined | null): string | undefined {
  if (url == null) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined
  return isSafeUrl(trimmed) ? trimmed : undefined
}
