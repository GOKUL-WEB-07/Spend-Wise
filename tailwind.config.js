/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: 'var(--app-background)',
          dark: 'var(--app-background-dark)',
        },
        surface: {
          DEFAULT: 'var(--app-surface)',
          dark: 'var(--app-surface-dark)',
          darker: 'var(--app-background-dark)',
        },
        text: {
          primary: 'var(--app-text-primary)',
          secondary: 'var(--app-text-secondary)',
          muted: 'var(--app-text-muted)',
          dark: 'var(--app-text-primary)',
          'dark-secondary': 'var(--app-text-secondary)',
        },
        border: {
          DEFAULT: 'var(--app-border)',
          dark: 'var(--app-border)',
        },
        primary: {
          DEFAULT: '#16A34A',
          hover: '#15803D',
          light: '#DCFCE7',
          dark: '#14532D',
        },
        income: {
          DEFAULT: '#16A34A',
          light: '#DCFCE7',
          text: '#15803D',
        },
        expense: {
          DEFAULT: '#EF4444',
          light: '#FEE2E2',
          text: '#B91C1C',
        },
        savings: {
          DEFAULT: '#0D9488',
          light: '#CCFBF1',
          text: '#0F766E',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          text: '#B45309',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        'elevated': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.04)',
      },
    },
  },
  plugins: [],
}
