import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// CAPACITOR: base must be '/' for local asset loading inside the APK.
// The Android WebView resolves assets relative to the app root,
// so any sub-path would break offline loading.
const isCapacitor = process.env.CAPACITOR_BUILD === 'true';

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    // PWA is kept for the web version; Capacitor packages the dist directly.
    // Service worker registration is suppressed inside the APK via
    // the CAPACITOR_BUILD env flag so there are no double-registration issues.
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      // Disable SW injection when building for Capacitor — the APK
      // already bundles all assets locally and does not need a SW.
      disable: isCapacitor,
      includeAssets: ['favicon-48.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'MicroID Lab Guide',
        short_name: 'MicroID',
        description: 'USAFA Bio 431 — Unknown Bacterial Identification Tool',
        start_url: '/',
        display: 'standalone',
        background_color: '#0f172a',
        theme_color: '#003087',
        orientation: 'portrait',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,png,jpg,jpeg,webmanifest}'],
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
  build: {
    // Increase chunk warning limit for the data-heavy organism/test bundles.
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        // Split vendor libs from app code for better caching.
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router', 'zustand'],
          icons: ['lucide-react'],
          pdf: ['jspdf'],
        },
      },
    },
  },
});
