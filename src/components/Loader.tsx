import { DFTA_BRAND } from '../lib/dftaMedia'

interface Props {
  progress: number
  visible: boolean
  variant?: 'home' | 'dfta'
}

export default function Loader({ progress, visible, variant = 'home' }: Props) {
  if (variant === 'dfta') {
    const close = Math.min(100, Math.max(0, progress)) / 100
    // jaws close toward centre as progress rises
    const upperY = -50 + close * 42
    const lowerY = 50 - close * 42

    return (
      <div
        className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center gap-8
                       bg-dfta-ink transition-opacity duration-700
                       ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <div className="relative w-40 h-40 md:w-52 md:h-52 overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 h-1/2 overflow-hidden transition-[transform] duration-150 ease-out"
            style={{ transform: `translateY(${upperY}%)` }}
          >
            <img
              src={DFTA_BRAND.jawsPlain}
              alt=""
              className="absolute inset-x-0 top-0 w-full h-[200%] object-contain object-top"
            />
          </div>
          <div
            className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden transition-[transform] duration-150 ease-out"
            style={{ transform: `translateY(${lowerY}%)` }}
          >
            <img
              src={DFTA_BRAND.jawsPlain}
              alt=""
              className="absolute inset-x-0 bottom-0 w-full h-[200%] object-contain object-bottom"
            />
          </div>
        </div>
        <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-[color:var(--dfta-bone,#f0e6dc)]/50 tabular-nums">
          {Math.round(progress)}%
        </p>
      </div>
    )
  }

  return (
    <div
      className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center gap-6
                     bg-void transition-opacity duration-700
                     ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
    >
      <h1 className="font-display text-8xl tracking-widest text-white/90">VRIDIAN</h1>
      <div className="w-48 h-px bg-green-dark overflow-hidden">
        <div
          className="h-full transition-[width] duration-300 ease-out"
          style={{
            width: `${progress}%`,
            background: '#7fff00',
            boxShadow: '0 0 12px rgba(127,255,0,0.6)',
          }}
        />
      </div>
      <p className="font-mono text-xs tracking-widest text-green-muted">
        {progress < 100 ? 'Loading' : 'Ready'}
      </p>
    </div>
  )
}
