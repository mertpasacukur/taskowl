/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        owl: {
          dark: '#0f1419',
          darker: '#0a0e13',
          card: '#1a1f2e',
          border: '#2d3748',
        }
      }
    },
  },
  plugins: [],
}
