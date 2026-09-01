import type { Gig, SiteContent } from '../types/content'
import { parseGigDate } from './gigDates'

/** End of local calendar day for a gig date; null if the date string is invalid. */
function gigEndOfDay(date: string): Date | null {
  const d = parseGigDate(date)
  if (!d) return null
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)
}

/** Recompute `past` from DD.MM.YY so banners/lists stay current without a manual tick. */
export function archiveGigFromDate(gig: Gig): Gig {
  const end = gigEndOfDay(gig.date)
  if (!end) return gig
  return { ...gig, past: end.getTime() < Date.now() }
}

export function applyAutoArchive(content: SiteContent): SiteContent {
  return {
    ...content,
    vridianGigs: content.vridianGigs.map(archiveGigFromDate),
    dftaGigs: content.dftaGigs.map(archiveGigFromDate),
  }
}

/** Read-only label for admin / UI — derived from date, not the stored checkbox. */
export function gigStatusLabel(gig: Gig): 'Upcoming' | 'Archive' {
  return archiveGigFromDate(gig).past ? 'Archive' : 'Upcoming'
}
