import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true },
  build: {
    // Three.js is loaded on demand by the farm; its core chunk is intentionally >500 kB.
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      // @upstash/redis is server-only (api/); never resolve it into a client chunk.
      external: ['@upstash/redis'],
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/three/examples/')) return 'three-addons';
          if (id.includes('/three/')) return 'three';
          if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
            return 'react-vendor';
          }
          // @upstash/redis is server-only (api/); it must never be a client chunk.
          if (id.includes('/@supabase/')) return 'supabase';
          if (id.includes('/zustand/')) return 'state';
          if (id.includes('/lucide-react/')) return 'icons';
          if (id.includes('/@capacitor/')) return 'capacitor';
        },
      },
    },
  },
});