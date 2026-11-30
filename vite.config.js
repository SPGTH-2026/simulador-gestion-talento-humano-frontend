import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import metaEnlace from './vite.metaEnlace.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), metaEnlace()],
  // Pruebas (Vitest) en un DOM simulado. Ver npm test.
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
})
