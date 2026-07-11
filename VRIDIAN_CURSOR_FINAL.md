# VRIDIAN — Full Website Build
### Cursor AI Prompt — React + Tailwind + GSAP + Three.js
### Build from scratch. Buttery smooth. Awwwards-level.

---

## WHAT YOU ARE BUILDING

A single-page, scroll-driven, cinematic artist website for **VRIDIAN** — electronic music
producer and DJ from New Delhi, India. The site also houses his club residency IP
**"Don't Feed The Animals"**.

Aesthetic: **dark swamp / reptilian / underground**. Feels alive. Every scroll triggers
something. Nothing is static except by intention. Buttery smooth — no jank, no stutter,
no layout shifts.

---

## TECH STACK — USE EXACTLY THIS

```
React 18          (Vite + React, NOT Next.js)
TypeScript        (strict mode)
Tailwind CSS 3    (utility classes, no custom CSS files unless necessary)
GSAP 3.12         + ScrollTrigger + Lenis adapter
Lenis 1.1         (smooth scroll)
Three.js 0.165    (contact section only)
Framer Motion 11  (component-level micro animations)
Vite 5            (build tool)
```

### Install command
```bash
npm create vite@latest vridian-site -- --template react-ts
cd vridian-site
npm install gsap lenis @studio-freight/react-lenis three @types/three framer-motion
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

## PROJECT STRUCTURE

```
vridian-site/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── public/
│   └── assets/
│       ├── frames/
│       │   └── ezgif-3a4be88d0133cf/     ← folder name exactly as on disk
│       │       ├── ezgif-frame-001.jpg
│       │       ├── ezgif-frame-002.jpg
│       │       └── ... (all frames)
│       ├── models/
│       │   └── nile_crocodile_swimming.glb
│       └── images/
│           ├── vridian-green.jpg
│           └── vridian-red.jpg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css                 ← Tailwind directives + CSS vars only
    ├── components/
    │   ├── Loader.tsx
    │   ├── Nav.tsx
    │   ├── Hero.tsx              ← frame sequence canvas
    │   ├── About.tsx
    │   ├── Releases.tsx
    │   ├── DFTA.tsx
    │   ├── Mixes.tsx
    │   └── Contact.tsx           ← Three.js croc
    ├── hooks/
    │   ├── useFrameSequence.ts   ← canvas frame scrub logic
    │   ├── useLenis.ts           ← Lenis init + GSAP ticker
    │   └── useContactCroc.ts     ← Three.js contact scene
    ├── lib/
    │   ├── constants.ts          ← all artist data, release data
    │   └── frameLoader.ts        ← preload all frames
    └── types/
        └── index.ts
```

---

## TAILWIND CONFIG

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:       '#050805',
        deep:       '#080f08',
        swamp:      '#0d1f0d',
        murk:       '#0a1a0f',
        moss:       '#1a3a1a',
        'green-dark':  '#1e3d1e',
        'green-mid':   '#2d5a27',
        'green-muted': '#4a7c4a',
        'acid':        '#7fff00',
        'acid-dim':    '#4db300',
        'amber':       '#c8a84b',
        'dfta-bg':     '#0f0a05',
        'dfta-warm':   '#3d1a00',
        'dfta-orange': '#e05a1a',
      },
      fontFamily: {
        display: ['Bebas Neue', 'sans-serif'],
        body:    ['Archivo', 'sans-serif'],
        mono:    ['DM Mono', 'monospace'],
      },
      fontSize: {
        'hero': 'clamp(100px, 18vw, 260px)',
        'section': 'clamp(40px, 6vw, 90px)',
      },
    },
  },
  plugins: [],
} satisfies Config
```

---

## CSS VARS + TAILWIND DIRECTIVES

```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Archivo:wght@400;600&family=DM+Mono&display=swap');

:root {
  --acid: #7fff00;
  --amber: #c8a84b;
  --glow-green: 0 0 20px rgba(127,255,0,0.4), 0 0 60px rgba(127,255,0,0.15);
  --glow-amber: 0 0 20px rgba(200,168,75,0.4), 0 0 60px rgba(200,168,75,0.15);
}

* { margin: 0; padding: 0; box-sizing: border-box; }

html { background: #050805; overflow-x: hidden; }

body {
  cursor: none;
  overflow-x: hidden;
  background: #050805;
  color: #e8f0e8;
}

/* Noise overlay */
body::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  opacity: 0.03;
  pointer-events: none;
  z-index: 9999;
}

::selection {
  background: #7fff00;
  color: #050805;
}

/* Scrollbar */
::-webkit-scrollbar { width: 2px; }
::-webkit-scrollbar-track { background: #050805; }
::-webkit-scrollbar-thumb { background: #1e3d1e; }
```

---

## ARTIST DATA — `src/lib/constants.ts`

```ts
export const ARTIST = {
  name:       'VRIDIAN',
  realName:   'Vir RC',
  city:       'New Delhi, India',
  bio:        'Electronic music from New Delhi. Melancholic melodies, driving grooves. Atmospheric, emotive and groovy electronic music — hovering between free-form Electronica, Deep House and Melodic Techno.',
  email:      'vridianmusic@gmail.com',
  booking:    'mallika@lineout.in',
  soundcloud: 'https://soundcloud.com/vridianmusic',
  beatport:   'https://www.beatport.com/artist/vridian/615674',
  ra:         'https://ra.co/dj/vridianmusic',
}

export const RELEASES = [
  { title: 'Khyber',                type: 'EP',       label: 'Qilla Records',       year: '2022' },
  { title: 'Instant Transmission',  type: 'Vinyl EP', label: 'Manjumasi',           year: '2022', collab: 'w/ Atish' },
  { title: 'Silverfish',            type: 'EP',       label: 'Manjumasi',           year: '2021' },
  { title: 'Knowbot',               type: 'EP',       label: 'Qilla Records',       year: '2019' },
  { title: 'Fragments',             type: 'EP',       label: 'Nie Wieder Schlafen', year: '2019' },
  { title: 'Dawn Too Soon',         type: 'Single',   label: 'Traum Schallplatten', year: '2018' },
  { title: 'Bubble Eyes',           type: 'EP',       label: 'Dream Culture',       year: '2019' },
  { title: 'Strange Statistics',    type: 'EP',       label: 'Manjumasi',           year: '2018' },
]

export const DFTA_EVENTS = [
  { date: '27.03.26', artists: 'VRIDIAN × TASNNEEM',        venue: 'Summer House Café, New Delhi', time: '21:00', past: false },
  { date: '26.04.25', artists: 'VRIDIAN × KAMARI b2b MUDEE', venue: 'Bud&Loft',                   time: '',      past: true  },
]

// Frame folder path — update if folder name differs
export const FRAMES_FOLDER = '/assets/frames/ezgif-3a4be88d0133cf'

// Count your frames and set this number
export const TOTAL_FRAMES = 300  // ← UPDATE TO YOUR ACTUAL FRAME COUNT
```

---

## FRAME LOADER — `src/lib/frameLoader.ts`

```ts
import { FRAMES_FOLDER, TOTAL_FRAMES } from './constants'

export function preloadFrames(
  onProgress: (pct: number) => void,
  onComplete: (frames: HTMLImageElement[]) => void
): HTMLImageElement[] {
  const frames: HTMLImageElement[] = []
  let loaded = 0

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const img = new Image()
    const num = String(i).padStart(3, '0')
    img.src = `${FRAMES_FOLDER}/ezgif-frame-${num}.jpg`

    img.onload = () => {
      loaded++
      onProgress(loaded / TOTAL_FRAMES)
      if (loaded === TOTAL_FRAMES) onComplete(frames)
    }
    img.onerror = () => {
      loaded++
      if (loaded === TOTAL_FRAMES) onComplete(frames)
    }

    frames[i - 1] = img
  }

  return frames
}
```

---

## LENIS HOOK — `src/hooks/useLenis.ts`

```ts
import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useLenis() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })

    gsap.ticker.add((time) => { lenis.raf(time * 1000) })
    gsap.ticker.lagSmoothing(0)
    lenis.on('scroll', ScrollTrigger.update)

    // Refresh after mount
    setTimeout(() => ScrollTrigger.refresh(), 100)

    return () => {
      lenis.destroy()
      gsap.ticker.remove((time) => { lenis.raf(time * 1000) })
    }
  }, [])
}
```

---

## FRAME SEQUENCE HOOK — `src/hooks/useFrameSequence.ts`

```ts
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

interface Props {
  canvasRef: React.RefObject<HTMLCanvasElement>
  frames: HTMLImageElement[]
  totalFrames: number
  triggerRef: React.RefObject<HTMLElement>
}

export function useFrameSequence({ canvasRef, frames, totalFrames, triggerRef }: Props) {
  const currentFrameRef = useRef(-1)

  useEffect(() => {
    if (!canvasRef.current || frames.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')!

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      // Redraw current frame after resize
      const idx = Math.max(0, currentFrameRef.current)
      drawFrameAt(idx)
    }

    const drawFrameAt = (index: number) => {
      const img = frames[index]
      if (!img?.complete) return
      const cw = canvas.width
      const ch = canvas.height
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
      const sw = img.naturalWidth * scale
      const sh = img.naturalHeight * scale
      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(img, (cw - sw) / 2, (ch - sh) / 2, sw, sh)
    }

    resize()
    window.addEventListener('resize', resize)

    // Draw frame 0 immediately
    drawFrameAt(0)
    currentFrameRef.current = 0

    // GSAP scroll scrub
    const state = { frame: 0 }

    const st = gsap.to(state, {
      frame: totalFrames - 1,
      ease: 'none',
      scrollTrigger: {
        trigger: triggerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,          // 0.5s lag = buttery
        onUpdate: () => {
          const idx = Math.round(state.frame)
          if (idx === currentFrameRef.current) return
          currentFrameRef.current = idx
          drawFrameAt(idx)
        },
      },
    })

    return () => {
      window.removeEventListener('resize', resize)
      st.scrollTrigger?.kill()
    }
  }, [frames, totalFrames])
}
```

---

## CONTACT THREE.JS HOOK — `src/hooks/useContactCroc.ts`

```ts
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

export function useContactCroc(canvasRef: React.RefObject<HTMLCanvasElement>) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const w = canvas.offsetWidth  || window.innerWidth * 0.6
    const h = canvas.offsetHeight || window.innerHeight

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(w, h, false)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x010301, 0.08)

    // STEEP TOP-DOWN CAMERA — looking down at croc from above
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 100)
    camera.position.set(0, 5, 3.5)
    camera.lookAt(0, 0, 0)

    // GREEN ONLY LIGHTING
    scene.add(new THREE.AmbientLight(0x051005, 0.3))
    const key = new THREE.DirectionalLight(0x3a7a3a, 4.0)
    key.position.set(0, 10, 2)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0x7fff00, 1.5)
    rim.position.set(0, 3, -5)
    scene.add(rim)
    const fillL = new THREE.PointLight(0x4db300, 1.2, 10)
    fillL.position.set(-4, 1, 2)
    scene.add(fillL)
    const fillR = new THREE.PointLight(0x4db300, 1.2, 10)
    fillR.position.set(4, 1, 2)
    scene.add(fillR)
    scene.add(Object.assign(new THREE.PointLight(0x7fff00, 0.8, 6), { position: new THREE.Vector3(0, -3, 1) }))

    // Procedural env for reflections
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture

    const clock = new THREE.Clock()
    let mixer: THREE.AnimationMixer | null = null
    let croc: THREE.Group | null = null
    const base = { x: 0.5, y: -0.5, z: 0 }
    let animId: number
    let visible = false

    // Intersection observer — pause RAF when not visible
    const observer = new IntersectionObserver(
      (e) => { visible = e[0].isIntersecting },
      { threshold: 0.1 }
    )
    observer.observe(canvas.closest('section') || canvas)

    // Load model
    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
    const loader = new GLTFLoader()
    loader.setDRACOLoader(draco)

    loader.load('/assets/models/nile_crocodile_swimming.glb', (gltf) => {
      croc = gltf.scene

      // GLOSSY GREEN METALLIC MATERIAL
      // Nile croc has no baked texture — we own the look completely
      croc.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          (child as THREE.Mesh).material = new THREE.MeshStandardMaterial({
            color:             new THREE.Color(0x0a2a0a),
            emissive:          new THREE.Color(0x1a4a1a),
            emissiveIntensity: 0.4,
            metalness:         0.85,    // high = very reflective
            roughness:         0.15,    // low = glossy/wet/oily
            envMapIntensity:   1.2,
          })
        }
      })

      croc.scale.set(1.4, 1.4, 1.4)
      croc.position.set(base.x, base.y, base.z)
      croc.rotation.y = Math.PI * 0.5
      scene.add(croc)

      mixer = new THREE.AnimationMixer(croc)
      const swimClip = gltf.animations.find(a => a.name === 'Swim')
      if (swimClip) mixer.clipAction(swimClip).play()
    })

    // Resize
    const onResize = () => {
      const nw = canvas.offsetWidth
      const nh = canvas.offsetHeight
      if (!nw || !nh) return
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh, false)
    }
    window.addEventListener('resize', onResize)

    // Animation loop
    const animate = () => {
      animId = requestAnimationFrame(animate)
      if (!visible) return
      const delta = clock.getDelta()
      const elapsed = clock.elapsedTime
      mixer?.update(delta)
      if (croc) {
        croc.position.z = base.z - Math.sin(elapsed * 0.18) * 0.45
        croc.position.y = base.y + Math.cos(elapsed * 0.14) * 0.05
        croc.rotation.z = Math.sin(elapsed * 0.2) * 0.015
      }
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', onResize)
      observer.disconnect()
      renderer.dispose()
    }
  }, [])
}
```

---

## APP.TSX

```tsx
// src/App.tsx
import { useState, useEffect } from 'react'
import { useLenis } from './hooks/useLenis'
import { preloadFrames } from './lib/frameLoader'
import { TOTAL_FRAMES } from './lib/constants'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Releases from './components/Releases'
import DFTA from './components/DFTA'
import Mixes from './components/Mixes'
import Contact from './components/Contact'
import Cursor from './components/Cursor'

export default function App() {
  const [frames, setFrames] = useState<HTMLImageElement[]>([])
  const [loadPct, setLoadPct] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const isMobile = window.innerWidth < 768

  useLenis()

  useEffect(() => {
    if (isMobile) {
      setLoaded(true)
      return
    }

    preloadFrames(
      (pct) => setLoadPct(Math.round(pct * 100)),
      (f) => {
        setFrames(f)
        setTimeout(() => setLoaded(true), 400)
      }
    )
  }, [])

  return (
    <>
      <Cursor />
      <Loader progress={loadPct} visible={!loaded} />
      <Nav />
      <main>
        <Hero frames={frames} totalFrames={TOTAL_FRAMES} isMobile={isMobile} />
        <About />
        <Releases />
        <DFTA />
        <Mixes />
        <Contact />
      </main>
    </>
  )
}
```

---

## CURSOR COMPONENT — `src/components/Cursor.tsx`

```tsx
import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dotRef  = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mouseX = 0, mouseY = 0
    let ringX  = 0, ringY  = 0
    let raf: number

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = mouseX + 'px'
        dotRef.current.style.top  = mouseY + 'px'
      }
    }
    document.addEventListener('mousemove', onMove)

    const tick = () => {
      ringX += (mouseX - ringX) * 0.12
      ringY += (mouseY - ringY) * 0.12
      if (ringRef.current) {
        ringRef.current.style.left = ringX + 'px'
        ringRef.current.style.top  = ringY + 'px'
      }
      raf = requestAnimationFrame(tick)
    }
    tick()

    // Hover enlargement
    const addHover = () => document.body.classList.add('cursor-hover')
    const rmHover  = () => document.body.classList.remove('cursor-hover')
    document.querySelectorAll('a, button, [data-hover]').forEach(el => {
      el.addEventListener('mouseenter', addHover)
      el.addEventListener('mouseleave', rmHover)
    })

    return () => {
      document.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div
        ref={dotRef}
        className="fixed w-1.5 h-1.5 rounded-full pointer-events-none z-[10000]
                   -translate-x-1/2 -translate-y-1/2"
        style={{ background: '#7fff00', boxShadow: '0 0 8px #7fff00, 0 0 20px rgba(127,255,0,0.4)' }}
      />
      <div
        ref={ringRef}
        className="fixed w-8 h-8 rounded-full border pointer-events-none z-[10000]
                   -translate-x-1/2 -translate-y-1/2 transition-[width,height,opacity] duration-300"
        style={{ borderColor: 'rgba(127,255,0,0.5)' }}
      />
    </>
  )
}
```

---

## LOADER COMPONENT — `src/components/Loader.tsx`

```tsx
interface Props { progress: number; visible: boolean }

export default function Loader({ progress, visible }: Props) {
  return (
    <div className={`fixed inset-0 z-[99999] flex flex-col items-center justify-center gap-6
                     bg-void transition-opacity duration-700
                     ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <h1 className="font-display text-8xl tracking-widest text-white/90">
        VRIDIAN
      </h1>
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
        {progress < 100 ? 'Loading...' : 'Entering'}
      </p>
    </div>
  )
}
```

---

## NAV COMPONENT — `src/components/Nav.tsx`

```tsx
import { useEffect, useState } from 'react'

const links = [
  { label: 'About',   href: '#about'   },
  { label: 'Music',   href: '#releases'},
  { label: 'DFTA',    href: '#dfta'    },
  { label: 'Mixes',   href: '#mixes'   },
  { label: 'Contact', href: '#contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[1000] px-[8vw] py-6
                     flex justify-between items-center transition-all duration-500
                     ${scrolled ? 'backdrop-blur-md bg-void/80' : 'bg-transparent'}`}>
      <span className="font-display text-2xl tracking-widest text-white/90">VR</span>
      <div className="hidden md:flex gap-10">
        {links.map(l => (
          <a key={l.href} href={l.href}
             className="font-mono text-[10px] tracking-[0.2em] uppercase
                        text-green-muted hover:text-acid transition-colors duration-200">
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
```

---

## HERO COMPONENT — `src/components/Hero.tsx`

```tsx
import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useFrameSequence } from '../hooks/useFrameSequence'

interface Props {
  frames: HTMLImageElement[]
  totalFrames: number
  isMobile: boolean
}

export default function Hero({ frames, totalFrames, isMobile }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef  = useRef<HTMLCanvasElement>(null)

  useFrameSequence({
    canvasRef,
    frames,
    totalFrames,
    triggerRef: sectionRef,
  })

  return (
    // Section is 400vh — canvas stays sticky while user scrolls through it
    <section ref={sectionRef} id="hero" className="relative h-[600vh] bg-void">

      {/* Sticky viewport-height container */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">

        {/* Frame sequence canvas OR mobile gradient fallback */}
        {isMobile ? (
          <div className="absolute inset-0 bg-gradient-radial from-moss/50 to-void" />
        ) : (
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
        )}

        {/* Gradient overlay — keeps text readable */}
        <div className="absolute inset-0 pointer-events-none"
             style={{
               background: `
                 linear-gradient(to right, rgba(5,8,5,0.82) 0%, rgba(5,8,5,0.4) 45%, rgba(5,8,5,0.05) 100%),
                 linear-gradient(to top, rgba(5,8,5,0.9) 0%, transparent 35%)
               `
             }} />

        {/* Text content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          className="absolute bottom-[12vh] left-[8vw] z-10"
        >
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                           text-acid mb-4">
            New Delhi, India — Electronic Music
          </span>
          <h1 className="font-display leading-[0.85] tracking-wide text-white/90"
              style={{ fontSize: 'clamp(100px, 18vw, 260px)' }}>
            VRIDIAN
          </h1>
          <p className="font-mono text-[11px] tracking-[0.2em] uppercase
                        text-green-muted mt-4">
            Melancholic Melodies / Driving Grooves
          </p>
        </motion.div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 right-[8vw] flex flex-col items-center gap-2.5 z-10">
          <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-green-muted">
            Scroll
          </span>
          <div className="w-px h-14 relative overflow-hidden"
               style={{ background: 'linear-gradient(to bottom, #7fff00, transparent)' }}>
            <div className="absolute inset-0 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  )
}
```

---

## ABOUT COMPONENT — `src/components/About.tsx`

```tsx
import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { ARTIST } from '../lib/constants'

export default function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordsRef   = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!wordsRef.current) return
    const words = wordsRef.current.querySelectorAll('.word')

    gsap.fromTo(words,
      { opacity: 0, y: 14 },
      {
        opacity: 1, y: 0,
        stagger: 0.04,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 75%',
          end: 'center center',
          scrub: 1,
        }
      }
    )
  }, [])

  const bioWords = ARTIST.bio.split(' ')

  return (
    <section ref={sectionRef} id="about"
             className="relative min-h-screen bg-deep grid md:grid-cols-2
                        items-center gap-[8vw] px-[8vw] py-[15vh]">

      {/* Left — text */}
      <div>
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                         text-green-muted mb-6">
          The Artist
        </span>
        <h2 className="font-display text-white/90 mb-8 leading-[0.9]"
            style={{ fontSize: 'clamp(40px, 6vw, 90px)' }}>
          Vir RC<br />aka VRIDIAN
        </h2>
        <div ref={wordsRef}
             className="font-body text-white/50 leading-relaxed max-w-lg"
             style={{ fontSize: 'clamp(15px, 1.5vw, 20px)' }}>
          {bioWords.map((word, i) => (
            <span key={i} className="word inline-block mr-[0.3em] opacity-0">
              {word}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="flex gap-10 mt-12">
          {[
            { num: '2017', label: 'Started' },
            { num: '9+',   label: 'Labels'  },
            { num: 'Delhi',label: 'Base'    },
          ].map(s => (
            <div key={s.label}>
              <p className="font-mono text-xl text-white/80">{s.num}</p>
              <p className="font-mono text-[10px] tracking-widest uppercase text-green-muted mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Right — photo */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden aspect-[3/4] hidden md:block"
      >
        <img
          src="/assets/images/vridian-green.jpg"
          alt="Vridian"
          className="w-full h-full object-cover"
          style={{ filter: 'saturate(0.7) brightness(0.8)' }}
        />
        <div className="absolute inset-0"
             style={{ background: 'linear-gradient(135deg, #050805 0%, transparent 60%)' }} />
      </motion.div>
    </section>
  )
}
```

---

## RELEASES COMPONENT — `src/components/Releases.tsx`

```tsx
import { useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { RELEASES, ARTIST } from '../lib/constants'

function ReleaseCard({ release, index }: { release: typeof RELEASES[0]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)

  // 3D tilt
  const onMove = (e: React.MouseEvent) => {
    const r = cardRef.current!.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width  - 0.5
    const y = (e.clientY - r.top)  / r.height - 0.5
    cardRef.current!.style.transform =
      `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`
  }
  const onLeave = () => {
    cardRef.current!.style.transform =
      'perspective(800px) rotateY(0) rotateX(0) translateZ(0)'
  }

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-hover
      className="relative aspect-[3/4] border border-green-dark bg-swamp
                 overflow-hidden group cursor-pointer
                 transition-[border-color] duration-300 hover:border-acid-dim"
      style={{ transformStyle: 'preserve-3d', transition: 'transform 0.2s ease, border-color 0.3s' }}
    >
      {/* Reptile scale texture */}
      <div className="absolute inset-0 opacity-40 pointer-events-none"
           style={{
             backgroundImage: `
               radial-gradient(ellipse 6px 4px at 6px 4px, rgba(45,90,39,0.2) 80%, transparent),
               radial-gradient(ellipse 6px 4px at 0px 8px, rgba(26,58,26,0.12) 80%, transparent)
             `,
             backgroundSize: '12px 8px',
           }} />

      {/* Content */}
      <div className="absolute bottom-14 left-6 right-6">
        <p className="font-mono text-[10px] tracking-widest uppercase text-green-muted">
          {release.label} — {release.year}
        </p>
        <h3 className="font-display text-3xl tracking-wide text-white/90 mt-1">
          {release.title}
        </h3>
        {release.collab && (
          <p className="font-mono text-[10px] text-amber mt-1">{release.collab}</p>
        )}
        <p className="font-mono text-[9px] tracking-widest uppercase text-green-dark mt-1">
          {release.type}
        </p>
      </div>

      {/* Links */}
      <div className="absolute bottom-5 left-6 flex gap-4">
        <a href={ARTIST.beatport} target="_blank"
           className="font-mono text-[9px] tracking-widest uppercase
                      text-green-muted hover:text-acid transition-colors">
          Beatport ↗
        </a>
        <a href={ARTIST.soundcloud} target="_blank"
           className="font-mono text-[9px] tracking-widest uppercase
                      text-green-muted hover:text-acid transition-colors">
          SoundCloud ↗
        </a>
      </div>

      {/* Hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500
                      pointer-events-none"
           style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(127,255,0,0.07), transparent 70%)' }} />
    </motion.div>
  )
}

export default function Releases() {
  return (
    <section id="releases" className="bg-deep px-[8vw] py-[15vh]">
      <div className="flex items-end justify-between mb-[8vh]">
        <div>
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                           text-green-muted mb-3">
            Discography
          </span>
          <h2 className="font-display text-white/90 leading-[0.9]"
              style={{ fontSize: 'clamp(40px, 6vw, 90px)' }}>
            Music
          </h2>
        </div>
        <a href={ARTIST.beatport} target="_blank"
           className="font-mono text-[10px] tracking-widest uppercase
                      text-green-muted hover:text-acid transition-colors border-b border-green-dark pb-1">
          View All ↗
        </a>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px">
        {RELEASES.map((r, i) => <ReleaseCard key={r.title} release={r} index={i} />)}
      </div>
    </section>
  )
}
```

---

## DFTA COMPONENT — `src/components/DFTA.tsx`

```tsx
import { motion } from 'framer-motion'
import { DFTA_EVENTS } from '../lib/constants'

export default function DFTA() {
  return (
    <section id="dfta"
             className="relative min-h-screen overflow-hidden"
             style={{ background: '#0f0a05' }}>

      {/* Animated background glow */}
      <div className="absolute inset-0 pointer-events-none animate-pulse"
           style={{
             background: `
               radial-gradient(ellipse 80% 50% at 80% 60%, rgba(13,43,13,0.6) 0%, transparent 70%),
               radial-gradient(ellipse 40% 40% at 20% 40%, rgba(200,80,30,0.07) 0%, transparent 60%)
             `,
             animationDuration: '8s',
           }} />

      <div className="relative z-10 px-[8vw] py-[15vh] grid md:grid-cols-2 gap-[8vw]">

        {/* Left — brand */}
        <div>
          <motion.span
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="block font-mono text-[10px] tracking-[0.25em] uppercase
                       text-amber/60 mb-6"
          >
            A Vridian Production
          </motion.span>

          <motion.h2
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="font-display leading-[0.88] tracking-wide mb-6"
            style={{
              fontSize: 'clamp(60px, 9vw, 140px)',
              color: '#e05a1a',
              textShadow: '0 0 40px rgba(224,90,26,0.35)',
            }}
          >
            DON'T FEED<br />THE ANIMALS
          </motion.h2>

          <p className="font-mono text-[11px] tracking-widest uppercase text-amber/50">
            Club Residency by Vir RC — New Delhi
          </p>
        </div>

        {/* Right — events */}
        <div>
          <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                           text-amber/50 mb-8">
            Events
          </span>

          <div className="space-y-0">
            {DFTA_EVENTS.map((ev, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.7 }}
                className={`flex items-center gap-6 py-5 border-b
                            transition-colors duration-300 hover:border-dfta-orange
                            ${ev.past ? 'opacity-40' : 'opacity-100'}
                            ${i === 0 ? 'border-t border-dfta-warm' : ''}`}
                style={{ borderColor: '#3d1a00' }}
              >
                <span className="font-mono text-xs text-amber min-w-[72px]">
                  {ev.date}
                </span>
                <div className="flex-1">
                  <p className="font-body font-semibold text-sm tracking-wide text-white/90">
                    {ev.artists}
                  </p>
                  <p className="font-mono text-[10px] text-amber/50 mt-0.5">
                    {ev.venue}{ev.time ? ` — ${ev.time}` : ''}
                  </p>
                </div>
                <span className={`font-mono text-[9px] tracking-widest uppercase px-2 py-1 border
                                  ${ev.past
                                    ? 'text-amber/30 border-amber/10'
                                    : 'text-dfta-orange border-dfta-orange/40'}`}>
                  {ev.past ? 'Past' : 'Upcoming'}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
```

---

## MIXES COMPONENT — `src/components/Mixes.tsx`

```tsx
import { motion } from 'framer-motion'
import { ARTIST } from '../lib/constants'

export default function Mixes() {
  return (
    <section id="mixes" className="relative min-h-screen bg-void overflow-hidden flex items-center">

      {/* Water ripples — CSS */}
      {[1, 2, 3].map(i => (
        <div key={i}
             className="absolute rounded-full border border-acid/[0.06] pointer-events-none animate-ping"
             style={{
               width:  `${150 + i * 100}px`,
               height: `${100 + i * 60}px`,
               top:    `${30 + i * 15}%`,
               left:   `${15 + i * 25}%`,
               animationDuration: `${4 + i * 2}s`,
               animationDelay:    `${i * 1.5}s`,
             }} />
      ))}

      <div className="relative z-10 px-[8vw] w-full max-w-3xl">
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                         text-green-muted mb-4">
          Listen
        </span>
        <h2 className="font-display text-white/90 leading-[0.9] mb-12"
            style={{ fontSize: 'clamp(40px, 6vw, 90px)' }}>
          IN THE<br />SWAMP
        </h2>

        {/* SoundCloud embed */}
        <div className="border border-green-dark overflow-hidden">
          <iframe
            width="100%"
            height="300"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={`https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/users/vridianmusic&color=%237fff00&inverse=true&auto_play=false&show_user=true`}
            className="block"
          />
        </div>

        {/* Links */}
        <div className="flex gap-8 mt-8">
          {[
            { label: 'SoundCloud', href: ARTIST.soundcloud },
            { label: 'Beatport',   href: ARTIST.beatport   },
            { label: 'RA',         href: ARTIST.ra          },
          ].map(l => (
            <a key={l.label} href={l.href} target="_blank"
               className="font-mono text-[10px] tracking-[0.15em] uppercase
                          text-green-muted hover:text-acid transition-colors
                          border-b border-green-dark pb-1 hover:border-acid">
              {l.label} ↗
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
```

---

## CONTACT COMPONENT — `src/components/Contact.tsx`

```tsx
import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useContactCroc } from '../hooks/useContactCroc'
import { ARTIST } from '../lib/constants'

export default function Contact() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useContactCroc(canvasRef)

  return (
    <section id="contact"
             className="relative min-h-screen bg-void flex items-center overflow-hidden">

      {/* Three.js canvas — right 60%, croc renders here */}
      <canvas
        ref={canvasRef}
        className="absolute top-0 right-0 h-full"
        style={{ width: '60%', opacity: 0.9, zIndex: 1 }}
      />

      {/* Text — left 45% */}
      <div className="relative z-10 w-full md:w-[45%] px-[8vw] py-[15vh]">
        <span className="block font-mono text-[10px] tracking-[0.25em] uppercase
                         text-green-muted mb-6">
          Get In Touch
        </span>

        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-white/90 leading-[0.9] mb-16"
          style={{ fontSize: 'clamp(50px, 6vw, 100px)' }}
        >
          Enter<br />The Den
        </motion.h2>

        <div className="grid grid-cols-1 gap-10 mb-12">
          {[
            { type: 'General',              email: ARTIST.email   },
            { type: 'Bookings & Management', email: ARTIST.booking },
          ].map(c => (
            <motion.div
              key={c.type}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <span className="block font-mono text-[9px] tracking-[0.25em] uppercase
                               text-green-muted mb-2">
                {c.type}
              </span>
              <a href={`mailto:${c.email}`}
                 className="font-body text-white/80 hover:text-acid transition-colors
                            border-b border-green-dark pb-1 hover:border-acid"
                 style={{ fontSize: 'clamp(13px, 1.2vw, 17px)' }}>
                {c.email}
              </a>
            </motion.div>
          ))}
        </div>

        <div className="flex gap-8">
          {[
            { label: 'SoundCloud', href: ARTIST.soundcloud },
            { label: 'Beatport',   href: ARTIST.beatport   },
            { label: 'RA',         href: ARTIST.ra          },
          ].map(l => (
            <a key={l.label} href={l.href} target="_blank"
               className="font-mono text-[9px] tracking-[0.2em] uppercase
                          text-green-dark hover:text-green-muted transition-colors">
              {l.label}
            </a>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-8 left-[8vw] right-[8vw] flex justify-between
                         font-mono text-[10px] tracking-widest uppercase text-green-dark z-10">
        <span>© 2025 VRIDIAN — All Rights Reserved</span>
        <span>New Delhi, India</span>
      </footer>
    </section>
  )
}
```

---

## BEFORE RUNNING — CRITICAL STEPS

```
1. Count your frames inside:
   public/assets/frames/ezgif-3a4be88d0133cf/

2. Open src/lib/constants.ts and set:
   export const TOTAL_FRAMES = [YOUR COUNT]

3. Verify the folder name matches EXACTLY:
   export const FRAMES_FOLDER = '/assets/frames/ezgif-3a4be88d0133cf'
   (copy-paste the folder name from Explorer — do not retype it)

4. If your frames don't start at 001, adjust preloader.ts accordingly

5. npm install
6. npm run dev
```

---

## PERFORMANCE RULES — MUST FOLLOW

```
- scrub: 0.5 on hero ScrollTrigger — never set to 0 (causes jank)
- Canvas drawImage uses object-fit:cover math — no stretching
- IntersectionObserver gates Three.js RAF — never renders off-screen
- Framer Motion whileInView + once:true — no re-triggering
- GSAP ticker drives Lenis — never use setInterval
- All images loaded before loader dismisses — no blank canvas flicker
- renderer.setPixelRatio(Math.min(devicePixelRatio, 2)) — cap at 2x
- No Three.js in hero or any section except contact
```

---

## EXECUTION ORDER

```
1.  npm create vite + npm install
2.  Set up Tailwind (tailwind.config.ts + index.css)
3.  Create src/lib/constants.ts — set TOTAL_FRAMES + FRAMES_FOLDER
4.  Create src/lib/frameLoader.ts
5.  Create src/hooks/useLenis.ts
6.  Create src/hooks/useFrameSequence.ts
7.  Create src/hooks/useContactCroc.ts
8.  Create all components in src/components/
9.  Create src/App.tsx
10. Write index.html
11. npm run dev
12. Verify frame scrub works on scroll in hero
13. Verify contact croc renders green + top-down
14. Check mobile layout (resize to 375px)
15. npm run build && npm run preview
```

---

## CRITICAL — FRAME SEQUENCE BEHAVIOUR (300 FRAMES)

### What the frames contain
- Frames 001–080:  Croc submerged, only eyes visible above water. Dark swamp.
- Frames 081–180:  Croc rises, walks toward camera. Jaw still closed.
- Frames 181–250:  Jaw begins opening. Camera pushes in toward mouth.
- Frames 251–300:  Camera inside mouth. Pure darkness by frame 300.

### Hero section height
Set to `600vh` — this gives the 300 frames enough scroll room to play
slowly and dramatically. Too short = animation rushes past.

### The mouth-to-site transition
Frame 300 is near-pure darkness. The site sections below the hero
must begin with a `bg-void` background so there is zero visible
seam between the last frame and the first section. The About section
fades up from that same darkness — the mouth swallows you into the site.

Add this to the About section wrapper:
```tsx
// About section starts invisible, fades in as hero sequence ends
<section id="about" className="relative bg-void ...">
  {/* Gradient at top — blends with the black of frame 300 */}
  <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none"
       style={{ background: 'linear-gradient(to bottom, #050805, transparent)' }} />
  ...
</section>
```

### VRIDIAN title placement
The hero title "VRIDIAN" should be visible from frame 1 (overlaid on
the croc-in-water shot) and fade OUT before frame 180 when the jaw
starts opening — so the text is gone before the camera enters the mouth.

```tsx
// In Hero.tsx — fade title out at 50% scroll progress
useEffect(() => {
  gsap.to('.hero-content', {
    opacity: 0,
    scrollTrigger: {
      trigger: sectionRef.current,
      start: '40% top',   // start fading at 40% scroll
      end: '55% top',     // fully gone by 55%
      scrub: true,
    }
  })
}, [])
```

### Scroll hint
Hide the scroll hint arrow once user starts scrolling (after 5% progress):
```tsx
gsap.to('.hero-scroll-hint', {
  opacity: 0,
  scrollTrigger: {
    trigger: sectionRef.current,
    start: '3% top',
    end: '8% top',
    scrub: true,
  }
})
```

### Frame folder — confirmed path
```ts
export const FRAMES_FOLDER = '/assets/frames/ezgif-3a4be88d0133cf'
export const TOTAL_FRAMES  = 300
```

Files are named `ezgif-frame-001.jpg` through `ezgif-frame-300.jpg`.
All zero-padded to 3 digits. Preloader handles this correctly already.
