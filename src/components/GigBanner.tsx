import { useEffect, useMemo, useState } from 'react'
import { useContent } from '../context/ContentContext'
import { parseGigDate, formatGigDate } from '../lib/gigDates'
import { getPageFromPath, type SitePage } from '../lib/routing'

/**
 * Sticky full-width strip announcing upcoming shows / custom banner text.
 * Lives in the fixed top chrome on every public page.
 */
export default function GigBanner() {
  const { content } = useContent()
  const [page, setPage] = useState<SitePage>(() => getPageFromPath(window.location.pathname))

  useEffect(() => {
    const sync = () => setPage(getPageFromPath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const banner = content.banner ?? { enabled: true, showGigs: true }

  const upcoming = useMemo(() => {
    if (!banner.showGigs && banner.customText) return []

    const primary = (page === 'dfta' ? content.dftaGigs : content.vridianGigs)
      .filter((g) => !g.past)
      .sort((a, b) => (parseGigDate(a.date)?.getTime() ?? 0) - (parseGigDate(b.date)?.getTime() ?? 0))

    if (primary.length > 0) return primary

    const fallback = (page === 'dfta' ? content.vridianGigs : content.dftaGigs)
      .filter((g) => !g.past)
      .sort((a, b) => (parseGigDate(a.date)?.getTime() ?? 0) - (parseGigDate(b.date)?.getTime() ?? 0))

    return fallback
  }, [content.vridianGigs, content.dftaGigs, page, banner.showGigs, banner.customText])

  if (banner.enabled === false) return null

  const customText = banner.customText?.trim()
  const showGigs = banner.showGigs !== false

  const items: { key: string; text: string }[] = []
  if (customText) {
    items.push({ key: 'custom', text: customText })
  }
  if (showGigs) {
    for (const g of upcoming) {
      items.push({
        key: g.date + g.venue + g.artists,
        text: `${formatGigDate(g.date)} · ${g.artists} · ${g.venue}`,
      })
    }
  }

  if (items.length === 0) return null

  const loop = [...items, ...items]

  const accent =
    page === 'dfta'
      ? {
          bar: 'border-[color:var(--dfta-accent)]/30 bg-[color:var(--dfta-bg)]',
          pill: 'bg-[color:var(--dfta-accent)] text-[color:var(--dfta-bg)]',
          text: 'text-[color:var(--dfta-accent)]',
          diamond: 'text-[color:var(--dfta-accent)]/50',
        }
      : {
          bar: 'border-acid/25 bg-deep',
          pill: 'bg-acid text-void',
          text: 'text-acid/90',
          diamond: 'text-green-muted',
        }

  return (
    <div className={`relative w-full overflow-hidden border-b ${accent.bar}`}>
      <div className="flex items-stretch">
        <span
          className={`shrink-0 z-10 flex items-center font-mono text-[9px] sm:text-[10px]
                      tracking-[0.22em] uppercase px-3 sm:px-5 ${accent.pill}`}
        >
          {customText && !showGigs ? 'News' : 'Next'}
        </span>

        <div className="relative flex-1 overflow-hidden py-2">
          <div className="vr-marquee flex w-max items-center gap-10 whitespace-nowrap">
            {loop.map((it, i) => (
              <span
                key={`${it.key}-${i}`}
                className={`font-mono text-[10px] sm:text-[11px] tracking-[0.16em] uppercase ${accent.text}`}
              >
                {it.text}
                <span className={`mx-10 ${accent.diamond}`}>◆</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
