/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f4f6fa',
          100: '#e8ecf4',
          200: '#c5d1e4',
          300: '#a3b7d4',
          400: '#5f82b4',
          500: '#1b4d94',
          600: '#184585',
          700: '#143a6f',
          800: '#102e59',
          900: '#0d2649',
          950: '#08172c',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
