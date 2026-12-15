import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Шрифты с кириллицей подключаются локально из npm-пакетов (без внешних CDN)
import '@fontsource-variable/unbounded';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
// Глобальные стили подключаем до компонентов, чтобы стили компонентов могли их переопределять
import './index.css';
import './styles/animations.css';
import App from './App.jsx';
import './styles/responsive.css';

// Точка входа: монтируем React-приложение в <div id="root">
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
