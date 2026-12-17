import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        board: '#0079bf',
        column: '#ebecf0',
        card: '#ffffff',
      },
      boxShadow: {
        card: '0 1px 2px rgba(9, 30, 66, 0.25)',
        'card-hover': '0 4px 12px rgba(9, 30, 66, 0.25)',
      },
    },
  },
  plugins: [],
} satisfies Config
