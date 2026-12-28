import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  server: {
    // Honor a PORT env var when present (e.g. the preview harness) so the
    // dev server binds the expected port; falls back to Vite's default.
    port: process.env.PORT ? Number(process.env.PORT) : undefined,
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy vendor libraries into their own chunks so they cache
        // independently and never bloat the shared/page bundles. Keeps the
        // main chunk small and lets the browser load big libs only on the
        // pages that actually use them (DSA, AI Interview, Dashboard).
        manualChunks(rawId) {
          // Rollup marks virtual modules with a \0 prefix; CommonJS wrappers
          // around a library carry that library's path, so route them with it.
          const id = rawId.replace(/^\0/, '')
          // Tiny helpers shared by many libraries (Vite's preload helper,
          // Rollup's commonjs shims, tslib, Babel runtime). Without this rule
          // Rollup puts them inside whichever manual chunk pulls them in first,
          // e.g. tslib landed in vendor-excalidraw, and then every page had
          // to download that whole chunk to get a 2 KB helper.
          if (rawId.startsWith('\0') && !id.includes('node_modules')) return 'vendor-shared'
          if (id.match(/[\\/]node_modules[\\/](tslib|@babel[\\/]runtime)[\\/]/)) return 'vendor-shared'
          if (!id.includes('node_modules')) return
          if (id.match(/excalidraw|mermaid|cytoscape|@braintree|dagre|katex|khroma/)) return 'vendor-excalidraw'
          if (id.match(/monaco-editor|@monaco-editor|monaco-vim/)) return 'vendor-monaco'
          if (id.includes('@mediapipe')) return 'vendor-mediapipe'
          if (id.match(/force-graph|d3-/)) return 'vendor-graph'
          if (id.match(/pdfjs-dist|jspdf|html2canvas/)) return 'vendor-pdf'
          if (id.includes('recharts')) return 'vendor-recharts'
          if (id.includes('framer-motion')) return 'vendor-framer'
          if (id.includes('@sentry')) return 'vendor-sentry'
          if (id.match(/[\\/]react[\\/]|react-dom|react-router|scheduler/)) return 'vendor-react'
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png', 'icons/*.png'],
      workbox: {
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // Don't precache the big, page-specific vendor libraries — they're
        // only needed on the DSA / AI-Interview / Dashboard pages, so
        // precaching them would force every visitor to download megabytes
        // upfront. They load on demand instead (and can be runtime-cached).
        globIgnores: [
          '**/vendor-excalidraw*.js',
          '**/vendor-monaco*.js',
          '**/vendor-mediapipe*.js',
          '**/vendor-pdf*.js',
          '**/vendor-graph*.js',
        ],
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
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
})


