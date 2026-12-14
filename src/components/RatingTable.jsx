import { useEffect, useState } from 'react';
import { CF_HANDLES, fallbackRating, getRank } from '../data/rating.js';
import './RatingTable.css';

const API_URL = `https://codeforces.com/api/user.info?handles=${CF_HANDLES.join(';')}`;

// Колонки, по которым можно сортировать
const COLUMNS = [
  { key: 'name', label: 'Участник', firstDirection: 'asc' }, // текст: сначала А → Я
  { key: 'handle', label: 'Ник', firstDirection: 'asc' },
  { key: 'rating', label: 'Рейтинг', firstDirection: 'desc' }, // числа: сначала самые высокие
  { key: 'maxRating', label: 'Максимум', firstDirection: 'desc' },
];

// Приводим офлайн-данные к тому же виду, что и данные из API
const fallbackRows = fallbackRating.map((row) => ({ ...row, isLive: false }));

export default function RatingTable() {
  const [rows, setRows] = useState(fallbackRows);
  const [source, setSource] = useState('loading'); // 'loading' | 'live' | 'fallback'
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: 'rating', direction: 'desc' });

  // Загружаем рейтинг из Codeforces API один раз при появлении таблицы
  useEffect(() => {
    // Флаг: компонент ещё на странице? (после ухода не меняем состояние)
    let isActive = true;
    const controller = new AbortController();
    // Если API отвечает дольше 8 секунд — отменяем запрос
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    fetch(API_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (data.status !== 'OK') throw new Error(data.comment);
        const liveRows = data.result.map((user) => ({
          handle: user.handle,
          name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.handle,
          rating: user.rating ?? 0,
          maxRating: user.maxRating ?? 0,
          isLive: true,
        }));
        if (!isActive) return;
        setRows(liveRows);
        setSource('live');
      })
      .catch(() => {
        // Ошибка сети, таймаут или ответ API с ошибкой → используем фолбэк
        if (isActive) setSource('fallback');
      })
      .finally(() => clearTimeout(timeoutId));

    // Очистка: отменяем запрос, если пользователь ушёл со страницы
    return () => {
      isActive = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  function handleSort(key) {
    const column = COLUMNS.find((item) => item.key === key);
    setSort((prev) => ({
      key,
      // Повторный клик по той же колонке меняет направление
      direction: prev.key === key ? (prev.direction === 'asc' ? 'desc' : 'asc') : column.firstDirection,
    }));
  }

  // 1) фильтруем по поиску, 2) сортируем копию массива
  const normalizedQuery = query.trim().toLowerCase();
  const visibleRows = rows
    .filter(
      (row) =>
        row.name.toLowerCase().includes(normalizedQuery) || row.handle.toLowerCase().includes(normalizedQuery),
    )
    .sort((a, b) => {
      const valueA = a[sort.key];
      const valueB = b[sort.key];
      const result =
        typeof valueA === 'number' ? valueA - valueB : String(valueA).localeCompare(String(valueB), 'ru');
      return sort.direction === 'asc' ? result : -result;
    });

  const sourceText = {
    loading: 'Загрузка из Codeforces API…',
    live: 'Live: данные Codeforces API',
    fallback: 'Офлайн-данные: Codeforces API недоступен',
  }[source];

  return (
    <div className="rating panel">
      <div className="rating__head">
        <span className={`status ${source === 'live' ? 'status--ac' : source === 'fallback' ? 'status--tle' : 'status--info'}`}>
          {sourceText}
        </span>
        <label className="rating__search">
          <span className="visually-hidden">Поиск по имени или нику</span>
          <input
            type="search"
            placeholder="Поиск по имени или нику…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      <div className="rating__scroll">
        <table className="rating__table">
          <thead>
            <tr>
              <th scope="col">#</th>
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sort.key === column.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                  }
                >
                  <button type="button" className="rating__sort" onClick={() => handleSort(column.key)}>
                    {column.label}
                    <span aria-hidden="true">
                      {sort.key === column.key ? (sort.direction === 'asc' ? ' ▲' : ' ▼') : ' ⇅'}
                    </span>
                  </button>
                </th>
              ))}
              <th scope="col">Звание</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, index) => {
              const rank = getRank(row.rating);
              return (
                <tr key={row.handle}>
                  <td className="mono muted">{index + 1}</td>
                  <td>{row.name}</td>
                  <td className="mono">
                    {row.isLive ? (
                      <a
                        href={`https://codeforces.com/profile/${row.handle}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: rank.color }}
                      >
                        {row.handle}
                      </a>
                    ) : (
                      <span style={{ color: rank.color }}>{row.handle}</span>
                    )}
                  </td>
                  <td className="mono rating__num" style={{ color: rank.color }}>
                    {row.rating}
                  </td>
                  <td className="mono rating__num">{row.maxRating}</td>
                  <td className="rating__rank">{rank.title}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {visibleRows.length === 0 && <p className="rating__empty muted">Никого не найдено по запросу «{query}».</p>}
      </div>

      <p className="rating__note muted">
        Нажми на заголовок колонки, чтобы отсортировать таблицу. Ники участников клуба задаются в файле{' '}
        <code>src/data/rating.js</code>.
      </p>
    </div>
  );
}
