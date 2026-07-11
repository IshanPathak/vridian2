export type SitePage = 'home' | 'dfta' | 'admin'

export function getPageFromPath(pathname: string): SitePage {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin'
  if (pathname === '/dfta' || pathname.startsWith('/dfta/')) return 'dfta'
  return 'home'
}

export function pathForPage(page: SitePage): string {
  if (page === 'dfta') return '/dfta'
  if (page === 'admin') return '/admin'
  return '/'
}

export function navigateTo(page: SitePage) {
  const path = pathForPage(page)
  if (window.location.pathname !== path) {
    window.history.pushState({ page }, '', path)
  }
  window.scrollTo(0, 0)
  requestAnimationFrame(() => {
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
}
