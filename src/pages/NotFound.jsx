import { Link, useLocation } from 'react-router-dom';
import './NotFound.css';

// Страница 404 — оформлена как протокол тестирующей системы
export default function NotFound() {
  const { pathname } = useLocation();

  const log = [
    { label: 'request', value: pathname },
    { label: 'test', value: '#404' },
    { label: 'verdict', value: 'WRONG ANSWER', className: 'not-found__wa' },
    { label: 'expected', value: 'существующая страница' },
  ];

  return (
    <section className="container not-found">
      <p className="not-found__code">404</p>
      <dl className="not-found__log panel mono">
        {log.map((row) => (
          <div key={row.label} className="not-found__row">
            <dt>{row.label}</dt>
            <dd className={row.className}>{row.value}</dd>
          </div>
        ))}
      </dl>
      <h1 className="not-found__title">Wrong Answer on test 404</h1>
      <Link to="/" className="btn btn--primary">
        ← На главную
      </Link>
    </section>
  );
}
