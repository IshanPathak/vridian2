import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { SiteContent } from '../types/content'
import { DEFAULT_CONTENT } from '../lib/defaultContent'
import { loadSiteContent } from '../lib/contentStore'

interface ContentContextValue {
  content: SiteContent
  setContent: (content: SiteContent) => void
  reload: () => Promise<void>
  loading: boolean
}

const ContentContext = createContext<ContentContextValue | null>(null)

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT)
  const [loading, setLoading] = useState(true)

  const reload = async () => {
    setLoading(true)
    const data = await loadSiteContent()
    setContent(data)
    setLoading(false)
  }

  useEffect(() => {
    reload()
    const onUpdate = () => reload()
    window.addEventListener('vridian-content-updated', onUpdate)
    return () => window.removeEventListener('vridian-content-updated', onUpdate)
  }, [])

  return (
    <ContentContext.Provider value={{ content, setContent, reload, loading }}>
      {children}
    </ContentContext.Provider>
  )
}

export function useContent() {
  const ctx = useContext(ContentContext)
  if (!ctx) throw new Error('useContent must be used within ContentProvider')
  return ctx
}
