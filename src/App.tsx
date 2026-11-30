import { Component, useState, useEffect, useCallback, Suspense, lazy, type ReactNode } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useLenis, refreshScroll } from './hooks/useLenis'
import { getPageFromPath } from './lib/routing'
import { scrollToSection } from './lib/scrollTo'
import { ContentProvider } from './context/ContentContext'
import { LearnProvider } from './context/LearnContext'
import Loader from './components/Loader'
import Nav from './components/Nav'
import GigBanner from './components/GigBanner'
import Atmosphere from './components/Atmosphere'
import PointerSquare from './components/PointerSquare'
import HomePage from './pages/HomePage'

const DftaPage = lazy(() => import('./pages/DftaPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const LearnPage = lazy(() => import('./pages/LearnPage'))

gsap.registerPlugin(ScrollTrigger)

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px) and (pointer: coarse)').matches
      : false,
  )

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px) and (pointer: coarse)')
    const onChange = () => setIsMobile(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isMobile
}

/**
 * A lazy page can fail to load: the network drops, or the tab is older than
 * the last deploy and asks for a file that no longer exists. Without this the
 * whole site goes blank. Show a way back instead.
 */
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center gap-6 px-[8vw] text-center">
        <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-white/60">
          This page did not load.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="font-mono text-[11px] tracking-[0.2em] uppercase px-6 py-3 border border-acid
                     text-acid hover:bg-acid hover:text-void transition-colors duration-300"
        >
          Reload
        </button>
      </div>
    )
  }
}

function resetScrollTriggers() {
  ScrollTrigger.getAll().forEach((st) => st.kill())
}

function AppContent() {
  const [progress, setProgress] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [page, setPage] = useState(() => getPageFromPath(window.location.pathname))
  const isMobile = useIsMobile()

  useLenis()

  useEffect(() => {
    setLoaded(false)
    setProgress(0)

    if (page !== 'dfta') {
      setProgress(60)
      const timer = setTimeout(() => {
        setProgress(100)
        refreshScroll()
        setLoaded(true)
      }, 600)
      return () => clearTimeout(timer)
    }
  }, [page])

  // Deep link: opening /#mixes directly should land on that section. The
  // browser tries before React has drawn anything, so do it after the load.
  useEffect(() => {
    if (!loaded || page !== 'home') return
    const id = window.location.hash.slice(1)
    if (!id || window.scrollY > 4) return
    const timer = window.setTimeout(() => scrollToSection(id), 120)
    return () => window.clearTimeout(timer)
  }, [loaded, page])

  const onDftaProgress = useCallback((pct: number) => {
    setProgress(pct)
  }, [])

  const onDftaReady = useCallback(() => {
    setProgress(100)
    window.setTimeout(() => {
      refreshScroll()
      setLoaded(true)
    }, 200)
  }, [])

  useEffect(() => {
    const sync = () => {
      const next = getPageFromPath(window.location.pathname)
      if (next !== page) resetScrollTriggers()
      setPage(next)
      requestAnimationFrame(() => {
        refreshScroll()
        window.dispatchEvent(new Event('resize'))
      })
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [page])

  const isPublic = page === 'home' || page === 'dfta' || page === 'learn'

  return (
    <>
      <Loader
        progress={loaded ? 100 : progress}
        visible={!loaded}
        variant={page === 'dfta' ? 'dfta' : 'home'}
      />
      {isPublic && (
        <header className="fixed top-0 left-0 right-0 z-[1000] pointer-events-none">
          <div className="pointer-events-auto">
            <GigBanner />
          </div>
          <Nav />
        </header>
      )}
      {isPublic && <Atmosphere />}
      {isPublic && <PointerSquare />}
      <main key={page} className={page === 'admin' ? 'min-h-screen' : ''}>
        <PageBoundary>
          {page === 'home' && <HomePage isMobile={isMobile} />}
          {page === 'dfta' && (
            <Suspense fallback={null}>
              <DftaPage
                isMobile={isMobile}
                onLoadProgress={onDftaProgress}
                onReady={onDftaReady}
              />
            </Suspense>
          )}
          {page === 'learn' && (
            <Suspense fallback={null}>
              <LearnPage />
            </Suspense>
          )}
          {page === 'admin' && (
            <Suspense fallback={null}>
              <AdminPage />
            </Suspense>
          )}
        </PageBoundary>
      </main>
    </>
  )
}

export default function App() {
  return (
    <ContentProvider>
      <LearnProvider>
        <AppContent />
      </LearnProvider>
    </ContentProvider>
  )
}
