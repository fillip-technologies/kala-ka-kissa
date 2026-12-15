import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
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
      '/api': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
      '/admin-assets': 'http://localhost:3000',
      '/vendor': 'http://localhost:3000',
    },
  },
})
