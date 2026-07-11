import type { SiteContent, Release, MixLink } from '../types/content'
import { DEFAULT_CONTENT } from './defaultContent'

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
  return {
    artist: { ...DEFAULT_CONTENT.artist, ...partial.artist },
    releases: mergeReleases(partial.releases),
    mixes: mergeMixes(partial.mixes),
    posts: partial.posts ?? DEFAULT_CONTENT.posts,
    vridianGigs: partial.vridianGigs ?? DEFAULT_CONTENT.vridianGigs,
    dftaGigs: partial.dftaGigs ?? DEFAULT_CONTENT.dftaGigs,
    socialLinks: partial.socialLinks ?? DEFAULT_CONTENT.socialLinks,
  }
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(content))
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

export function loadSiteContent(): Promise<SiteContent> {
  const stored = loadFromStorage()
  if (stored) return Promise.resolve(stored)

  return loadPublishedContent().then((published) => published ?? DEFAULT_CONTENT)
}

export function exportContentJson(content: SiteContent) {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'content.json'
  a.click()
  URL.revokeObjectURL(url)
}

export const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || 'vridian'

export function isAdminSession(): boolean {
  return sessionStorage.getItem('vridian-admin') === '1'
}

export function setAdminSession(active: boolean) {
  if (active) sessionStorage.setItem('vridian-admin', '1')
  else sessionStorage.removeItem('vridian-admin')
}
