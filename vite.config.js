import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages menyajikan situs di /PangkalanTeknik/
  base: '/PangkalanTeknik/',
  server: {
    host: true,
  },
})
