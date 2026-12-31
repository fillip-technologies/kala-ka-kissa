import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // API_PROXY_TARGET in .env points the dev proxy at another backend (e.g. the live one).
  const target = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET || 'http://localhost:3000'
  const proxy = { target, changeOrigin: true, secure: true }
  return {
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Both apps load dynamically from main.jsx. Prepare their shared libraries at
  // startup, so switching between website and admin does not leave missing chunks.
  optimizeDeps: {
    include: ['react', 'react-dom/client', 'react-router-dom', '@gsap/react', 'gsap', 'gsap/ScrollTrigger'],
  },
  // Forward API and server-hosted files to the backend during development.
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': proxy,
      '/ws': { ...proxy, ws: true },
      '/uploads': proxy,
      '/admin-assets': proxy,
      '/vendor': proxy,
    },
  },
}
})
