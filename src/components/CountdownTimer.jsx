import { useEffect, useState } from 'react';
import './CountdownTimer.css';

// Разбиваем миллисекунды на дни, часы, минуты и секунды
function getTimeLeft(targetTime) {
  const diff = Math.max(0, targetTime - Date.now());
  return {
    total: diff,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

// Живой таймер обратного отсчёта до даты targetDate
export default function CountdownTimer({ targetDate, title, place, format }) {
  const targetTime = new Date(targetDate).getTime();
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetTime));

  useEffect(() => {
    // Каждую секунду пересчитываем оставшееся время
    const intervalId = setInterval(() => setTimeLeft(getTimeLeft(targetTime)), 1000);
    // Очистка: останавливаем интервал, когда компонент удаляется со страницы
    return () => clearInterval(intervalId);
  }, [targetTime]);

  const units = [
    { label: 'дн', value: timeLeft.days },
    { label: 'ч', value: timeLeft.hours },
    { label: 'мин', value: timeLeft.minutes },
    { label: 'сек', value: timeLeft.seconds },
  ];

  const dateText = new Date(targetDate).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <section className="countdown panel" aria-label="Таймер до ближайшего контеста">
      <div className="countdown__info">
        <span className="status status--accent">Следующий старт</span>
        <h2 className="countdown__title">{title}</h2>
        <p className="countdown__meta mono">
          {dateText}
          {place && ` · ${place}`}
        </p>
        {format && <p className="countdown__format mono">{format}</p>}
      </div>

      {timeLeft.total > 0 ? (
        <div className="countdown__digits" role="timer">
          {units.map((unit, index) => (
            <div key={unit.label} className="countdown__unit">
              <span className="countdown__value">{String(unit.value).padStart(2, '0')}</span>
              <span className="countdown__label">{unit.label}</span>
              {index < units.length - 1 && (
                <span className="countdown__sep" aria-hidden="true">
                  :
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="countdown__done mono">Контест начался — удачи командам!</p>
      )}
    </section>
  );
}
