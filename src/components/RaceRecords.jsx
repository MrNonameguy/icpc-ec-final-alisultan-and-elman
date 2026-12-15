// Таблица рекордов (лучшие заезды хранятся в localStorage)
const LANGUAGE_NAMES = { cpp: 'C++', python: 'Python' };

export default function RaceRecords({ records, onClear }) {
  if (records.length === 0) {
    return <p className="muted race-records__empty">Рекордов пока нет — проведи первый заезд!</p>;
  }

  return (
    <>
      <div className="race-records__scroll">
        <table className="race-records">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">WPM</th>
              <th scope="col">Точность</th>
              <th scope="col">Язык</th>
              <th scope="col">Место</th>
              <th scope="col">Дата</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record, index) => (
              <tr key={record.id}>
                <td className="mono muted">{index + 1}</td>
                <td className="mono race-records__wpm">{record.wpm}</td>
                <td className="mono">{record.accuracy}%</td>
                <td>{LANGUAGE_NAMES[record.language]}</td>
                <td>{record.place}</td>
                <td className="muted">{new Date(record.date).toLocaleDateString('ru-RU')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn btn--ghost btn--sm race-records__clear" onClick={onClear}>
        Очистить рекорды
      </button>
    </>
  );
}
