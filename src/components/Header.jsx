import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import './Header.css';

// Пункты навигации — массив, который рендерится через .map()
const NAV_ITEMS = [
  { to: '/', label: 'Главная' },
  { to: '/teams', label: 'Команды' },
  { to: '/training', label: 'Тренировки' },
  { to: '/achievements', label: 'Достижения' },
  { to: '/roadmap', label: 'Как начать' },
];

export default function Header() {
  // Открыто ли мобильное меню (бургер)
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Закрываем меню по клавише Escape; функция очистки снимает обработчик
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') setIsMenuOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo" onClick={closeMenu} aria-label="ICPC — Инженерный колледж, на главную">
          <Logo />
          <span className="logo__text">
            <span className="logo__title">ICPC</span>
            <span className="logo__sub">Инженерный колледж</span>
          </span>
        </Link>

        <button
          type="button"
          className={`burger ${isMenuOpen ? 'burger--open' : ''}`}
          aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={isMenuOpen}
          aria-controls="main-nav"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav id="main-nav" className={`nav ${isMenuOpen ? 'nav--open' : ''}`} aria-label="Основная навигация">
          <ul className="nav__list">
            {NAV_ITEMS.map((item, index) => (
              <li key={item.to}>
                {/* NavLink сам добавляет класс active для текущей страницы */}
                <NavLink to={item.to} end={item.to === '/'} className="nav__link" onClick={closeMenu}>
                  <span className="nav__index">{String(index + 1).padStart(2, '0')}</span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <Link to="/join" className="btn btn--primary btn--sm nav__cta" onClick={closeMenu}>
            Вступить →
          </Link>
        </nav>
      </div>
    </header>
  );
}
