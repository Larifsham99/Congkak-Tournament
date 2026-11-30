/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Laluan asas: '/' untuk pembangunan; GitHub Pages menetapkan VITE_BASE=/Congkak-Tournament/
const base = process.env.VITE_BASE ?? '/';

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // kemas kini hanya selepas pengesahan pemain (data selamat)
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'CONGKAK LEGEND',
        short_name: 'Congkak Legend',
        description: 'Permainan congkak tradisional premium — oleh MAWAR IKHLAS DIGITAL',
        lang: 'ms',
        start_url: base,
        scope: base,
        id: base,
        display: 'standalone',
        orientation: 'any',
        background_color: '#1E1530',
        theme_color: '#7A4A2A',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,ogg,webp}'] },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});
