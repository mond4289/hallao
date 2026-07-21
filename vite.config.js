import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: 'HALLAO - ຮຽນພາສາເກົາຫຼີ',
        short_name: 'HALLAO',
        description: 'ແອັບຮຽນພາສາເກົາຫຼີ ສຳລັບຄົນລາວ',
        start_url: '/login',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#FFF8F1',
        theme_color: '#005CBB',
        lang: 'lo',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/maskable-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // cache ໄຟລ໌ static ຂອງແອັບໃຫ້ໃຊ້ offline ໄດ້
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // ຢ່າ cache ການເອີ້ນ Apps Script — ຕ້ອງການຂໍ້ມູນສົດສະເໝີ
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/script\.google\.com\/.*/,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
})