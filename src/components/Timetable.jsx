import { useEffect, useState } from 'react';
import './Timetable.css';

const DAY_START = 10 * 60; // 10:00 — начало сетки, в минутах
const DAY_END = 20 * 60; // 20:00 — конец сетки
const SLOT = 15; // одна строка сетки = 15 минут
const SHORT_DAYS = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];

// «15:30» → 930 минут от полуночи
function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

// Номер строки CSS-сетки для момента времени (строка 1 — заголовки дней)
function rowFor(minutes) {
  return (minutes - DAY_START) / SLOT + 2;
}

// Сетка расписания «дни × время»: занятие растягивается на нужное число строк.
// highlight(session) решает, подсвечено ли занятие (фильтр по уровню)
export default function Timetable({ days, sessions, levelsById, highlight, selectedId, onSelect }) {
  const hours = [];
  for (let m = DAY_START; m < DAY_END; m += 60) hours.push(m);

  // Текущее время обновляется раз в 30 секунд, чтобы линия «сейчас» двигалась
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timerId);
  }, []);

  // Линия «сейчас», если сегодня день занятий и время попадает в сетку
  const todayIndex = now.getDay() - 1; // getDay(): 0 — воскресенье, 1 — понедельник
  const isClubDay = todayIndex >= 0 && todayIndex < days.length;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const showNow = isClubDay && nowMinutes >= DAY_START && nowMinutes < DAY_END;
  const nowLabel = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const rowCount = (DAY_END - DAY_START) / SLOT;

  return (
    <div className="timetable-scroll">
      <div className="timetable" style={{ '--rows': rowCount, '--days': days.length }}>
        <span className="timetable__corner mono">время</span>
        {days.map((day, i) => (
          <span
            key={day}
            className={`timetable__day mono ${i === todayIndex ? 'timetable__day--today' : ''}`}
            style={{ gridColumn: i + 2 }}
            title={i === todayIndex ? `${day} — сегодня` : day}
          >
            {SHORT_DAYS[i]}
            <span className="timetable__day-full">{day}</span>
            {i === todayIndex && <span className="timetable__today-badge">сегодня</span>}
          </span>
        ))}

        {/* Лёгкая подсветка сегодняшнего столбца */}
        {isClubDay && (
          <span
            className="timetable__today-col"
            style={{ gridColumn: todayIndex + 2, gridRow: `2 / ${rowCount + 2}` }}
            aria-hidden="true"
          />
        )}

        {/* Подписи часов и горизонтальные линии */}
        {hours.map((m) => (
          <span key={m} className="timetable__hour mono" style={{ gridRow: `${rowFor(m)} / span 4` }}>
            {`${m / 60}:00`}
          </span>
        ))}
        {hours.map((m) => (
          <span key={`line-${m}`} className="timetable__line" style={{ gridRow: rowFor(m) }} aria-hidden="true" />
        ))}

        {showNow && (
          <span
            className="timetable__now"
            style={{
              gridColumn: todayIndex + 2,
              gridRow: Math.floor(rowFor(nowMinutes)),
              // Сдвиг внутри 15-минутной строки — линия стоит точно на текущей минуте
              '--offset': ((nowMinutes - DAY_START) % SLOT) / SLOT,
            }}
            role="img"
            aria-label={`Сейчас ${nowLabel}`}
          >
            <span className="timetable__now-label mono">сейчас · {nowLabel}</span>
          </span>
        )}

        {/* Занятия */}
        {sessions.map((session) => {
          const level = levelsById[session.level];
          const isActive = highlight(session);
          return (
            <button
              key={session.id}
              type="button"
              className={`session ${isActive ? '' : 'session--dim'} ${selectedId === session.id ? 'session--selected' : ''}`}
              style={{
                '--level': level.color,
                gridColumn: days.indexOf(session.day) + 2,
                gridRow: `${rowFor(toMinutes(session.start))} / ${rowFor(toMinutes(session.end))}`,
              }}
              onClick={() => onSelect(session.id)}
              aria-pressed={selectedId === session.id}
            >
              <span className="session__time mono">
                {session.start}–{session.end}
              </span>
              <span className="session__topic">{session.topic}</span>
              <span className="session__level mono">{level.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
