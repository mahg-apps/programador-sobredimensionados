import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' permite desplegar en GitHub Pages (en cualquier subruta del repositorio)
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 }
})
