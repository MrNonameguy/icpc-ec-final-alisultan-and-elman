import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import './Footer.css';

const FOOTER_LINKS = [
  { to: '/teams', label: 'Команды' },
  { to: '/training', label: 'Расписание' },
  { to: '/achievements', label: 'Достижения' },
  { to: '/roadmap', label: 'Как начать' },
  { to: '/join', label: 'Вступить в клуб' },
];

// Реальные внешние ресурсы
const EXTERNAL_LINKS = [
  { href: 'https://icpc.global/', label: 'icpc.global' },
  { href: 'https://olymp.krsu.kg/regionals/regionals', label: 'Kyrgyzstan Regional (КРСУ)' },
  { href: 'https://codeforces.com/', label: 'Codeforces' },
  { href: 'https://cses.fi/problemset/', label: 'CSES Problem Set' },
];

// Чужие ассеты можно использовать только с указанием автора и лицензии
const ASSET_CREDITS = [
  { href: 'https://github.com/ashima/webgl-noise', label: 'GLSL Simplex noise для туманности — Ashima Arts, Stefan Gustavson, MIT' },
  { href: 'https://www.solarsystemscope.com/textures/', label: 'Текстуры планет — Solar System Scope, CC BY 4.0 (по данным NASA)' },
  { href: 'https://threejs.org/', label: '3D-движок Three.js, MIT — модели ракеты и графа собраны из его примитивов' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__about">
          <div className="footer__brand">
            <Logo size={40} />
            <p className="footer__title">ICPC — Инженерный колледж</p>
          </div>
          <p className="muted">
            Клуб спортивного программирования. Готовим команды к отбору на ICPC NERC Kyrgyzstan Regional Contest в
            Бишкеке.
          </p>
          {/* TODO: заменить на реальные данные (контакты клуба) */}
          <p className="footer__contact mono">email@example.com · Аудитория: TODO</p>
        </div>

        <nav aria-label="Разделы сайта">
          <p className="footer__heading">/ разделы</p>
          <ul className="footer__list">
            {FOOTER_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="footer__heading">/ ресурсы</p>
          <ul className="footer__list">
            {EXTERNAL_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container footer__credits">
        <p className="footer__heading">/ Шейдеры и текстуры</p>
        <ul className="footer__credits-list">
          {ASSET_CREDITS.map((credit) => (
            <li key={credit.href}>
              <a href={credit.href} target="_blank" rel="noreferrer">
                {credit.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="container footer__bottom mono">
        <span>© {year} ICPC — Инженерный колледж</span>
        <span>
          verdict: <span className="accent">ACCEPTED</span>
        </span>
      </div>
    </footer>
  );
}
