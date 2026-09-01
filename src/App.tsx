import { useState, useEffect, useCallback, Suspense, lazy } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useLenis, refreshScroll } from './hooks/useLenis'
import { getPageFromPath } from './lib/routing'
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
