/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        devvit: {
          orange: '#FF4500', // Reddit orange
          lightOrange: '#FFF0EB',
          white: '#FFFFFF',
          offWhite: '#F8F9FA',
          black: '#1A1A1B', // Reddit dark text
          gray: '#878A8C',
          lightGray: '#E5EBEE',
        },
        mulberry: {
          50:  '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7', // Primary mulberry purple
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
          950: '#3b0764',
        }
      },
      fontFamily: {
        serif: ['"Inter"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 12px rgba(0, 0, 0, 0.05)',
        'glow-orange': '0 8px 24px rgba(255, 69, 0, 0.2)',
        'glow-purple': '0 8px 24px rgba(168, 85, 247, 0.2)',
        'card': '0 2px 8px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
