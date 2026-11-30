import { useRef } from 'react'
import SplitText from './SplitText'
import { useScrollProgress } from '../hooks/useScrollProgress'
import Tilt from './Tilt'

const HISTORY = [
  { year: '2017', note: 'VRIDIAN begins — New Delhi / Vancouver after-hours' },
  { year: '2019', note: 'Knowbot / Fragments — Qilla & Nie Wieder Schlafen' },
  { year: '2020', note: 'Mulberry Dreams — floor tracks that still listen well alone' },
  { year: '2021', note: 'Silverfish — Manjumasi' },
  { year: '2022', note: 'First 12" w/ Atish. Khyber. Don’t Feed The Animals begins' },
  { year: '2023', note: 'Magnetic Fields live · Instant Transmission remixed' },
  { year: '2025', note: 'Thunderworm' },
  { year: '2026', note: 'Echoes 2 — Air Texture. DFTA to Pune & Mumbai' },
]

export default function Bio() {
  const railRef = useRef<HTMLDivElement>(null)
  const p = useScrollProgress(railRef)

  return (
    <section className="relative bg-void pt-[12vh] pb-[10vh] overflow-x-clip max-w-[100vw]">
      <div className="px-4 sm:px-[6vw] max-w-6xl mx-auto w-full">
        <p className="font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-acid/70 mb-6 sm:mb-8">
          01 ———— Who
        </p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 lg:gap-14 items-start">
          <div className="md:col-span-7 min-w-0 order-2 md:order-1">
            <SplitText
              as="h2"
              by="word"
              step={0.03}
              className="vr-bio-head font-display text-white/95 leading-[0.95] tracking-tight"
              text="Your friendly neighborhood producer."
            />

            <div
              className="mt-6 sm:mt-8 max-w-2xl border border-dashed border-white/20 bg-white/[0.02] px-4 sm:px-5 py-5 sm:py-6"
              aria-label="Bio placeholder"
            >
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-acid/60 mb-3">
                Bio · draft needed
              </p>
              <p className="font-body text-white/45 text-[15px] sm:text-base leading-relaxed">
                Please help me craft this — music identity for VRIDIAN goes here.
              </p>
            </div>
          </div>

          <div className="md:col-span-5 w-full min-w-0 order-1 md:order-2">
            <figure className="relative w-full">
              <Tilt
                max={6}
                className="w-full"
                style={{ aspectRatio: '3 / 4', maxHeight: 'min(72vh, 580px)' }}
              >
                <div className="relative w-full h-full overflow-hidden border border-white/10 bg-void">
                  <img
                    src="/assets/images/artist.png"
                    alt="VRIDIAN"
                    className="vr-tilt-img absolute inset-0 w-full h-full object-cover object-center"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </Tilt>
              <figcaption className="mt-3 font-mono text-[10px] tracking-[0.22em] uppercase text-white/35">
                VRIDIAN
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      <div ref={railRef} className="mt-[9vh] sm:mt-[11vh] overflow-x-clip">
        <div className="px-4 sm:px-[6vw] flex items-baseline justify-between gap-3 mb-5 sm:mb-6">
          <p className="font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white/40">
            History
          </p>
          <p className="font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white/25 shrink-0">
            2017 — 2026
          </p>
        </div>

        <div className="relative border-y border-white/10 py-7 sm:py-8 overflow-hidden">
          <div
            className="flex gap-10 sm:gap-14 w-max will-change-transform px-4 sm:px-[6vw]"
            style={{ transform: `translate3d(${(0.5 - p) * 36}vw, 0, 0)` }}
          >
            {HISTORY.map((h, i) => (
              <div key={h.year + i} className="min-w-[200px] sm:min-w-[240px] max-w-[260px] sm:max-w-[280px]">
                <span
                  className="block font-display text-acid/90 leading-none"
                  style={{ fontSize: 'clamp(30px, 4vw, 56px)' }}
                >
                  {h.year}
                </span>
                <p className="font-mono text-[10px] sm:text-[10.5px] leading-[1.7] tracking-[0.06em] uppercase text-white/50 mt-3">
                  {h.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
