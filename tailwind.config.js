/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: '#173B36',
        moss: '#53756A',
        cream: '#F9F4E8',
        blush: '#F1DDD4',
        cranberry: '#A4474B',
        gold: '#E5B65A',
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui'],
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft-card': '0 24px 60px rgba(23, 59, 54, 0.12)',
      },
    },
  },
  plugins: [],
};
