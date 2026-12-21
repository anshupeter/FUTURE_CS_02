import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
export default defineConfig({
  plugins: [tailwind()],
  server: {
    host: '127.0.0.1',
    strictPort: true,
    cors: false,
    headers: {
      'Content-Security-Policy':
        "default-src 'self'; connect-src 'self' ws://127.0.0.1:5173 ws://localhost:5173; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    },
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
})
