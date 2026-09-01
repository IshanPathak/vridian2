import type { Gig, MixLink, Post, Release, SiteContent, SocialLink } from '../types/content'

/**
 * Sanity read layer, deliberately dependency-free.
 *
 * The public GROQ endpoint is plain HTTP and image URLs are derivable from the
 * asset ref, so the site needs no SDK — nothing to install, nothing to keep in
 * step with the studio. Writes happen in the Studio, never here.
 */

export const SANITY_PROJECT_ID = import.meta.env.VITE_SANITY_PROJECT_ID as string | undefined
export const SANITY_DATASET = (import.meta.env.VITE_SANITY_DATASET as string) || 'production'
const API_VERSION = '2024-10-01'

export const sanityConfigured = Boolean(SANITY_PROJECT_ID)

/** `image-abc123-1200x1200-jpg` → a CDN URL, optionally width-capped. */
export function imageUrlFromRef(ref?: string, width?: number): string | undefined {
  if (!ref || !SANITY_PROJECT_ID) return undefined
  const m = ref.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/)
  if (!m) return undefined
  const base = `https://cdn.sanity.io/images/${SANITY_PROJECT_ID}/${SANITY_DATASET}/${m[1]}-${m[2]}.${m[3]}`
  return width ? `${base}?w=${width}&auto=format&fit=max` : `${base}?auto=format`
}

/** "2026-09-11" → "11.09.26", the format the components already speak. */
function isoToShort(iso?: string): string {
  if (!iso) return ''
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return iso
  return `${m[3]}.${m[2]}.${m[1].slice(2)}`
}

function isPast(iso?: string): boolean {
  if (!iso) return false
  const d = new Date(`${iso}T23:59:59`)
  return d.getTime() < Date.now()
}

const QUERY = `{
  "settings": *[_type == "siteSettings"][0]{
    name, realName, city, bio, email, booking, links, socialLinks
  },
  "gigs": *[_type == "gig"] | order(date desc){
    date, artists, venue, city, time, ticketUrl, brand,
    "posters": posters[]{ kind, lead, "ref": image.asset._ref }
  },
  "releases": *[_type == "release"] | order(releaseDate desc){
    title, releaseDate, type, label, collab, url, "coverRef": cover.asset._ref
  },
  "mixes": *[_type == "mix"] | order(publishedAt desc){
    title, href, type, publishedAt, "coverRef": cover.asset._ref
  },
  "posts": *[_type == "post"] | order(publishedAt desc){
    _id, title, body, url, publishedAt
  }
}`

interface RawGig {
  date?: string
  artists?: string
  venue?: string
  city?: string
  time?: string
  ticketUrl?: string
  brand?: string
  posters?: { kind?: string; lead?: boolean; ref?: string }[]
}

function toGig(g: RawGig): Gig {
  const leadPoster = (g.posters ?? []).find((p) => p.lead) ?? g.posters?.[0]
  const posterUrl = imageUrlFromRef(leadPoster?.ref, 1400)
  return {
    date: isoToShort(g.date),
    artists: g.artists ?? '',
    venue: [g.venue, g.city].filter(Boolean).join(', '),
    time: g.time ?? '',
    past: isPast(g.date),
    ticketUrl: g.ticketUrl || undefined,
    posterUrl,
  }
}

export interface SanityPayload {
  content: Partial<SiteContent>
  /** Everything the DFTA page needs that the flat SiteContent shape can't carry. */
  gigPosters: Record<string, { src: string; kind: string; lead: boolean }[]>
  ticketUrls: Record<string, string>
}

export async function fetchFromSanity(signal?: AbortSignal): Promise<SanityPayload | null> {
  if (!SANITY_PROJECT_ID) return null

  const url =
    `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}` +
    `/data/query/${SANITY_DATASET}?query=${encodeURIComponent(QUERY)}`

  let json: { result?: Record<string, unknown> }
  try {
    const res = await fetch(url, { signal })
    if (!res.ok) return null
    json = await res.json()
  } catch {
    return null
  }

  const r = json.result
  if (!r) return null

  const settings = (r.settings ?? {}) as Record<string, any>
  const rawGigs = (r.gigs ?? []) as RawGig[]
  const rawReleases = (r.releases ?? []) as Record<string, any>[]
  const rawMixes = (r.mixes ?? []) as Record<string, any>[]
  const rawPosts = (r.posts ?? []) as Record<string, any>[]

  // Nothing published yet — let the caller fall through to its other sources.
  if (!settings.name && rawGigs.length === 0 && rawReleases.length === 0) return null

  const gigPosters: SanityPayload['gigPosters'] = {}
  const ticketUrls: SanityPayload['ticketUrls'] = {}

  for (const g of rawGigs) {
    const key = isoToShort(g.date)
    if (g.ticketUrl) ticketUrls[key] = g.ticketUrl
    const posters = (g.posters ?? [])
      .map((p) => {
        const src = imageUrlFromRef(p.ref, 1400)
        return src ? { src, kind: p.kind ?? 'Poster', lead: Boolean(p.lead) } : null
      })
      .filter((p): p is { src: string; kind: string; lead: boolean } => p !== null)
    if (posters.length) gigPosters[key] = posters
  }

  const releases: Release[] = rawReleases.map((x) => ({
    title: x.title ?? '',
    type: x.type ?? 'Release',
    label: x.label ?? '',
    year: (x.releaseDate ?? '').slice(0, 4),
    collab: x.collab || undefined,
    url: x.url || undefined,
    imageUrl: imageUrlFromRef(x.coverRef, 1000),
  }))

  const mixes: MixLink[] = rawMixes.map((x) => ({
    title: x.title ?? '',
    href: x.href ?? '',
    type: x.type || undefined,
    imageUrl: imageUrlFromRef(x.coverRef, 600),
  }))

  const posts: Post[] = rawPosts.map((x) => ({
    id: String(x._id ?? x.title ?? ''),
    title: x.title ?? '',
    body: x.body ?? '',
    url: x.url || undefined,
    createdAt: x.publishedAt ?? '',
  }))

  const socialLinks: SocialLink[] = ((settings.socialLinks ?? []) as Record<string, any>[])
    .filter((l) => l?.label && l?.href)
    .map((l) => ({ label: l.label, href: l.href }))

  const links = (settings.links ?? {}) as Record<string, string>

  const content: Partial<SiteContent> = {
    releases: releases.length ? releases : undefined,
    mixes: mixes.length ? mixes : undefined,
    posts,
    vridianGigs: rawGigs.filter((g) => g.brand !== 'dfta').map(toGig),
    dftaGigs: rawGigs.filter((g) => g.brand === 'dfta' || g.brand === 'both').map(toGig),
    socialLinks: socialLinks.length ? socialLinks : undefined,
  }

  if (settings.name) {
    content.artist = {
      name: settings.name,
      realName: settings.realName ?? '',
      city: settings.city ?? '',
      bio: settings.bio ?? '',
      email: settings.email ?? '',
      booking: settings.booking ?? '',
      fanlink: links.fanlink ?? '',
      linktree: links.linktree ?? '',
      soundcloud: links.soundcloud ?? '',
      beatport: links.beatport ?? '',
      ra: links.ra ?? '',
      spotify: links.spotify ?? '',
      bandcamp: links.bandcamp ?? '',
      instagram: links.instagram ?? '',
    }
  }

  return { content, gigPosters, ticketUrls }
}
