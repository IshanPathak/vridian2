import { DFTA_BRAND } from '../lib/dftaMedia'
import { navigateTo } from '../lib/routing'

export default function DftaFooter() {
  return (
    <footer
      className="relative px-[8vw] py-16 md:py-20 flex flex-col items-center gap-6 text-center"
      style={{ background: 'var(--dfta-bg)' }}
    >
      <img
        src={DFTA_BRAND.jawsPlain}
        alt=""
        width={64}
        height={64}
        className="w-16 h-16 object-contain opacity-40"
      />
      <p
        className="font-mono text-[10px] tracking-[0.2em] uppercase"
        style={{ color: 'color-mix(in srgb, var(--dfta-bone) 45%, transparent)' }}
      >
        DON&apos;T FEED THE ANIMALS · A VRIDIAN PROJECT
      </p>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <a
          href="https://instagram.com/vridianmusic"
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[10px] tracking-[0.2em] uppercase transition-colors"
          style={{ color: 'var(--dfta-accent)' }}
        >
          Instagram
        </a>
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="font-mono text-[10px] tracking-[0.2em] uppercase transition-colors"
          style={{ color: 'color-mix(in srgb, var(--dfta-bone) 55%, transparent)' }}
        >
          ← BACK TO VRIDIAN
        </button>
      </div>
    </footer>
  )
}
