import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' sayesinde çıktı, GitHub Pages / Netlify / herhangi bir alt dizinde çalışır.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
})
