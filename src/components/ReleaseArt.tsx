interface Props {
  title: string
  index: number
}

const PALETTES = [
  { a: '#1a3a1a', b: '#7fff00', c: '#0d1f0d' },
  { a: '#2d5a27', b: '#4a7c4a', c: '#050805' },
  { a: '#1e3d1e', b: '#c8a84b', c: '#0a120a' },
  { a: '#0d1f0d', b: '#7fff00', c: '#1a3a1a' },
  { a: '#2d5a27', b: '#7fff00', c: '#080f08' },
  { a: '#1a3a1a', b: '#4db300', c: '#0d1f0d' },
  { a: '#1e3d1e', b: '#4a7c4a', c: '#050805' },
  { a: '#0a120a', b: '#7fff00', c: '#2d5a27' },
]

export default function ReleaseArt({ title, index }: Props) {
  const palette = PALETTES[index % PALETTES.length]
  const initial = title.charAt(0).toUpperCase()
  const rotation = (index * 23) % 360
  const lines = 6 + (index % 4)

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 80% 70% at 30% 20%, ${palette.a} 0%, ${palette.c} 55%, #050805 100%)`,
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-40 group-hover:opacity-60 transition-opacity duration-500"
        viewBox="0 0 400 500"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <defs>
          <linearGradient id={`grad-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.b} stopOpacity="0.35" />
            <stop offset="100%" stopColor={palette.b} stopOpacity="0" />
          </linearGradient>
        </defs>

        {Array.from({ length: lines }).map((_, i) => {
          const x = 40 + i * 55
          return (
            <line
              key={i}
              x1={x}
              y1="0"
              x2={x - 80}
              y2="500"
              stroke={palette.b}
              strokeWidth="1"
              opacity={0.15 + i * 0.04}
            />
          )
        })}

        <circle cx="320" cy="120" r="90" fill={`url(#grad-${index})`} />
        <rect
          x="20"
          y="280"
          width="360"
          height="1"
          fill={palette.b}
          opacity="0.2"
          transform={`rotate(${rotation * 0.05} 200 280)`}
        />
        <rect
          x="20"
          y="320"
          width="280"
          height="1"
          fill={palette.b}
          opacity="0.15"
          transform={`rotate(${-rotation * 0.03} 160 320)`}
        />

        <polygon
          points="0,500 400,500 400,380 0,420"
          fill={palette.a}
          opacity="0.5"
        />
      </svg>

      <span
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] font-display select-none pointer-events-none"
        style={{
          fontSize: 'clamp(120px, 22vw, 180px)',
          color: palette.b,
          opacity: 0.12,
          lineHeight: 1,
        }}
      >
        {initial}
      </span>

      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            radial-gradient(circle at 70% 30%, ${palette.b}22 0%, transparent 45%),
            linear-gradient(${rotation}deg, transparent 40%, ${palette.a}88 100%)
          `,
        }}
      />
    </div>
  )
}
