import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' : indispensable pour que Electron charge les fichiers construits (file://)
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, strictPort: true },
});
