import { useEffect, useRef } from 'react'

/* ── the instrument, as a character grid ─────────────────────────────── */

const W = 120
/** Rows of controls above the name plate, including the top edge. */
const PANEL_ROWS = 14
const KEY_ROWS = 6
const KEYS_LEFT = 7
const OCTAVES = 4
/** Black keys sit on these white-key boundaries inside one octave. */
const BLACK_AT = [1, 2, 4, 5, 6]
const DISPLAY = { x: 65, y: 3, w: 22, h: 4 }
const STEP_ROW = 10

interface Knob { x: number; y: number; sweep?: number }
interface Slider { x: number; top: number; bottom: number; rest: number; drift?: number }
interface Synth {
  rows: string[]
  knobs: Knob[]
  sliders: Slider[]
  steps: number[]
  /** First row of the keyboard. */
  keysTop: number
}

/**
 * Controls on top, keyboard at the bottom, and an empty name plate between
 * them. The page title sits on that plate, so nothing runs behind the letters.
 */
function buildSynth(plateRows: number, openPlate = false): Synth {
  const keysTop = PANEL_ROWS + plateRows + 1
  const H = keysTop + KEY_ROWS + 1
  const g = Array.from({ length: H }, () => Array<string>(W).fill(' '))
  const knobs: Knob[] = []
  const sliders: Slider[] = []
  const steps: number[] = []

  const put = (x: number, y: number, s: string) => {
    for (let i = 0; i < s.length; i++) if (x + i >= 0 && x + i < W) g[y][x + i] = s[i]
  }
  const knob = (x: number, y: number, label: string, sweep?: number) => {
    put(x, y, ' .-. ')
    put(x, y + 1, '(   )')
    put(x, y + 2, " '-' ")
    put(x + Math.floor((5 - label.length) / 2), y + 3, label)
    knobs.push({ x: x + 2, y: y + 1, sweep })
  }
  const slider = (x: number, label: string, rest: number, drift?: number) => {
    for (let y = 3; y <= 10; y++) put(x, y, ':')
    put(x, 11, label)
    sliders.push({ x, top: 3, bottom: 10, rest, drift })
  }

  // case
  put(0, 0, '.' + '-'.repeat(W - 2) + '.')
  for (let y = 1; y < H - 1; y++) { g[y][0] = '|'; g[y][W - 1] = '|' }
  put(0, PANEL_ROWS - 1, '|' + '='.repeat(W - 2) + '|')
  put(0, keysTop - 1, '|' + '='.repeat(W - 2) + '|')
  put(0, H - 1, "'" + '-'.repeat(W - 2) + "'")
  for (const x of [22, 43, 62, 89, 104]) for (let y = 1; y < PANEL_ROWS - 1; y++) g[y][x] = '|'
  // On a short screen the title is as wide as the case. Open the sides of
  // the plate there, so the letters pass through a gap and not over a line.
  if (openPlate) for (let y = PANEL_ROWS; y < keysTop - 1; y++) { g[y][0] = ' '; g[y][W - 1] = ' ' }

  // oscillators
  put(3, 1, 'OSC 1'); put(24, 1, 'OSC 2')
  ;[['FREQ', 'WAVE', 'TUNE'], ['OCT', 'PW', 'LVL']].forEach((row, r) =>
    row.forEach((l, i) => knob(3 + i * 6, 3 + r * 5, l, r === 0 && i === 2 ? 0.07 : undefined)))
  ;[['FREQ', 'WAVE', 'SYNC'], ['OCT', 'FM', 'LVL']].forEach((row, r) =>
    row.forEach((l, i) => knob(24 + i * 6, 3 + r * 5, l, r === 1 && i === 1 ? 0.11 : undefined)))

  // mixer
  put(45, 1, 'MIXER')
  ;['1', '2', 'N', 'X'].forEach((l, i) => slider(47 + i * 4, l, [0.72, 0.55, 0.2, 0.4][i], 0.05 + i * 0.02))

  // display + sequencer
  put(DISPLAY.x - 1, DISPLAY.y - 1, '.' + '-'.repeat(DISPLAY.w) + '.')
  for (let y = 0; y < DISPLAY.h; y++) { g[DISPLAY.y + y][DISPLAY.x - 1] = '|'; g[DISPLAY.y + y][DISPLAY.x + DISPLAY.w] = '|' }
  put(DISPLAY.x - 1, DISPLAY.y + DISPLAY.h, "'" + '-'.repeat(DISPLAY.w) + "'")
  put(64, STEP_ROW - 1, 'SEQUENCER')
  for (let i = 0; i < 8; i++) { put(64 + i * 3, STEP_ROW, '[ ]'); steps.push(65 + i * 3) }
  put(64, STEP_ROW + 1, '> PLAY  # STOP  118 BPM')

  // filter + envelope
  put(91, 1, 'FILTER')
  ;[['CUT', 'RES'], ['ENV', 'DRV']].forEach((row, r) =>
    row.forEach((l, i) => knob(91 + i * 6, 3 + r * 5, l, r === 0 && i === 0 ? 0.19 : undefined)))
  put(106, 1, 'ENV')
  ;['A', 'D', 'S', 'R'].forEach((l, i) => slider(107 + i * 3, l, [0.15, 0.5, 0.7, 0.35][i]))

  // Two small engravings, set into the rule under the name plate so the
  // title can never run over them.
  put(3, keysTop - 1, ' VRC-01  POLY SYNTH ')
  put(W - 3 - 11, keysTop - 1, ' NEW DELHI ')

  // wheels
  put(1, keysTop + 1, ' .. ..'); put(1, keysTop + 2, ' || ||'); put(1, keysTop + 3, ' || ||'); put(1, keysTop + 4, " '' ''")

  // keyboard
  const top = '|  | | | |  |  | | | | | |  '
  const mid = '|  |_| |_|  |  |_| |_| |_|  '
  const low = '|   |   |   |   |   |   |   '
  const end = '|___|___|___|___|___|___|___'
  ;[top, top, mid, low, low, end].forEach((row, r) => put(KEYS_LEFT, keysTop + r, row.repeat(OCTAVES)))

  return { rows: g.map((r) => r.join('')), knobs, sliders, steps, keysTop }
}

/* ── what it plays ───────────────────────────────────────────────────── */

/** Seconds per sequencer step. */
const STEP_S = 0.27
/**
 * Two bars of eight steps. A number is a white key (0 = lowest). A pair is a
 * black key: [octave, position]. null is a rest.
 */
const BARS: (number | [number, number] | null)[][] = [
  [9, 11, 13, 16, 13, 11, [1, 4], 11],
  [7, 9, 11, 14, 11, 9, [1, 2], null],
]
/** One low note under each half bar. */
const BASS = [2, 2, 0, 0]

const INK = 'rgba(132,210,112,0.62)'
const HOT = '127,255,0'

interface Props {
  className?: string
}

/**
 * The hero backdrop: one large synthesizer drawn in ASCII, playing itself.
 * The page title sits on its name plate. The sequencer light runs, keys light
 * up as notes fire, the display shows a moving wave, and a few knobs and
 * faders drift. Move the pointer over the keys to play them.
 *
 * The instrument is drawn once to an off-screen canvas. Each frame copies it
 * and adds only the moving parts, so it runs at the full frame rate.
 */
export default function AsciiField({ className = '' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const base = document.createElement('canvas')
    const bctx = base.getContext('2d')!

    let synth = buildSynth(8)
    let width = 0, height = 0, dpr = 1
    let cw = 8, lh = 16, fontPx = 13, ox = 0, oy = 0
    const font = () => `${fontPx}px "DM Mono", ui-monospace, monospace`

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = base.width = Math.round(width * dpr)
      canvas.height = base.height = Math.round(height * dpr)

      // Where the title is, measured from the top of this canvas.
      const title = canvas.parentElement?.querySelector('h1')?.getBoundingClientRect()
      const titleMid = title ? title.top + title.height / 2 - rect.top : height / 2
      const titleH = title ? title.height : height * 0.2
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 72
      const roomAbove = titleMid - Math.max(0, headerBottom - rect.top) - 14

      // Fill most of the width, but never below 10 px: on a phone the sides
      // run off the screen instead. Then shrink until the controls fit
      // between the header and the title.
      fontPx = Math.max((width * 0.94) / (W * 0.6), 10)
      // The plate must be at least as tall as the title. A taller plate
      // leaves less room for the controls, so settle the two together.
      let plate = 8
      for (let pass = 0; pass < 4; pass++) {
        fontPx = Math.min(fontPx, roomAbove / (PANEL_ROWS + plate / 2) / 1.25)
        plate = Math.min(16, Math.max(3, Math.ceil((titleH * 1.08) / (fontPx * 1.25))))
      }
      ctx.font = font()
      cw = ctx.measureText('M').width
      synth = buildSynth(plate, (title?.width ?? 0) > (W - 8) * cw)
      lh = fontPx * 1.25
      ox = (width - W * cw) / 2
      // Centre the name plate on the title.
      oy = titleMid - (PANEL_ROWS + plate / 2) * lh

      bctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bctx.clearRect(0, 0, width, height)
      bctx.font = font()
      bctx.textBaseline = 'top'
      bctx.fillStyle = INK
      for (let y = 0; y < synth.rows.length; y++) {
        const row = synth.rows[y]
        for (let x = 0; x < W; x++) if (row[x] !== ' ') bctx.fillText(row[x], ox + x * cw, oy + y * lh)
      }
    }

    // glow level of each key, 0…1
    const white = new Float32Array(OCTAVES * 7)
    const black = new Float32Array(OCTAVES * 7)
    const led = new Float32Array(8)
    let lastStep = -1

    const cell = (x: number, y: number, w = 1, h = 1, pad = 0) =>
      [ox + x * cw + pad, oy + y * lh + pad, w * cw - pad * 2, h * lh - pad * 2] as const

    const draw = (t: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      // ── sequencer clock
      const stepNow = Math.floor(t / STEP_S)
      if (stepNow !== lastStep) {
        lastStep = stepNow
        const s = stepNow % 8
        const bar = Math.floor(stepNow / 8) % BARS.length
        led[s] = 1
        const note = BARS[bar][s]
        if (typeof note === 'number') white[note] = 1
        else if (note) black[note[0] * 7 + note[1]] = 1
        if (s % 4 === 0) white[BASS[(bar * 2 + s / 4) % BASS.length]] = 1
      }
      const fade = Math.exp(-dt * 3.2)

      // ── key glows, under the drawing
      for (let k = 0; k < white.length; k++) {
        if (white[k] > 0.01) {
          ctx.fillStyle = `rgba(${HOT},${white[k] * 0.5})`
          ctx.fillRect(...cell(KEYS_LEFT + k * 4 + 1, synth.keysTop + 3, 3, 3, 1))
        }
        white[k] *= fade
        if (black[k] > 0.01) {
          ctx.fillStyle = `rgba(${HOT},${black[k] * 0.7})`
          ctx.fillRect(...cell(KEYS_LEFT + k * 4, synth.keysTop, 1, 2.8))
        }
        black[k] *= fade
      }

      ctx.drawImage(base, 0, 0, width, height)
      ctx.font = font()
      ctx.textBaseline = 'top'

      // ── sequencer lights
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `rgba(${HOT},${0.1 + led[i] * 0.85})`
        ctx.fillRect(...cell(synth.steps[i], STEP_ROW, 1, 1, lh * 0.18))
        led[i] *= fade
      }

      // ── faders
      for (const s of synth.sliders) {
        const pos = Math.min(1, Math.max(0, s.rest + (s.drift ? Math.sin(t * s.drift * 6 + s.x) * 0.16 : 0)))
        const y = s.bottom - pos * (s.bottom - s.top)
        ctx.fillStyle = `rgba(${HOT},0.8)`
        ctx.fillRect(ox + (s.x - 0.55) * cw, oy + (y + 0.3) * lh, cw * 2.1, lh * 0.4)
      }

      // ── knob pointers
      ctx.fillStyle = `rgba(${HOT},0.85)`
      for (let i = 0; i < synth.knobs.length; i++) {
        const k = synth.knobs[i]
        const a = k.sweep ? Math.sin(t * k.sweep * 6 + i) * 1.9 : ((i * 2.4) % 3.4) - 1.7
        const ch = a < -1.15 ? '-' : a < -0.4 ? '\\' : a < 0.4 ? '|' : a < 1.15 ? '/' : '-'
        ctx.fillText(ch, ox + k.x * cw, oy + k.y * lh)
      }

      // ── display: a wave whose shape breathes with the filter knob
      const drive = 0.55 + Math.sin(t * 0.19 * 6) * 0.35
      for (let x = 0; x < DISPLAY.w; x++) {
        const p = x * 0.52 - t * 3.2
        const v = Math.sin(p) * 0.7 + Math.sin(p * 2 + t) * 0.3 * drive // −1…1
        const level = (1 - (v * 0.5 + 0.5)) * (DISPLAY.h * 2 - 0.01) // 0 = top
        const row = Math.floor(level / 2)
        ctx.fillStyle = `rgba(${HOT},0.9)`
        ctx.fillText(Math.floor(level) % 2 ? '.' : "'", ox + (DISPLAY.x + x) * cw, oy + (DISPLAY.y + row) * lh)
      }
    }

    resize()
    document.fonts?.ready.then(() => { resize(); if (still) draw(0.1, 0) })

    if (still) {
      draw(0.1, 0)
      window.addEventListener('resize', resize)
      return () => window.removeEventListener('resize', resize)
    }

    let raf = 0, last = 0, clock = 0, visible = true
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      clock += dt
      draw(clock, dt)
    }
    const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop() })
    io.observe(canvas)
    const onVisibility = () => (document.hidden ? stop() : start())

    // Pointer plays the keys it passes over.
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const gx = (e.clientX - rect.left - ox) / cw - KEYS_LEFT
      const gy = (e.clientY - rect.top - oy) / lh - synth.keysTop
      if (gy < 0 || gy > 6 || gx < 0 || gx >= OCTAVES * 28) return
      const k = Math.floor(gx / 4)
      const near = Math.round(gx / 4)
      if (gy < 3 && Math.abs(gx - near * 4) < 1.2 && BLACK_AT.includes(near % 7)) black[near] = 1
      else white[k] = 1
    }

    let resizeRaf = 0
    const onResize = () => { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(resize) }

    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    if (finePointer) window.addEventListener('pointermove', onMove, { passive: true })
    start()

    return () => {
      stop()
      cancelAnimationFrame(resizeRaf)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className={`vr-synth block w-full h-full ${className}`} />
}
