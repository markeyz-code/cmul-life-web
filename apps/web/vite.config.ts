import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'CMUL Life',
        short_name: 'CMUL Life',
        description: 'An unofficial educational campus and LUTH wayfinding life-sim.',
        theme_color: '#0B3D2E',
        background_color: '#F7F1E3',
        display: 'standalone',
        orientation: 'portrait-primary',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ],
        shortcuts: [
          { name: 'Campus map', url: '/play', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
          { name: 'Where do I go?', url: '/guide', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/runtime-config.js'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /\/api\/content\/(map|scenarios|announcements|events|quiz-courses|clerking-cases|osce-stations|stats)/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'content-cache', expiration: { maxEntries: 40, maxAgeSeconds: 86400 } }
          },
          {
            urlPattern: /\/api\/game\/profile/,
            handler: 'NetworkFirst',
            options: { cacheName: 'profile-cache', expiration: { maxEntries: 5, maxAgeSeconds: 300 } }
          }
        ]
      },
      devOptions: { enabled: false }
    })
  ],
  server: {
    port: 5173,
    host: '0.0.0.0',
    proxy: {
      '/api': { target: 'http://localhost:4310', changeOrigin: true },
      '/socket.io': { target: 'http://localhost:4310', ws: true, changeOrigin: true },
    },
  },
  preview: {
    port: 4173,
    host: '0.0.0.0',
    proxy: {
      '/api': { target: 'http://localhost:4310', changeOrigin: true },
      '/socket.io': { target: 'http://localhost:4310', ws: true, changeOrigin: true },
    },
  },
  build: { target: 'es2020', sourcemap: false, chunkSizeWarningLimit: 900 }
});
