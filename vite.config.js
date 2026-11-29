import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // During development the API runs separately on port 3000
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
