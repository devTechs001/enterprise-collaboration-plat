import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.png', 'robots.txt'],
      manifest: {
        name: 'CollabHub - Enterprise Collaboration',
        short_name: 'CollabHub',
        description: 'Modern real-time collaboration platform',
        theme_color: '#6366f1',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: '/logo-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/logo-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
      strategies: 'injectManifest',
    }),
  ],
  server: {
    port: 3006,
    proxy: {
      '/api': {
        target: 'http://localhost:5006',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5006',
        ws: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          ui: ['framer-motion', '@tanstack/react-query'],
          state: ['@reduxjs/toolkit', 'react-redux', 'zustand'],
          realtime: ['socket.io-client', 'simple-peer'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['socket.io-client', 'simple-peer', 'framer-motion', 'lucide-react'],
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
