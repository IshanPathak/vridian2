import { useEffect, type RefObject } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { DFTA_EDITION_BY_SLUG } from '../lib/dftaMedia'

gsap.registerPlugin(ScrollTrigger)

/**
 * Tweens the DFTA page CSS palette vars when this edition section
 * enters the viewport (scroll down or back up).
 */
export function useEditionPalette(
  sectionRef: RefObject<HTMLElement | null>,
  slug: string,
  rootSelector = '[data-dfta-root]',
) {
  useEffect(() => {
    const section = sectionRef.current
    const edition = DFTA_EDITION_BY_SLUG[slug]
    if (!section || !edition) return

    const root = document.querySelector(rootSelector) as HTMLElement | null
    if (!root) return

    const { accent, accent2, bg, bone } = edition.palette

    const apply = () => {
      gsap.to(root, {
        '--dfta-accent': accent,
        '--dfta-accent2': accent2,
        '--dfta-bg': bg,
        '--dfta-bone': bone,
        duration: 0.8,
        ease: 'power2.inOut',
        overwrite: 'auto',
      })
    }

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top 60%',
      end: 'bottom 40%',
      onEnter: apply,
      onEnterBack: apply,
    })

    return () => {
      st.kill()
    }
  }, [sectionRef, slug, rootSelector])
}
