import { useEffect, useMemo, type CSSProperties } from 'react'
import { DFTA_EDITIONS } from '../lib/dftaMedia'
import { getLenis } from '../lib/scrollTo'
import { refreshScroll } from '../hooks/useLenis'
import DftaHero from '../components/DftaHero'
import DftaChapterRing from '../components/DftaChapterRing'
import DftaReel from '../components/DftaReel'
import DftaGigs from '../components/DftaGigs'
import DftaFooter from '../components/DftaFooter'

interface Props {
  isMobile: boolean
  onLoadProgress?: (pct: number) => void
  onReady?: () => void
}

export default function DftaPage({ isMobile, onLoadProgress, onReady }: Props) {
  const initial = useMemo(() => DFTA_EDITIONS[0].palette, [])

  // Unstick scroll if a lightbox / Lenis stop left the page frozen
  useEffect(() => {
    document.body.style.overflow = ''
    document.documentElement.style.overflow = ''
    const lenis = getLenis()
    lenis?.start()
    const t = window.setTimeout(() => refreshScroll(), 80)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div
      data-dfta-root
      className="relative w-full min-h-screen bg-[color:var(--dfta-bg)]"
      style={
        {
          '--dfta-accent': initial.accent,
          '--dfta-accent2': initial.accent2,
          '--dfta-bg': initial.bg,
          '--dfta-bone': initial.bone,
        } as CSSProperties
      }
    >
      <DftaHero isMobile={isMobile} onLoadProgress={onLoadProgress} onReady={onReady} />

      {/* Gigs replace manifesto — upcoming side-by-side, archive below */}
      <DftaGigs />

      <DftaChapterRing isMobile={isMobile} />

      <DftaReel />

      <DftaFooter />
    </div>
  )
}
