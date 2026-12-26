import type { Config } from 'tailwindcss'

// The colours are the sheets a page is made of, taken in turn; none belongs to one series (app/globals.css).
// Every family is the one text face: headlines take the headline face through the .display class and components/Bill.tsx.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0C1512',
        mint: '#7EF0C0',
        cream: '#F4EFE4',
        coral: '#FF6A4D',
        butter: '#FFD84D',
        lilac: '#B7A6FF',
      },
      fontFamily: {
        sans: ['var(--font-slab)', 'var(--font-slab-ext)', 'Rockwell', 'Georgia', 'serif'],
        mono: ['var(--font-slab)', 'var(--font-slab-ext)', 'Rockwell', 'Georgia', 'serif'],
        serif: ['var(--font-slab)', 'var(--font-slab-ext)', 'Rockwell', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

export default config
