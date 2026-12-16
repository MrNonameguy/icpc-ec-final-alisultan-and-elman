import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import {
  armSoundFromPreference,
  getMusicVolume,
  getSfxVolume,
  installClickSounds,
  isSoundEnabled,
  isSoundSupported,
  setMusicVolume,
  setSfxVolume,
  subscribeSound,
  toggleSound,
} from '../utils/soundEngine.js';
import './Header.css';

// Ползунки громкости в панели настроек звука
const VOLUME_SLIDERS = [
  { id: 'music', label: 'Музыка (эмбиент)', get: getMusicVolume, set: setMusicVolume },
  { id: 'sfx', label: 'Эффекты (SFX)', get: getSfxVolume, set: setSfxVolume },
];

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
  const musicVolume = useSyncExternalStore(subscribeSound, getMusicVolume, getMusicVolume);
  const sfxVolume = useSyncExternalStore(subscribeSound, getSfxVolume, getSfxVolume);
  const volumes = { music: musicVolume, sfx: sfxVolume };

  // Панель громкости: открывается шестерёнкой, закрывается кликом мимо или Escape
  const [isVolumeOpen, setIsVolumeOpen] = useState(false);
  const soundRef = useRef(null);
  useEffect(() => {
    if (!isVolumeOpen) return undefined;
    const handlePointer = (event) => {
      if (!soundRef.current?.contains(event.target)) setIsVolumeOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setIsVolumeOpen(false);
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isVolumeOpen]);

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
          <div className="sound-controls" ref={soundRef}>
            <button
              type="button"
              className={`sound-toggle mono ${soundOn ? 'sound-toggle--on' : ''}`}
              aria-pressed={soundOn}
              title="Звук"
              onClick={toggleSound}
            >
              <span className="sound-toggle__bars" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="sound-toggle__word">Звук: </span>
              {soundOn ? 'ВКЛ' : 'ВЫКЛ'}
            </button>

            <button
              type="button"
              className={`sound-gear ${isVolumeOpen ? 'sound-gear--open' : ''}`}
              aria-label="Настройки громкости"
              aria-expanded={isVolumeOpen}
              aria-controls="volume-panel"
              onClick={() => setIsVolumeOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z"
                  transform="translate(-1 0)"
                />
              </svg>
            </button>

            {isVolumeOpen && (
              <div id="volume-panel" className="volume-panel" role="group" aria-label="Громкость">
                <p className="volume-panel__title mono">Громкость</p>
                {VOLUME_SLIDERS.map((slider) => {
                  const percent = Math.round(volumes[slider.id] * 100);
                  return (
                    <label key={slider.id} className="volume-panel__row">
                      <span className="volume-panel__label">
                        {slider.label}
                        <span className="volume-panel__value mono">{percent}%</span>
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={percent}
                        style={{ '--fill': `${percent}%` }}
                        onChange={(event) => slider.set(Number(event.target.value) / 100)}
                      />
                    </label>
                  );
                })}
                {!soundOn && <p className="volume-panel__hint">Звук выключен — включите кнопкой «Звук».</p>}
              </div>
            )}
          </div>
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
