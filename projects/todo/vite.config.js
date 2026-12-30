import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 相對路徑，方便放到 GitHub Pages 等子目錄
  base: './',
  plugins: [react()],
});
