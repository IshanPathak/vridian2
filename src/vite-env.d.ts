/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SANITY_PROJECT_ID?: string
  readonly VITE_SANITY_DATASET?: string
  readonly VITE_ADMIN_EMAIL?: string
  readonly VITE_ADMIN_PASSWORD?: string
  /** Comma-separated extra emails that share VITE_ADMIN_PASSWORD */
  readonly VITE_ADMIN_EMAILS?: string
  /** @deprecated Prefer VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD */
  readonly VITE_ADMIN_PIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
