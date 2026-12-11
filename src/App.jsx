import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import ScrollToTop from './components/ScrollToTop.jsx';
import Home from './pages/Home.jsx';
import Teams from './pages/Teams.jsx';
import Training from './pages/Training.jsx';
import Achievements from './pages/Achievements.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Join from './pages/Join.jsx';
import NotFound from './pages/NotFound.jsx';

// Корневой компонент: каркас (шапка + контент + подвал) и таблица маршрутов
export default function App() {
  return (
    <div className="app">
      <ScrollToTop />
      <Header />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/training" element={<Training />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/join" element={<Join />} />
          {/* Любой неизвестный адрес → страница 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
