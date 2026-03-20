import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Backend API URL (default: http://localhost:8000)
const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:8000';

export default defineConfig(({ mode }) => {
  // Load env vars for the current mode
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
        'shared': path.resolve(__dirname, '../shared'),
      },
    },
    server: {
      port: 3000,
      strictPort: true,
      open: true,
      proxy: {
        // Proxy all API requests to FastAPI backend
        '/api': {
          target: env.VITE_BACKEND_URL || backendUrl,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, '/api'),
        },
        '/health': {
          target: env.VITE_BACKEND_URL || backendUrl,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
    },
    define: {
      'process.env': {},
    },
  };
});
