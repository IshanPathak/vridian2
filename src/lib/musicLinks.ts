import type { Release } from '../types/content'

/** Direct link for a release — never falls back to Linktree */
export function getReleaseUrl(release: Release): string {
  if (release.url) return release.url
  return `https://www.beatport.com/search?query=${encodeURIComponent(`Vridian ${release.title}`)}`
}

export function isExternalMusicUrl(url: string): boolean {
  return !url.includes('linktr.ee')
}