import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
const basePath = process.env.BASE_PATH;
const base = basePath ? `${basePath.replace(/\/+$/, '')}/` : '/';
const port = Number(process.env.PORT ?? 5173);

export default defineConfig({
  base,
  root,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(root, 'src') },
    dedupe: ['react', 'react-dom'],
  },
  build: { outDir: 'dist', emptyOutDir: true },
  server: { host: '0.0.0.0', port, allowedHosts: true },
  preview: { host: '0.0.0.0', port },
});
