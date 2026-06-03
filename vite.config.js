import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8080',
      '/students': 'http://localhost:8080',
      '/companies': 'http://localhost:8080',
      '/drives': 'http://localhost:8080',
      '/applications': 'http://localhost:8080',
      '/interviews': 'http://localhost:8080',
      '/analytics': 'http://localhost:8080',
      '/sync': 'http://localhost:8080',
      '/health': 'http://localhost:8080'
    }
  }
})
