/**
 * Subtle angular line field for DFTA surfaces — geometric, not decorative fluff.
 */
export default function DftaAbstractLines({
  className = '',
}: {
  className?: string
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {/* Long diagonals */}
        <path
          d="M-80 720 L520 -40"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.14"
          strokeWidth="1.25"
        />
        <path
          d="M120 900 L980 40"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.07"
          strokeWidth="1"
        />
        <path
          d="M640 940 L1480 180"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.1"
          strokeWidth="1.25"
        />
        <path
          d="M-40 220 L420 820"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
        <path
          d="M1100 -20 L1560 560"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        {/* Broken / staggered horizontals */}
        <path
          d="M80 160 H360 M420 160 H640"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
        <path
          d="M780 260 H1040 M1100 260 H1320"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.11"
          strokeWidth="1"
        />
        <path
          d="M200 540 H480 M540 540 H700"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.07"
          strokeWidth="1"
        />
        <path
          d="M860 680 H1180"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.09"
          strokeWidth="1"
        />

        {/* Small geometric ticks */}
        <path
          d="M240 320 l28 -28 M268 292 l18 0"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <path
          d="M1180 420 l-22 22 M1158 442 l-16 0"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.12"
          strokeWidth="1.25"
        />
        <path
          d="M960 120 l0 36 M960 120 l28 0"
          stroke="var(--dfta-accent)"
          strokeOpacity="0.16"
          strokeWidth="1.25"
        />
        <path
          d="M420 760 l40 0 M420 760 l0 -24"
          stroke="var(--dfta-bone)"
          strokeOpacity="0.1"
          strokeWidth="1.25"
        />
      </svg>

      {/* Soft accent wash so lines read against flat bg */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 50% 40% at 18% 30%, color-mix(in srgb, var(--dfta-accent) 7%, transparent), transparent 70%),
            radial-gradient(ellipse 45% 35% at 88% 70%, color-mix(in srgb, var(--dfta-accent) 6%, transparent), transparent 70%)
          `,
        }}
      />
    </div>
  )
}
