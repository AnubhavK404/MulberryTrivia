/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mulberry: {
          950: '#0a0c14', // Nearly black navy
          900: '#121624', // Deep navy
          800: '#1c223a', // Dark blue-grey panel
          700: '#2a3254', // Lighter panel
          gold: '#c5a358', // Muted gold
          cream: '#f5f1e8', // Pale cream
          burgundy: '#5a2a2a', // Muted deep red
          blue: '#4a6a8a', // Dusty blue
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 15px rgba(197, 163, 88, 0.2)',
      }
    },
  },
  plugins: [],
}
