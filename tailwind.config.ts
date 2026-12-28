import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#000000',
        deep: '#040604',
        swamp: '#0d1f0d',
        moss: '#1a3a1a',
        'green-dark': '#274a27',
        'green-mid': '#2d5a27',
        'green-muted': '#7fa87f',
        acid: '#7fff00',
        'acid-dim': '#4db300',
        amber: '#c8a84b',
        'dfta-bg': '#0f0a05',
        'dfta-warm': '#3d1a00',
        'dfta-orange': '#e05a1a',
        'dfta-ink': '#07090a',
      },
      fontFamily: {
        display: ['Bricolage Grotesque Variable', 'Archivo', 'sans-serif'],
        body: ['Archivo', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      fontSize: {
        hero: 'clamp(100px, 18vw, 260px)',
        section: 'clamp(40px, 6vw, 90px)',
      },
    },
  },
  plugins: [],
} satisfies Config
