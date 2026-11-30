import { useEffect, useState, type MouseEvent } from 'react'
import { getPageFromPath, navigateTo, type SitePage } from '../lib/routing'
import { scrollToSection } from '../lib/scrollTo'

const homeLinks = [
  { label: 'Gigs', id: 'gigs' },
  { label: 'Discography', id: 'discography' },
  { label: 'Mixes', id: 'mixes' },
  { label: 'Classroom', id: 'learn' },
  { label: 'Social', id: 'social' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [page, setPage] = useState<SitePage>(() => getPageFromPath(window.location.pathname))

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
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
    if (id === 'learn') {
      navigateTo('learn')
      return
    }
    if (page !== 'home') {
      // Leave the target in the address. App scrolls to it after the home
      // page has loaded and its layout has settled; a fixed short delay
      // here measured too early and landed short of the section.
      navigateTo('home')
      history.replaceState(null, '', `/#${id}`)
      return
    }
    scrollToSection(id)
  }

  const dftaActive = page === 'dfta'
  const learnActive = page === 'learn'

  return (
    <div
      className={`pointer-events-auto w-full max-w-[100vw] px-3.5 sm:px-6 md:px-[8vw] py-2 sm:py-3
                  flex items-center justify-between gap-2.5 sm:gap-3 transition-all duration-500
                  ${
                    scrolled
                      ? 'bg-void/80 backdrop-blur-md border-b border-white/[0.06]'
                      : 'bg-void/40 backdrop-blur-sm border-b border-transparent'
                  }`}
    >
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="relative group/vrc shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="font-display text-[22px] sm:text-2xl tracking-widest text-white hover:text-acid transition-colors
                       min-h-11 min-w-11 inline-flex items-center"
            aria-describedby="vrc-reveal"
          >
            VRC
          </button>

          <div
            id="vrc-reveal"
            role="tooltip"
            className="pointer-events-none absolute left-0 top-full z-50 mt-2
                       origin-top-left scale-95 opacity-0 translate-y-1
                       transition-all duration-200 ease-out
                       group-hover/vrc:opacity-100 group-hover/vrc:scale-100 group-hover/vrc:translate-y-0
                       group-focus-within/vrc:opacity-100 group-focus-within/vrc:scale-100 group-focus-within/vrc:translate-y-0"
          >
            <div className="flex flex-col items-center border border-white/15 bg-void/95 px-3 py-2.5 shadow-lg shadow-black/50 backdrop-blur-md">
              <span className="font-mono text-[9px] tracking-[0.12em] uppercase text-white/80 whitespace-nowrap">
                Vir Rattan Chowdhry
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0.5 pl-2 sm:pl-3 border-l border-white/15">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className={`font-mono text-[10px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase
                        min-h-9 px-2.5 sm:px-2.5 py-2 rounded-full transition-colors
                        ${
                          page === 'home'
                            ? 'bg-white/10 text-acid'
                            : 'text-white/45 hover:text-white'
                        }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigateTo('dfta')}
            className={`font-mono text-[10px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase
                        min-h-9 px-2.5 sm:px-2.5 py-2 rounded-full transition-colors
                        ${
                          dftaActive
                            ? 'bg-white/10 text-[color:var(--dfta-accent,#e05a1a)]'
                            : 'text-white/45 hover:text-white'
                        }`}
          >
            DFTA
          </button>
          <button
            type="button"
            onClick={() => navigateTo('learn')}
            className={`font-mono text-[10px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase
                        min-h-9 px-2.5 sm:px-2.5 py-2 rounded-full transition-colors
                        ${
                          learnActive
                            ? 'bg-white/10 text-acid'
                            : 'text-white/45 hover:text-white'
                        }`}
          >
            Learn
          </button>
        </div>
      </div>

      {/* The section links take the room that is left and scroll sideways
          inside it, so on a narrow phone they never run under the page buttons. */}
      {(page === 'home' || page === 'learn') && (
        <nav className="flex items-center gap-0.5 sm:gap-1 min-w-0 shrink overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {homeLinks.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={goSection(l.id)}
              className={`font-mono text-[10px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.14em] uppercase
                          min-h-9 px-2.5 sm:px-3 py-2 rounded-full transition-colors duration-200 whitespace-nowrap shrink-0
                          ${
                            l.id === 'learn' && learnActive
                              ? 'bg-white/10 text-acid'
                              : 'text-white/50 hover:text-acid hover:bg-white/5'
                          }`}
            >
              {l.label}
            </button>
          ))}
        </nav>
      )}
      {dftaActive && <div className="w-px" aria-hidden />}
    </div>
  )
}
