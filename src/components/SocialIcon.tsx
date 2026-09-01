interface Props {
  label: string
  className?: string
}

const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

/** Monoline glyphs — one visual weight, inherits colour, matches the DM Mono labels. */
export default function SocialIcon({ label, className = '' }: Props) {
  const key = label.trim().toLowerCase()
  const box = `shrink-0 ${className}`

  switch (key) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17" cy="7" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      )

    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <circle cx="12" cy="12" r="9" />
          <path d="M7.4 9.2c3-0.8 6.4-0.5 9.1 1" />
          <path d="M8 12.3c2.4-0.6 5-0.35 7.2 0.8" />
          <path d="M8.7 15.2c1.9-0.45 3.9-0.25 5.6 0.6" />
        </svg>
      )

    case 'soundcloud':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <path d="M3 14.5v-3" />
          <path d="M6 16v-6" />
          <path d="M9 16.5V8" />
          <path d="M12 16.5V7" />
          <path d="M15 16.5h4.2a2.8 2.8 0 0 0 0-5.6 4 4 0 0 0-4.2-3.4Z" />
        </svg>
      )

    case 'bandcamp':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <path d="M3.2 16.6 9.4 7.4h11.4l-6.2 9.2Z" />
        </svg>
      )

    case 'beatport':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <circle cx="9" cy="12" r="5.2" />
          <circle cx="16.5" cy="15" r="2.6" />
        </svg>
      )

    case 'ra':
    case 'resident advisor':
      // A listings card, not a letterform — the label already reads "RA".
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2" />
          <path d="M3.6 9.2h16.8" />
          <path d="M7.4 13h4.6" />
          <path d="M7.4 16.2h8.4" />
        </svg>
      )

    case 'linktree':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <path d="M12 10.4V20" />
          <path d="M12 10.4 7.4 5.6" />
          <path d="m12 10.4 4.6-4.8" />
          <path d="M6.4 12.6h11.2" />
        </svg>
      )

    case 'fanlink':
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <path d="M10.2 13.8a3.4 3.4 0 0 0 5 .4l2.6-2.6a3.4 3.4 0 0 0-4.8-4.8l-1.4 1.4" />
          <path d="M13.8 10.2a3.4 3.4 0 0 0-5-.4l-2.6 2.6a3.4 3.4 0 0 0 4.8 4.8l1.4-1.4" />
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 24 24" className={box} width="15" height="15" aria-hidden {...S}>
          <circle cx="12" cy="12" r="8.4" />
          <path d="M12 7.6v8.8" />
          <path d="M7.6 12h8.8" />
        </svg>
      )
  }
}
