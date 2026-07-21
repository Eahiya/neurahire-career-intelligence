import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      workbox: {
        // Some vendor chunks (diagram/katex libs) exceed the default 2 MB
        // precache cap. Raise it so the service worker generates and the
        // production build/deploy doesn't fail.
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
      manifest: {
        name: 'NeuraHire: Career Intelligence',
        short_name: 'NeuraHire',
        description: 'AI-Powered Career Intelligence Platform',
        theme_color: '#08090a',
        background_color: '#08090a',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/10542/10542385.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})


