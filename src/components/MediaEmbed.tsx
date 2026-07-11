import { canEmbed, detectPlatform, mixcloudEmbedSrc, soundCloudEmbedSrc, youTubeEmbedSrc } from '../lib/mediaEmbeds'

interface Props {
  url: string
  title: string
  height?: number
  visual?: boolean
  compact?: boolean
}

export default function MediaEmbed({ url, title, height, visual, compact }: Props) {
  const platform = detectPlatform(url)

  if (platform === 'youtube') {
    const src = youTubeEmbedSrc(url)
    if (!src) return null

    return (
      <div className="relative w-full overflow-hidden border border-green-dark bg-deep aspect-video">
        <iframe
          title={title}
          src={src}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0 scale-[1.12] origin-center pointer-events-auto"
        />
      </div>
    )
  }

  if (platform === 'soundcloud') {
    const h = height ?? (visual ? 400 : compact ? 152 : 280)

    return (
      <div className="border border-green-dark overflow-hidden bg-deep relative" style={{ height: h }}>
        <iframe
          title={title}
          src={soundCloudEmbedSrc(url, { visual: visual ?? !compact, color: '7fff00' })}
          loading="lazy"
          allow="autoplay; encrypted-media"
          className="absolute left-0 right-0 top-0 w-full border-0"
          style={{ height: visual ? h + 32 : h + 24 }}
        />
      </div>
    )
  }

  if (platform === 'mixcloud') {
    return (
      <div className="border border-green-dark overflow-hidden bg-deep">
        <iframe
          title={title}
          src={mixcloudEmbedSrc(url)}
          loading="lazy"
          allow="encrypted-media"
          className="block w-full border-0"
          style={{ height: height ?? (compact ? 120 : 400) }}
        />
      </div>
    )
  }

  return null
}

export function MixEmbed({ url, title }: { url: string; title: string }) {
  if (!canEmbed(url)) return null
  return <MediaEmbed url={url} title={title} compact visual={false} height={152} />
}
