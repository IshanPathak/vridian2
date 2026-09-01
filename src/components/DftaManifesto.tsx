import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { DFTA_BRAND } from '../lib/dftaMedia'

gsap.registerPlugin(ScrollTrigger)

const lines = [
  { kind: 'eyebrow' as const, text: 'A Delhi club night' },
  { kind: 'struck' as const, text: "DON'T FEED THE ANIMALS" },
  { kind: 'accent' as const, text: 'DO FEED THE ANIMALS' },
  {
    kind: 'body' as const,
    text: 'Menacing whimsy. Predators with a dry sense of humour, drawn flat and geometric, never cute. The music is serious. The party is not. Both are the point.',
  },
]

export default function DftaManifesto() {
  const sectionRef = useRef<HTMLElement>(null)
  const jawsRef = useRef<HTMLImageElement>(null)
  const strikeRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const jaws = jawsRef.current
    const section = sectionRef.current
    if (!jaws || !section) return

    const spin = gsap.to(jaws, {
      rotate: 360,
      duration: 240,
      repeat: -1,
      ease: 'none',
    })

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        jaws,
        { scale: 1 },
        {
          scale: 1.25,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    })

    return () => {
      spin.kill()
      mm.revert()
    }
  }, [])

  useEffect(() => {
    const bar = strikeRef.current
    if (!bar) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        bar,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.7,
          delay: 0.3,
          ease: 'power3.inOut',
          transformOrigin: 'left',
          scrollTrigger: {
            trigger: bar,
            start: 'top 80%',
            once: true,
          },
        },
      )
    })
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(bar, { scaleX: 1 })
    })
    return () => mm.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[70vh] md:min-h-[80vh] flex items-center justify-center overflow-hidden bg-dfta-ink px-[5vw] sm:px-[8vw] py-16 md:py-20"
    >
      <img
        ref={jawsRef}
        src={DFTA_BRAND.jawsFull}
        alt=""
        className="absolute pointer-events-none opacity-[0.07]"
        style={{ width: 'min(78vw, 900px)', height: 'auto' }}
        width={900}
        height={900}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-4xl">
        {lines.map((line, i) => {
          if (line.kind === 'eyebrow') {
            return (
              <motion.span
                key={line.text}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
                className="font-mono text-[10px] tracking-[0.25em] uppercase mb-6"
                style={{ color: 'color-mix(in srgb, var(--dfta-accent) 60%, transparent)' }}
              >
                {line.text}
              </motion.span>
            )
          }
          if (line.kind === 'struck') {
            return (
              <motion.h2
                key={line.text}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: i * 0.12, duration: 0.65 }}
                className="relative font-display leading-[0.9] mb-2"
                style={{
                  fontSize: 'clamp(44px, 7vw, 110px)',
                  color: 'color-mix(in srgb, var(--dfta-bone) 25%, transparent)',
                }}
              >
                {line.text}
                <span
                  ref={strikeRef}
                  aria-hidden
                  className="absolute left-0 top-1/2 h-[3px] w-full origin-left"
                  style={{
                    background: 'var(--dfta-accent)',
                    transform: 'scaleX(0)',
                  }}
                />
              </motion.h2>
            )
          }
          if (line.kind === 'accent') {
            return (
              <motion.h2
                key={line.text}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: i * 0.12 + 0.15, duration: 0.7 }}
                className="font-display leading-[0.9] mb-8"
                style={{
                  fontSize: 'clamp(52px, 8.5vw, 130px)',
                  color: 'var(--dfta-accent)',
                }}
              >
                {line.text}
              </motion.h2>
            )
          }
          return (
            <motion.p
              key={line.text}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: i * 0.12, duration: 0.6 }}
              className="font-body max-w-2xl text-base sm:text-lg leading-relaxed"
              style={{ color: 'color-mix(in srgb, var(--dfta-bone) 60%, transparent)' }}
            >
              {line.text}
            </motion.p>
          )
        })}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ delay: 0.55, duration: 0.6 }}
          className="mt-12 flex flex-wrap justify-center gap-6 font-mono text-[10px] tracking-[0.2em] uppercase"
          style={{ color: 'color-mix(in srgb, var(--dfta-bone) 35%, transparent)' }}
        >
          <span>Summer House Café</span>
          <span>New Delhi</span>
          <span>Since 2022</span>
        </motion.div>
      </div>
    </section>
  )
}
