import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Конфигурация Vite: подключаем плагин React (JSX + быстрый Fast Refresh)
export default defineConfig({
  plugins: [react()],
  build: {
    // Three.js (3D-фон и игра) — крупная библиотека. Она вынесена в отдельный
    // «ленивый» файл, поэтому поднимаем порог предупреждения о размере файла
    chunkSizeWarningLimit: 800,
  },
});
