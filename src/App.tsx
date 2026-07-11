import { useState, useEffect } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { useLenis, refreshScroll } from './hooks/useLenis'
import { getPageFromPath } from './lib/routing'
import { ContentProvider } from './context/ContentContext'
import Loader from './components/Loader'
import Nav from './components/Nav'
import HomePage from './pages/HomePage'
import DftaPage from './pages/DftaPage'
import AdminPage from './pages/AdminPage'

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
  const [loaded, setLoaded] = useState(false)
  const [page, setPage] = useState(() => getPageFromPath(window.location.pathname))
  const isMobile = useIsMobile()

  useLenis()

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshScroll()
      setLoaded(true)
    }, 600)
    return () => clearTimeout(timer)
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

  const isPublic = page === 'home' || page === 'dfta'

  return (
    <>
      <Loader progress={loaded ? 100 : 60} visible={!loaded} />
      {isPublic && <Nav />}
      <main
        key={page}
        className={page === 'admin' ? 'min-h-screen' : ''}
      >
        {page === 'home' && <HomePage isMobile={isMobile} />}
        {page === 'dfta' && <DftaPage isMobile={isMobile} />}
        {page === 'admin' && <AdminPage />}
      </main>
    </>
  )
}

export default function App() {
  return (
    <ContentProvider>
      <AppContent />
    </ContentProvider>
  )
}
