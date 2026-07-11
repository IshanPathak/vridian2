export type MediaPlatform = 'soundcloud' | 'youtube' | 'mixcloud' | 'external'

export function detectPlatform(url: string): MediaPlatform {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    if (host === 'soundcloud.com' || host === 'm.soundcloud.com') return 'soundcloud'
    if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') return 'youtube'
    if (host === 'mixcloud.com') return 'mixcloud'
  } catch {
    /* ignore */
  }
  return 'external'
}

function parseYouTubeStart(params: URLSearchParams): number | undefined {
  const start = params.get('start')
  if (start) return Number.parseInt(start, 10) || undefined

  const t = params.get('t')
  if (!t) return undefined
  if (/^\d+$/.test(t)) return Number.parseInt(t, 10)

  let seconds = 0
  const hours = t.match(/(\d+)h/i)
  const minutes = t.match(/(\d+)m/i)
  const secs = t.match(/(\d+)s/i)
  if (hours) seconds += Number.parseInt(hours[1], 10) * 3600
  if (minutes) seconds += Number.parseInt(minutes[1], 10) * 60
  if (secs) seconds += Number.parseInt(secs[1], 10)
  return seconds || undefined
}

export function youTubeVideoId(url: string): string | null {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('/')[0] || null
    return u.searchParams.get('v')
  } catch {
    return null
  }
}

export function youTubeEmbedSrc(url: string): string | null {
  const id = youTubeVideoId(url)
  if (!id) return null

  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    color: 'white',
  })

  try {
    const start = parseYouTubeStart(new URL(url).searchParams)
    if (start) params.set('start', String(start))
  } catch {
    /* ignore */
  }

  return `https://www.youtube-nocookie.com/embed/${id}?${params}`
}

export function soundCloudEmbedSrc(
  pageUrl: string,
  options?: { visual?: boolean; color?: string },
): string {
  const params = new URLSearchParams({
    url: pageUrl,
    color: options?.color ?? '7fff00',
    auto_play: 'false',
    hide_related: 'false',
    show_comments: 'true',
    show_user: 'true',
    show_reposts: 'false',
    visual: options?.visual ? 'true' : 'false',
  })

  return `https://w.soundcloud.com/player/?${params}`
}

export function mixcloudEmbedSrc(pageUrl: string): string {
  const params = new URLSearchParams({
    feed: pageUrl.endsWith('/') ? pageUrl : `${pageUrl}/`,
    hide_cover: '0',
    mini: '0',
    light: '0',
  })
  return `https://www.mixcloud.com/widget/iframe/?${params}`
}

export function canEmbed(url: string): boolean {
  return detectPlatform(url) !== 'external'
}

/** Verified SoundCloud endpoints (from oEmbed) */
export const SOUNDCLOUD = {
  profile: 'https://soundcloud.com/vridianmusic',
  userId: '1928564',
  playlists: {
    podcastsMixes: 'https://soundcloud.com/vridianmusic/sets/podcasts-mixes',
    podcastsMixesId: '723401292',
  },
  tracks: {
    synthesisPart3Sep24: 'https://soundcloud.com/vridianmusic/no-photo-just-synthesis-part-3-dj-set-sep-24',
    synthesisPart4Oct25: 'https://soundcloud.com/vridianmusic/no-photo-just-synthesis-part-3-dj-set-oct-25',
  },
} as const

export function youTubeThumb(url: string): string | null {
  const id = youTubeVideoId(url)
  if (!id) return null
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

export function youTubeStartLabel(url: string): string | null {
  try {
    const start = parseYouTubeStart(new URL(url).searchParams)
    if (!start) return null
    const m = Math.floor(start / 60)
    const s = start % 60
    return `${m}:${String(s).padStart(2, '0')}`
  } catch {
    return null
  }
}

export const YOUTUBE = {
  afterlightDelhi: 'https://www.youtube.com/watch?v=lgLiWMKh3Zc&t=2617s',
  houseCatsEp030: 'https://www.youtube.com/watch?v=mIhy0f3U89s&t=1596s',
  piknikEp016: 'https://www.youtube.com/watch?v=b7h6ssH5J3s&t=1666s',
} as const

export const MIX_ART = {
  soundCloudProfile: 'https://i1.sndcdn.com/avatars-a2pdZU02pSLE6RNJ-pgXSnQ-t500x500.jpg',
  synthesisPart3: 'https://i1.sndcdn.com/artworks-sSeYDE6excXKu6bz-XhoKPg-t500x500.jpg',
  synthesisPart4: 'https://i1.sndcdn.com/artworks-CVqR9AcrvPARMJHa-jmwVTw-t500x500.jpg',
  echoes6: 'https://f4.bcbits.com/img/a4044235352_10.jpg',
} as const
