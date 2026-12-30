import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const proxy = { '/api': 'http://localhost:8081' };

export default defineConfig({
  plugins: [react()],
  server: { port: 5174, proxy },
  preview: { proxy },
});
