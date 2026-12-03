import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativo: o build abre de qualquer subpasta (ex.: /poc/).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
  },
})
