import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages menyajikan situs di /PangkalanTeknik/, Vercel di root (/).
// Bisa ditimpa manual lewat VITE_BASE_PATH jika diperlukan.
const base = process.env.VITE_BASE_PATH || (process.env.VERCEL ? '/' : '/PangkalanTeknik/')

export default defineConfig({
  plugins: [react()],
  base,
  server: {
    host: true,
  },
})
