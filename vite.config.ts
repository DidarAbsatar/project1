import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // recharts alone is ~400 kB; one bundle is fine for an internal admin tool
    chunkSizeWarningLimit: 800,
  },
})
