import type { Release } from '../types/content'
import { safeUrl } from './safeUrl'

/** Direct link for a release — never falls back to Linktree */
export function getReleaseUrl(release: Release): string {
  const direct = safeUrl(release.url)
  if (direct) return direct
  return `https://www.beatport.com/search?query=${encodeURIComponent(`Vridian ${release.title}`)}`
}

export function isExternalMusicUrl(url: string): boolean {
  return !url.includes('linktr.ee')
}
