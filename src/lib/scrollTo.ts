import type Lenis from 'lenis'

let lenisRef: Lenis | null = null

export function setLenis(lenis: Lenis | null) {
  lenisRef = lenis
}

export function getLenis() {
  return lenisRef
}

/** Fallback when the fixed header is not in the page. */
const NAV_OFFSET = 72

/** Bottom edge of the fixed header (gig banner + nav). It is taller on phones. */
function headerOffset() {
  const header = document.querySelector('header')
  const bottom = header?.getBoundingClientRect().bottom ?? 0
  return bottom > 0 ? Math.ceil(bottom) : NAV_OFFSET
}

/** Smooth scroll to a page position, through Lenis when it is running. */
export function scrollToY(top: number) {
  if (lenisRef) {
    lenisRef.scrollTo(top, { duration: 1.1 })
  } else {
    window.scrollTo({ top, behavior: 'smooth' })
  }
}

/** Returns false when no element has that id. */
export function scrollToSection(id: string): boolean {
  const el = document.getElementById(id)
  if (!el) return false

  scrollToY(el.getBoundingClientRect().top + window.scrollY - headerOffset())
  history.replaceState(null, '', `#${id}`)
  return true
}
