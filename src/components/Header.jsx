import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import {
  armSoundFromPreference,
  installClickSounds,
  isSoundEnabled,
  isSoundSupported,
  subscribeSound,
  toggleSound,
} from '../utils/soundEngine.js';
import './Header.css';

// Пункты навигации — массив, который рендерится через .map()
const NAV_ITEMS = [
  { to: '/', label: 'Главная' },
  { to: '/teams', label: 'Команды' },
  { to: '/training', label: 'Тренировки' },
  { to: '/achievements', label: 'Достижения' },
  { to: '/roadmap', label: 'Как начать' },
  { to: '/race', label: 'Гонка ракет' },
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

  // Звук: состояние живёт в soundEngine, компонент только подписывается на него
  const soundOn = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false);

  // Клик-звуки для всех кнопок и ссылок + «пробуждение» звука, если он был включён раньше
  useEffect(() => {
    const removeClicks = installClickSounds();
    const disarm = armSoundFromPreference();
    return () => {
      removeClicks();
      disarm();
    };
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

        {isSoundSupported() && (
          <button
            type="button"
            className={`sound-toggle mono ${soundOn ? 'sound-toggle--on' : ''}`}
            aria-pressed={soundOn}
            onClick={toggleSound}
          >
            <span className="sound-toggle__bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Звук: {soundOn ? 'ВКЛ' : 'ВЫКЛ'}
          </button>
        )}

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
