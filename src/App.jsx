import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Home from './pages/Home.jsx';
import Teams from './pages/Teams.jsx';
import Training from './pages/Training.jsx';
import Achievements from './pages/Achievements.jsx';
import AchievementDetail from './pages/AchievementDetail.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Join from './pages/Join.jsx';
import NotFound from './pages/NotFound.jsx';

// 3D-фон на Three.js — тяжёлая библиотека, поэтому грузим её «лениво»:
// сначала появляется текст страницы, а космос дорисовывается следом
const SpaceBackground = lazy(() => import('./components/SpaceBackground.jsx'));

// У игры своя 3D-сцена — её код загружается отдельным файлом только на /race
const Race = lazy(() => import('./pages/Race.jsx'));

// Корневой компонент: 3D-фон, каркас (шапка + контент + подвал) и таблица маршрутов
export default function App() {
  return (
    <>
      <Suspense fallback={null}>
        <SpaceBackground />
      </Suspense>

      <div className="app">
        <ScrollToTop />
        <Header />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/training" element={<Training />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/achievements/:id" element={<AchievementDetail />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/join" element={<Join />} />
            <Route
              path="/race"
              element={
                <Suspense fallback={<p className="container page-loading mono">Загрузка космической гонки…</p>}>
                  <Race />
                </Suspense>
              }
            />
            {/* Любой неизвестный адрес → страница 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </>
  );
}
