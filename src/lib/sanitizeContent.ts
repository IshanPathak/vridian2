import type { Gig, SiteContent } from '../types/content'
import { sanitizeOptionalUrl } from './safeUrl'

function sanitizePosterUrl(url: string | undefined): string | undefined {
  if (!url) return undefined
  const trimmed = url.trim()
  if (!trimmed) return undefined
  // Admin FileReader previews; only allow image data URLs (not arbitrary data:)
  if (/^data:image\/[a-z0-9.+-]+;base64,/i.test(trimmed)) return trimmed
  return sanitizeOptionalUrl(trimmed)
}

function sanitizeGig(gig: Gig): Gig {
  return {
    ...gig,
    ticketUrl: sanitizeOptionalUrl(gig.ticketUrl),
    posterUrl: sanitizePosterUrl(gig.posterUrl),
  }
}

/**
 * Strip unsafe external URLs from content before persist / publish.
 * Covers ticket links, social hrefs, post urls, release/mix links, posters.
 */
export function sanitizeSiteContentUrls(content: SiteContent): SiteContent {
  return {
    ...content,
    artist: {
      ...content.artist,
      fanlink: sanitizeOptionalUrl(content.artist.fanlink) ?? content.artist.fanlink,
      linktree: sanitizeOptionalUrl(content.artist.linktree) ?? content.artist.linktree,
      soundcloud: sanitizeOptionalUrl(content.artist.soundcloud) ?? content.artist.soundcloud,
      beatport: sanitizeOptionalUrl(content.artist.beatport) ?? content.artist.beatport,
      ra: sanitizeOptionalUrl(content.artist.ra) ?? content.artist.ra,
      spotify: sanitizeOptionalUrl(content.artist.spotify) ?? content.artist.spotify,
      bandcamp: sanitizeOptionalUrl(content.artist.bandcamp) ?? content.artist.bandcamp,
      instagram: sanitizeOptionalUrl(content.artist.instagram) ?? content.artist.instagram,
    },
    releases: content.releases.map((r) => ({
      ...r,
      url: sanitizeOptionalUrl(r.url),
      imageUrl: sanitizeOptionalUrl(r.imageUrl),
    })),
    mixes: content.mixes.map((m) => ({
      ...m,
      href: sanitizeOptionalUrl(m.href) ?? '',
      imageUrl: sanitizeOptionalUrl(m.imageUrl),
    })),
    posts: content.posts.map((p) => ({
      ...p,
      url: sanitizeOptionalUrl(p.url),
    })),
    vridianGigs: content.vridianGigs.map(sanitizeGig),
    dftaGigs: content.dftaGigs.map(sanitizeGig),
    socialLinks: content.socialLinks.map((s) => ({
      ...s,
      href: sanitizeOptionalUrl(s.href) ?? '',
    })),
  }
}
