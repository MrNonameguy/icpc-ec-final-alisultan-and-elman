import { useLocation } from 'react-router-dom';
import './PageHeader.css';

// Заголовок страницы: «путь» как в терминале, подпись, название, описание.
// children — дополнительный контент под описанием (кнопки, прогресс и т.д.)
export default function PageHeader({ eyebrow, title, subtitle, children }) {
  const { pathname } = useLocation();

  return (
    <header className="page-header">
      <div className="container">
        <p className="page-header__path mono">
          ~/icpc<span className="accent">{pathname === '/' ? '' : pathname}</span>
          <span className="page-header__caret" aria-hidden="true" />
        </p>
        {eyebrow && <span className="kicker">{eyebrow}</span>}
        <h1 className="page-header__title rise">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}
