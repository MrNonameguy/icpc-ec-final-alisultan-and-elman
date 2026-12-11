import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Конфигурация Vite: подключаем плагин React (JSX + быстрый Fast Refresh)
export default defineConfig({
  plugins: [react()],
});
