import type { SiteContent, Release, MixLink } from '../types/content'
import { DEFAULT_CONTENT } from './defaultContent'
import { fetchFromSanity, sanityConfigured, type SanityPayload } from './sanity'
import { applyAutoArchive } from './autoArchive'
import { sanitizeSiteContentUrls } from './sanitizeContent'
import { sanitizeOptionalUrl } from './safeUrl'
import {
  checkAdminCredentials,
  checkAdminPin,
  isAdminSession,
  setAdminSession,
  ADMIN_PIN,
} from './adminAuth'

const STORAGE_KEY = 'vridian-site-content-v2'

function mergeReleases(stored?: Release[]): Release[] {
  if (!stored) return DEFAULT_CONTENT.releases

  return stored.map((release) => {
    const fallback = DEFAULT_CONTENT.releases.find((item) => item.title === release.title)
    return {
      ...fallback,
      ...release,
      imageUrl: release.imageUrl || fallback?.imageUrl,
      url: release.url || fallback?.url,
    }
  })
}

function mergeMixes(stored?: MixLink[]): MixLink[] {
  const filtered = (stored ?? []).filter(
    (mix) => !mix.title.toLowerCase().includes('itsallwarped'),
  )

  return DEFAULT_CONTENT.mixes.map((defaultMix) => {
    const storedMix = filtered.find(
      (item) => item.href === defaultMix.href || item.title === defaultMix.title,
    )
    const staleProfile =
      storedMix?.href === 'https://soundcloud.com/vridianmusic' ||
      storedMix?.href === 'https://soundcloud.com/vridianmusic/'

    return {
      ...defaultMix,
      ...storedMix,
      href: staleProfile ? defaultMix.href : storedMix?.href || defaultMix.href,
      imageUrl: storedMix?.imageUrl || defaultMix.imageUrl,
    }
  })
}

function mergeContent(partial: Partial<SiteContent>): SiteContent {
  return applyAutoArchive({
    artist: { ...DEFAULT_CONTENT.artist, ...partial.artist },
    releases: mergeReleases(partial.releases),
    mixes: mergeMixes(partial.mixes),
    posts: partial.posts ?? DEFAULT_CONTENT.posts,
    vridianGigs: partial.vridianGigs ?? DEFAULT_CONTENT.vridianGigs,
    dftaGigs: partial.dftaGigs ?? DEFAULT_CONTENT.dftaGigs,
    socialLinks: partial.socialLinks ?? DEFAULT_CONTENT.socialLinks,
    banner: {
      enabled: true,
      showGigs: true,
      ...DEFAULT_CONTENT.banner,
      ...partial.banner,
    },
  })
}

export function loadFromStorage(): SiteContent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return mergeContent(JSON.parse(raw) as Partial<SiteContent>)
  } catch {
    return null
  }
}

export function saveToStorage(content: SiteContent) {
  const cleaned = sanitizeSiteContentUrls(applyAutoArchive(content))
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned))
  window.dispatchEvent(new Event('vridian-content-updated'))
}

export async function loadPublishedContent(): Promise<SiteContent | null> {
  try {
    const res = await fetch('/content.json', { cache: 'no-store' })
    if (!res.ok) return null
    return mergeContent((await res.json()) as Partial<SiteContent>)
  } catch {
    return null
  }
}

/**
 * Extras Sanity carries that the flat SiteContent shape can't — gig posters and
 * ticket links, keyed by the gig's DD.MM.YY date.
 */
export let sanityExtras: Pick<SanityPayload, 'gigPosters' | 'ticketUrls'> = {
  gigPosters: {},
  ticketUrls: {},
}

export async function loadFromSanity(): Promise<SiteContent | null> {
  if (!sanityConfigured) return null
  const payload = await fetchFromSanity()
  if (!payload) return null

  const ticketUrls: Record<string, string> = {}
  for (const [key, url] of Object.entries(payload.ticketUrls)) {
    const safe = sanitizeOptionalUrl(url)
    if (safe) ticketUrls[key] = safe
  }

  sanityExtras = { gigPosters: payload.gigPosters, ticketUrls }

  const p = payload.content
  return applyAutoArchive({
    artist: { ...DEFAULT_CONTENT.artist, ...p.artist },
    releases: p.releases ?? DEFAULT_CONTENT.releases,
    mixes: p.mixes ?? DEFAULT_CONTENT.mixes,
    posts: p.posts ?? DEFAULT_CONTENT.posts,
    vridianGigs: p.vridianGigs ?? DEFAULT_CONTENT.vridianGigs,
    dftaGigs: p.dftaGigs ?? DEFAULT_CONTENT.dftaGigs,
    socialLinks: p.socialLinks ?? DEFAULT_CONTENT.socialLinks,
    banner: {
      enabled: true,
      showGigs: true,
      ...DEFAULT_CONTENT.banner,
      ...p.banner,
    },
  })
}

/**
 * Source order: Sanity (what the team edits) → the legacy /admin draft kept in
 * this browser → the committed content.json → the built-in defaults. Each step
 * is a fallback, so the site never renders empty.
 *
 * After load, gig `past` flags are recomputed from dates (auto-archive).
 */
export async function loadSiteContent(): Promise<SiteContent> {
  const live = await loadFromSanity()
  if (live) return applyAutoArchive(live)

  const stored = loadFromStorage()
  if (stored) return applyAutoArchive(stored)

  const published = await loadPublishedContent()
  return applyAutoArchive(published ?? DEFAULT_CONTENT)
}

export function exportContentJson(content: SiteContent) {
  const cleaned = sanitizeSiteContentUrls(applyAutoArchive(content))
  const blob = new Blob([JSON.stringify(cleaned, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'content.json'
  a.click()
  URL.revokeObjectURL(url)
}

// Re-export auth helpers so existing AdminPage imports from contentStore keep working.
export {
  checkAdminCredentials,
  checkAdminPin,
  isAdminSession,
  setAdminSession,
  ADMIN_PIN,
}
