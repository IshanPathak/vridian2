export interface Release {
  title: string
  type: string
  label: string
  year: string
  collab?: string
  url?: string
  imageUrl?: string
}

export interface Gig {
  date: string
  artists: string
  venue: string
  time: string
  past: boolean
  ticketUrl?: string
  notes?: string
  posterUrl?: string
}

export interface BannerConfig {
  enabled: boolean
  /** When set, GigBanner shows this instead of (or alongside) auto-gigs. */
  customText?: string
  showGigs: boolean
}

export interface MixLink {
  title: string
  href: string
  type?: string
  imageUrl?: string
}

export interface Post {
  id: string
  title: string
  body: string
  url?: string
  createdAt: string
}

export interface SocialLink {
  label: string
  href: string
}

export interface ArtistInfo {
  name: string
  realName: string
  city: string
  bio: string
  email: string
  booking: string
  fanlink: string
  linktree: string
  soundcloud: string
  beatport: string
  ra: string
  spotify: string
  bandcamp: string
  instagram: string
}

export interface SiteContent {
  artist: ArtistInfo
  releases: Release[]
  mixes: MixLink[]
  posts: Post[]
  vridianGigs: Gig[]
  dftaGigs: Gig[]
  socialLinks: SocialLink[]
  banner?: BannerConfig
}
