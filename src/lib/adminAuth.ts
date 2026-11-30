/**
 * /admin session gate for the Vite SPA.
 *
 * IMPORTANT: `VITE_*` values are baked into the client bundle. Checking email/
 * password here only hides the editor UI from casual visitors — it is NOT
 * real application security. Anyone can read the built JS and bypass this.
 *
 * For production editorial access, use Sanity Studio login (see SANITY_SETUP.md
 * and ADMIN.md). Prefer that path over relying on this gate.
 *
 * The credentials come from the environment only (`.env` locally, the host's
 * environment settings in production). There is no fallback in the source, so
 * the repo holds no login. With nothing set, the gate stays shut.
 */

const SESSION_KEY = 'vridian-admin'

export const ADMIN_EMAIL =
  (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() ?? ''

export const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) ?? ''

/** False until both values are set. The login form says so instead of failing silently. */
export const ADMIN_CONFIGURED = Boolean(ADMIN_EMAIL && ADMIN_PASSWORD)

/** Optional comma-separated extra emails that share ADMIN_PASSWORD (e.g. Malika). */
function adminEmailAllowlist(): string[] {
  const primary = ADMIN_EMAIL.toLowerCase()
  const extras = (import.meta.env.VITE_ADMIN_EMAILS as string | undefined)?.split(',') ?? []
  const set = new Set<string>(primary ? [primary] : [])
  for (const raw of extras) {
    const e = raw.trim().toLowerCase()
    if (e) set.add(e)
  }
  return [...set]
}

/** @deprecated Prefer email/password. Kept so older envs with only a PIN still work. */
export const ADMIN_PIN = (import.meta.env.VITE_ADMIN_PIN as string | undefined) ?? ''

export function checkAdminCredentials(email: string, password: string): boolean {
  const e = email.trim().toLowerCase()
  const p = password
  if (!ADMIN_CONFIGURED || p !== ADMIN_PASSWORD) return false
  return adminEmailAllowlist().includes(e)
}

/** Legacy PIN check — remove once all operators use email login. */
export function checkAdminPin(pin: string): boolean {
  return ADMIN_PIN !== '' && pin === ADMIN_PIN
}

export function isAdminSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function setAdminSession(active: boolean) {
  try {
    if (active) sessionStorage.setItem(SESSION_KEY, '1')
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* private mode / blocked storage */
  }
}
