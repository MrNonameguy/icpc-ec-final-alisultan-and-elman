import { useEffect, useState } from 'react';
import { contest, problems, scoreboardTeams } from '../data/scoreboard.js';
import { computeStandings, findFirstSolves, formatClock } from '../utils/icpcScoring.js';
import './Scoreboard.css';

const ROW_HEIGHT = 52; // px — высота строки, нужна для анимации перестановки
const VERDICTS = {
  AC: { text: 'Accepted', className: 'status--ac' },
  WA: { text: 'Wrong Answer', className: 'status--wa' },
  TLE: { text: 'Time Limit', className: 'status--tle' },
  RE: { text: 'Runtime Error', className: 'status--wa' },
  MLE: { text: 'Memory Limit', className: 'status--tle' },
};

// Что показать в ячейке: «+», «+2», «−3», «?1» или пусто
function cellLabel(cell) {
  if (cell.solved) return cell.wrong > 0 ? `+${cell.wrong}` : '+';
  if (cell.pending > 0) return `?${cell.wrong + cell.pending}`;
  if (cell.wrong > 0) return `−${cell.wrong}`;
  return '';
}

function cellClass(cell, isFirst) {
  if (cell.solved) return isFirst ? 'sb-cell--first' : 'sb-cell--ac';
  if (cell.pending > 0) return 'sb-cell--pending';
  if (cell.wrong > 0) return 'sb-cell--wa';
  return 'sb-cell--empty';
}

// Живой монитор контеста в формате ICPC
export default function Scoreboard() {
  const [time, setTime] = useState(contest.duration); // текущая минута контеста
  const [isPlaying, setIsPlaying] = useState(false); // идёт ли «повтор» контеста
  const [useFreeze, setUseFreeze] = useState(false); // заморозка последнего часа
  const [selected, setSelected] = useState(null); // { teamId, problemId } выбранной ячейки

  // Повтор контеста: каждые 60 мс прибавляем 2 минуты контестного времени
  useEffect(() => {
    if (!isPlaying) return;
    const intervalId = setInterval(() => setTime((t) => Math.min(contest.duration, t + 2)), 60);
    return () => clearInterval(intervalId);
  }, [isPlaying]);

  // Дошли до конца — останавливаем повтор
  useEffect(() => {
    if (time >= contest.duration) setIsPlaying(false);
  }, [time]);

  function togglePlay() {
    if (!isPlaying && time >= contest.duration) setTime(0); // начать сначала
    setIsPlaying(!isPlaying);
  }

  const rows = computeStandings(scoreboardTeams, problems, {
    time,
    freezeAt: contest.freezeAt,
    useFreeze,
    penaltyPerWrong: contest.penaltyPerWrong,
  });
  const firstSolves = findFirstSolves(rows, problems);
  const isFrozen = useFreeze && time >= contest.freezeAt;

  const selectedRow = selected && rows.find((row) => row.id === selected.teamId);
  const selectedCell = selectedRow && selectedRow.cells[selected.problemId];

  return (
    <div className="scoreboard panel">
      {/* ---------- Панель управления ---------- */}
      <div className="sb-controls">
        <div className="sb-controls__clock">
          <span className={`status ${isFrozen ? 'status--info' : isPlaying ? 'status--accent' : 'status--ac'}`}>
            {isFrozen ? 'Frozen' : isPlaying ? 'Live' : time >= contest.duration ? 'Final' : 'Paused'}
          </span>
          <span className="sb-controls__time mono">
            {formatClock(time)} <span className="muted">/ {formatClock(contest.duration)}</span>
          </span>
        </div>

        <input
          className="sb-controls__range"
          type="range"
          min="0"
          max={contest.duration}
          value={time}
          onChange={(event) => {
            setIsPlaying(false);
            setTime(Number(event.target.value));
          }}
          aria-label="Минута контеста"
          style={{ '--fill': `${(time / contest.duration) * 100}%` }}
        />

        <div className="sb-controls__buttons">
          <button type="button" className="btn btn--ghost btn--sm" onClick={togglePlay}>
            {isPlaying ? '❚❚ Пауза' : '▶ Повтор'}
          </button>
          <label className="sb-toggle">
            <input type="checkbox" checked={useFreeze} onChange={(event) => setUseFreeze(event.target.checked)} />
            <span>Заморозка</span>
          </label>
        </div>
      </div>

      {/* ---------- Таблица ---------- */}
      <div className="sb-scroll">
        <div className="sb-table" role="table" aria-label={contest.title} style={{ '--cols': problems.length }}>
          <div className="sb-row sb-row--head" role="row">
            <span role="columnheader">#</span>
            <span role="columnheader" className="sb-team">
              Команда
            </span>
            {problems.map((problem) => (
              <span key={problem.id} role="columnheader" className="sb-problem" title={problem.title}>
                <i style={{ background: problem.color }} aria-hidden="true" />
                {problem.id}
              </span>
            ))}
            <span role="columnheader">=</span>
            <span role="columnheader">Штраф</span>
          </div>

          {/* Строки абсолютно позиционированы: при смене места строка плавно «переезжает» */}
          <div className="sb-body" style={{ height: rows.length * ROW_HEIGHT }} role="rowgroup">
            {rows.map((row, index) => (
              <div
                key={row.id}
                role="row"
                className="sb-row"
                style={{ transform: `translateY(${index * ROW_HEIGHT}px)` }}
              >
                <span className={`sb-rank mono ${row.rank <= 3 ? 'sb-rank--top' : ''}`} role="cell">
                  {row.rank}
                </span>
                <span className="sb-team" role="cell">
                  {row.name}
                </span>
                {problems.map((problem) => {
                  const cell = row.cells[problem.id];
                  const label = cellLabel(cell);
                  const isSelected = selected?.teamId === row.id && selected?.problemId === problem.id;
                  return (
                    <span key={problem.id} role="cell">
                      <button
                        type="button"
                        className={`sb-cell ${cellClass(cell, firstSolves[problem.id] === row.id)} ${isSelected ? 'sb-cell--selected' : ''}`}
                        onClick={() => setSelected(isSelected ? null : { teamId: row.id, problemId: problem.id })}
                        disabled={cell.submissions.length === 0}
                        aria-label={`${row.name}, задача ${problem.id}: ${label || 'нет посылок'}`}
                      >
                        <span className="sb-cell__mark">{label}</span>
                        {cell.solved && <span className="sb-cell__time">{cell.acTime}</span>}
                      </button>
                    </span>
                  );
                })}
                <span className="sb-solved mono" role="cell">
                  {row.solved}
                </span>
                <span className="sb-penalty mono" role="cell">
                  {row.penalty}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ---------- Подробности по выбранной ячейке ---------- */}
      {selectedCell ? (
        <div className="sb-details">
          <div className="sb-details__head">
            <p className="mono">
              {selectedRow.name} · задача <span className="accent">{selected.problemId}</span> ·{' '}
              {problems.find((p) => p.id === selected.problemId).title}
            </p>
            <button type="button" className="sb-details__close" onClick={() => setSelected(null)} aria-label="Закрыть">
              ×
            </button>
          </div>
          <ol className="sb-details__list">
            {selectedCell.submissions.map(([minute, verdict, test], i) => {
              const hidden = useFreeze && minute >= contest.freezeAt;
              const info = VERDICTS[verdict];
              return (
                <li key={i} className="sb-details__item">
                  <span className="mono muted">{formatClock(minute)}</span>
                  {hidden ? (
                    <span className="status status--info">Pending</span>
                  ) : (
                    <span className={`status ${info.className}`}>
                      {info.text}
                      {test ? ` · тест ${test}` : ''}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {selectedCell.solved && (
            <p className="sb-details__penalty mono">
              штраф = {selectedCell.acTime} + {selectedCell.wrong} × {contest.penaltyPerWrong} ={' '}
              <span className="accent">{selectedCell.acTime + selectedCell.wrong * contest.penaltyPerWrong}</span> мин
            </p>
          )}
        </div>
      ) : (
        <p className="sb-hint mono">
          ↳ Нажми на ячейку, чтобы увидеть посылки и вердикты. Тёмно-зелёная ячейка — первое решение задачи.
        </p>
      )}

      <ul className="sb-legend mono">
        <li><i className="sb-cell--ac" /> решена</li>
        <li><i className="sb-cell--first" /> первой</li>
        <li><i className="sb-cell--wa" /> попытки</li>
        <li><i className="sb-cell--pending" /> заморожено</li>
      </ul>
    </div>
  );
}
