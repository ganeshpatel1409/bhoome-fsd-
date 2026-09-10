/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bhoome: {
          navy: '#0f172a',
          slate: '#334155',
          green: '#15803d',
          amber: '#b45309',
          red: '#b91c1c',
          light: '#f8fafc',
          white: '#ffffff'
        }
      }
    },
  },
  plugins: [],
}
