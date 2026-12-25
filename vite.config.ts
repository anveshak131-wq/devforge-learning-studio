import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['sql.js']
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@monaco-editor') || id.includes('monaco-editor')) return 'vendor-monaco';
            if (id.includes('sucrase')) return 'vendor-sucrase';
            if (id.includes('jszip')) return 'vendor-jszip';
            if (id.includes('lucide-react')) return 'vendor-icons';
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
          }
          if (id.includes('src/data/courses/publicTracks')) return 'data-tracks';
          if (id.includes('src/data/projects/publicProjects')) return 'data-projects';
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  }
});
