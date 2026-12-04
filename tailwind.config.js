/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        surface:    'var(--color-surface)',
        surface2:   'var(--color-surface2)',
        border:     'var(--color-border)',
        text:       'var(--color-text)',
        textMuted:  'var(--color-text-muted)',
        textSub:    'var(--color-text-sub)',
        primary:    '#fe2c55',
        secondary:  '#25f4ee',
        accent:     '#14b8a6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'neon':        '0 0 15px rgba(254, 44, 85, 0.28)',
        'neon-strong': '0 0 25px rgba(37, 244, 238, 0.35)',
        'card':        '0 1px 3px rgba(0,0,0,0.08), 0 4px 16px rgba(0,0,0,0.06)',
        'card-hover':  '0 4px 20px rgba(0,0,0,0.12)',
      }
    },
  },
  plugins: [],
}
