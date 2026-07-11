import { useEffect, useState, type MouseEvent } from 'react'
import { getPageFromPath, navigateTo, type SitePage } from '../lib/routing'
import { scrollToSection } from '../lib/scrollTo'

const homeLinks = [
  { label: 'Music', id: 'music' },
  { label: 'Gigs', id: 'gigs' },
  { label: 'Social', id: 'social' },
]

const siteTabs: { page: SitePage; label: string }[] = [
  { page: 'home', label: 'VRIDIAN' },
  { page: 'dfta', label: "Don't Feed The Animals" },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [page, setPage] = useState<SitePage>(() => getPageFromPath(window.location.pathname))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sync = () => setPage(getPageFromPath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const goSection = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    scrollToSection(id)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500
                  ${scrolled ? 'backdrop-blur-md bg-void/85' : 'bg-void/40'}
                  ${page === 'dfta' ? 'border-b border-dfta-warm/30' : ''}`}
    >
      <div className={`px-[8vw] py-3 flex items-center gap-6 ${page === 'home' ? 'border-b border-green-dark/60' : ''}`}>
        {siteTabs.map((tab) => (
          <button
            key={tab.page}
            type="button"
            onClick={() => navigateTo(tab.page)}
            className={`font-mono text-[10px] tracking-[0.18em] uppercase transition-colors duration-200
                        ${page === tab.page
                          ? page === 'dfta' ? 'text-dfta-orange' : 'text-acid'
                          : page === 'dfta' ? 'text-amber/50 hover:text-dfta-orange' : 'text-green-muted hover:text-acid-dim'
                        }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {page === 'home' && (
        <nav className="px-[8vw] py-4 flex justify-between items-center">
          <button
            type="button"
            onClick={goSection('hero')}
            className="font-display text-2xl tracking-widest text-white/90 hover:text-acid transition-colors"
          >
            VR
          </button>
          <div className="hidden md:flex gap-10">
            {homeLinks.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={goSection(l.id)}
                className="font-mono text-[10px] tracking-[0.2em] uppercase
                            text-green-muted hover:text-acid transition-colors duration-200"
              >
                {l.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
