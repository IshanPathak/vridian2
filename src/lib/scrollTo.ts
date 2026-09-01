import type Lenis from 'lenis'

let lenisRef: Lenis | null = null

export function setLenis(lenis: Lenis | null) {
  lenisRef = lenis
}

export function getLenis() {
  return lenisRef
}

const NAV_OFFSET = 72

export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return

  const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET

  if (lenisRef) {
    lenisRef.scrollTo(top, { duration: 1.1 })
  } else {
    window.scrollTo({ top, behavior: 'smooth' })
  }

  history.replaceState(null, '', `#${id}`)
}
