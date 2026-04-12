/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        spotify: {
          950: '#121212', // Black background
          900: '#181818', // Panel background
          800: '#282828', // Elevated/hover panel
          700: '#3E3E3E', // Divider/border
          gold: '#1DB954', // Main Spotify Green (mapping 'gold' class to green)
          cream: '#FFFFFF', // High emphasis text
          gray: '#B3B3B3', // Medium emphasis text
          burgundy: '#e91429', // Used for wrong answers
          blue: '#1e3264', // Spotify blue accent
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
        serif: ['"Inter"', 'sans-serif'], // Replaced serif with Inter globally
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 12px rgba(0, 0, 0, 0.5)',
        'glow': '0 8px 24px rgba(29, 185, 84, 0.3)',
        'glow-purple': '0 8px 24px rgba(168, 85, 247, 0.3)',
      }
    },
  },
  plugins: [],
}
