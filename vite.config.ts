import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static media lives in public/ and is served from the site root
// (public/assets/dfta/… → /assets/dfta/…).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks: a content or style change no longer
        // invalidates the cached copy of React and the motion libraries.
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['gsap', 'lenis', 'framer-motion'],
        },
      },
    },
  },
})
