import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { DFTA_CLIPS, type DftaClip } from '../lib/dftaMedia'
import { refreshScroll } from '../hooks/useLenis'

const GECKO_SRC = '/assets/dfta/brand/gecko-run.png'
const playing = new Set<HTMLVideoElement>()
const MAX_CONCURRENT = 3

function claimPlay(el: HTMLVideoElement) {
  if (playing.has(el)) return
  if (playing.size >= MAX_CONCURRENT) {
    const oldest = playing.values().next().value
    if (oldest) {
      oldest.pause()
      oldest.currentTime = 0
      playing.delete(oldest)
    }
  }
  playing.add(el)
  void el.play().catch(() => {})
}

function releasePlay(el: HTMLVideoElement) {
  el.pause()
  el.currentTime = 0
  playing.delete(el)
}

function ClipTile({ clip, active }: { clip: DftaClip; active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const tileRef = useRef<HTMLDivElement>(null)
  const [muted, setMuted] = useState(true)
  const [stamp] = useState(() => {
    const h = 22 + Math.floor(Math.random() * 3)
    const m = Math.floor(Math.random() * 60)
    const s = Math.floor(Math.random() * 60)
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  useEffect(() => {
    if (!active) {
      const video = videoRef.current
      if (video) releasePlay(video)
      return
    }

    const video = videoRef.current
    const tile = tileRef.current
    if (!video || !tile) return

    const canHover = window.matchMedia('(hover: hover)').matches

    if (canHover) {
      const onEnter = () => claimPlay(video)
      const onLeave = () => releasePlay(video)
      tile.addEventListener('mouseenter', onEnter)
      tile.addEventListener('mouseleave', onLeave)
      return () => {
        tile.removeEventListener('mouseenter', onEnter)
        tile.removeEventListener('mouseleave', onLeave)
        releasePlay(video)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          claimPlay(video)
        } else {
          releasePlay(video)
        }
      },
      { threshold: [0, 0.6, 1] },
    )
    io.observe(tile)
    return () => {
      io.disconnect()
      releasePlay(video)
    }
  }, [active])

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted
  }, [muted])

  return (
    <div
      ref={tileRef}
      className="relative w-[62vw] sm:w-[38vw] md:w-[22vw] aspect-[9/16] flex-shrink-0 snap-start
                 overflow-hidden bg-dfta-ink rounded-2xl md:rounded-3xl"
    >
      <video
        ref={videoRef}
        poster={clip.poster}
        src={clip.src}
        muted={muted}
        loop
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover"
      />

      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none opacity-[0.12] mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.35) 2px, rgba(0,0,0,0.35) 3px)',
        }}
      />

      <span className="absolute top-3 left-3 font-mono text-[9px] tracking-widest text-white/55 tabular-nums">
        {stamp}
      </span>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setMuted((m) => !m)
        }}
        className="absolute top-2.5 right-2.5 z-10 font-mono text-[10px] tracking-widest uppercase
                   min-h-9 min-w-9 px-2.5 py-1.5 bg-black/50 text-white/80 hover:text-white"
      >
        {muted ? 'Unmute' : 'Mute'}
      </button>

      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
        <p className="font-mono text-[10px] tracking-[0.12em] uppercase text-white/85 leading-snug">
          {clip.title}
        </p>
      </div>
    </div>
  )
}

export default function DftaReel() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const revealRef = useRef<HTMLDivElement>(null)
  const geckoRef = useRef<HTMLImageElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => () => { tlRef.current?.kill() }, [])

  const openVlog = () => {
    if (busy || open) return
    const panel = panelRef.current
    const reveal = revealRef.current
    const gecko = geckoRef.current
    const stage = stageRef.current
    if (!panel || !reveal || !gecko || !stage) return

    setBusy(true)
    setOpen(true)
    tlRef.current?.kill()

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Measure full content height while collapsed
    const targetH = reveal.scrollHeight

    gsap.set(panel, { height: 0, overflow: 'hidden' })
    gsap.set(reveal, { clipPath: 'inset(0 100% 0 0)' })
    gsap.set(gecko, { autoAlpha: 1, x: 0, y: 0 })

    const runW = Math.min(window.innerWidth * 0.28, window.innerWidth < 640 ? 120 : 220)
    const startX = -runW - 24
    const endX = stage.clientWidth + 24

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(panel, { height: 'auto', overflow: 'visible' })
        gsap.set(gecko, { autoAlpha: 0 })
        setBusy(false)
        refreshScroll()
      },
    })
    tlRef.current = tl

    if (reduce) {
      tl.to(panel, { height: targetH, duration: 0.35, ease: 'power2.out' }, 0)
      tl.set(reveal, { clipPath: 'inset(0 0% 0 0)' }, 0)
      return
    }

    tl.to(panel, { height: targetH, duration: 1.1, ease: 'power2.inOut' }, 0)
    tl.to(
      reveal,
      { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power2.inOut' },
      0,
    )
    tl.fromTo(
      gecko,
      { x: startX, y: 6 },
      { x: endX, duration: 1.1, ease: 'power1.inOut' },
      0,
    )
    // Run bob — legs feel
    tl.fromTo(
      gecko,
      { y: 6 },
      {
        y: -12,
        duration: 0.14,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: 7,
      },
      0,
    )
  }

  const closeVlog = () => {
    if (busy || !open) return
    const panel = panelRef.current
    const reveal = revealRef.current
    const gecko = geckoRef.current
    if (!panel || !reveal) return

    setBusy(true)
    tlRef.current?.kill()

    const currentH = panel.scrollHeight
    gsap.set(panel, { height: currentH, overflow: 'hidden' })
    if (gecko) gsap.set(gecko, { autoAlpha: 0 })

    const tl = gsap.timeline({
      onComplete: () => {
        setOpen(false)
        setBusy(false)
        gsap.set(reveal, { clipPath: 'inset(0 100% 0 0)' })
        refreshScroll()
      },
    })
    tlRef.current = tl
    tl.to(panel, { height: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
    tl.to(
      reveal,
      { clipPath: 'inset(0 100% 0 0)', duration: 0.45, ease: 'power2.inOut' },
      0,
    )
  }

  const onToggle = () => {
    if (open) closeVlog()
    else openVlog()
  }

  return (
    <section
      id="dfta-reel"
      ref={stageRef}
      className="relative bg-dfta-ink px-4 sm:px-[8vw] py-[8vh] sm:py-[12vh] overflow-x-clip"
    >
      <button
        type="button"
        onClick={onToggle}
        disabled={busy}
        aria-expanded={open}
        aria-controls="dfta-vlog-panel"
        className="group relative z-10 w-full text-left outline-none min-h-11
                   focus-visible:ring-1 focus-visible:ring-[color:var(--dfta-accent)] focus-visible:ring-offset-4
                   focus-visible:ring-offset-[color:var(--dfta-bg,#0a0a0a)]"
      >
        <span
          className="block font-mono text-[10px] tracking-[0.22em] sm:tracking-[0.25em] uppercase mb-2.5 sm:mb-3"
          style={{ color: 'color-mix(in srgb, var(--dfta-accent) 55%, transparent)' }}
        >
          After Hours
        </span>
        <div className="flex items-end justify-between gap-4 sm:gap-6">
          <h2
            className="font-display leading-[0.9]"
            style={{
              fontSize: 'clamp(40px, 8vw, 100px)',
              color: 'var(--dfta-bone)',
            }}
          >
            The Vlog
          </h2>
          <span
            className="shrink-0 mb-1.5 sm:mb-4 font-mono text-[10px] tracking-[0.18em] sm:tracking-[0.22em] uppercase min-h-9 inline-flex items-center"
            style={{
              color: open
                ? 'color-mix(in srgb, var(--dfta-bone) 45%, transparent)'
                : 'var(--dfta-accent)',
            }}
          >
            {busy ? '…' : open ? 'Close −' : 'Open +'}
          </span>
        </div>
        {!open && (
          <p
            className="mt-3 sm:mt-4 font-mono text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase"
            style={{ color: 'color-mix(in srgb, var(--dfta-bone) 35%, transparent)' }}
          >
            Tap — the gecko opens the reel
          </p>
        )}
      </button>

      {/* Gecko runner — smaller on phone so it never blows out layout */}
      <img
        ref={geckoRef}
        src={GECKO_SRC}
        alt=""
        aria-hidden
        className="pointer-events-none absolute z-30 top-[38%] sm:top-[42%]
                   w-[min(28vw,120px)] sm:w-[min(42vw,220px)] h-auto max-w-[120px] sm:max-w-[220px]
                   opacity-0 will-change-transform"
        style={{ left: 0, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.55))' }}
        draggable={false}
      />

      <div
        id="dfta-vlog-panel"
        ref={panelRef}
        className="relative mt-6 sm:mt-8 md:mt-10"
        style={{ height: 0, overflow: 'hidden' }}
        aria-hidden={!open}
      >
        <div ref={revealRef} style={{ clipPath: 'inset(0 100% 0 0)' }}>
          <div
            data-lenis-prevent
            className="flex gap-4 sm:gap-5 md:gap-6 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-5 sm:pb-6 -mx-4 px-4 sm:-mx-[8vw] sm:px-[8vw]"
          >
            {DFTA_CLIPS.map((clip) => (
              <ClipTile key={clip.slug} clip={clip} active={open && !busy} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
