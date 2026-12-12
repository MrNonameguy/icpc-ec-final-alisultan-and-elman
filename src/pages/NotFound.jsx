import { Link, useLocation } from 'react-router-dom';
import './NotFound.css';

// Страница 404: камера улетает в глубокий космос, а здесь — журнал связи
export default function NotFound() {
  const { pathname } = useLocation();

  const log = [
    { label: 'запрос', value: pathname },
    { label: 'код', value: '404' },
    { label: 'связь', value: 'СИГНАЛ ПОТЕРЯН', className: 'not-found__lost' },
    { label: 'вердикт', value: 'Wrong Answer on test 404', className: 'not-found__wa' },
  ];

  return (
    <section className="container not-found">
      <p className="not-found__code">404</p>
      <h1 className="not-found__title">Сигнал потерян в глубоком космосе</h1>
      <p className="not-found__text muted">
        Такой страницы нет на нашей карте полётов. Проверьте адрес или вернитесь на орбиту Земли.
      </p>
      <dl className="not-found__log panel mono">
        {log.map((row) => (
          <div key={row.label} className="not-found__row">
            <dt>{row.label}</dt>
            <dd className={row.className}>{row.value}</dd>
          </div>
        ))}
      </dl>
      <Link to="/" className="btn btn--primary">
        ← Вернуться на Землю
      </Link>
    </section>
  );
}
