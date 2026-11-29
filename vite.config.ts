/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    svelte(),
    VitePWA({
      registerType: 'prompt', // kemas kini hanya selepas pengesahan pemain (data selamat)
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'CONGKAK LEGEND',
        short_name: 'Congkak Legend',
        description: 'Permainan congkak tradisional premium — oleh MAWAR IKHLAS DIGITAL',
        lang: 'ms',
        start_url: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#1E1530',
        theme_color: '#7A4A2A',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,ogg,webp}'] },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'] },
});
