/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50: '#eef3f9', 100: '#d5e1ef', 600: '#1f4e79', 700: '#173d60', 800: '#102c47', 900: '#0b1f33' },
        accent: { 500: '#e8892b', 600: '#cf7518' }
      }
    }
  },
  plugins: []
}
