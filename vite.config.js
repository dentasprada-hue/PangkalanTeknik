import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Aktifkan baris ini jika di-deploy ke GitHub Pages:
  // base: '/PangkalanTeknik/',
  server: {
    host: true,
  },
})
