import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/doitvan/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'favicon.png', 'icon.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,webp}'],
      },
      manifest: {
        name: 'DOITVAN',
        short_name: 'DOITVAN',
        description: 'Pencatat keuangan pribadi',
        lang: 'id',
        start_url: '/doitvan/',
        scope: '/doitvan/',
        display: 'standalone',
        background_color: '#F6F5F1',
        theme_color: '#0F5C4A',
        icons: [
          {
            src: 'pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
