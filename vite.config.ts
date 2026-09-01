import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Default `public/` — DFTA media lives at public/assets/dfta/ (served as /assets/dfta/…)
  publicDir: 'public',
  server: {
    fs: {
      allow: ['.'],
    },
  },
})
