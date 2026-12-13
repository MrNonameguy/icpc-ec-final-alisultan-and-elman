import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import InfoTooltip from '../components/InfoTooltip.jsx';
import FilterButtons from '../components/FilterButtons.jsx';
import Timetable from '../components/Timetable.jsx';
import { days, lessonFormat, levels, schedule } from '../data/schedule.js';
import './Training.css';

// Словарь уровней { beginner: {...}, ... } для быстрого поиска по id
const levelsById = Object.fromEntries(levels.map((level) => [level.id, level]));

export default function Training() {
  const [selectedLevel, setSelectedLevel] = useState('all'); // фильтр по уровню
  const [selectedId, setSelectedId] = useState(schedule[0].id); // выбранное занятие

  const filterOptions = [
    { value: 'all', label: 'Все' },
    ...levels.map((level) => ({ value: level.id, label: level.label, color: level.color })),
  ];

  const matches = (session) => selectedLevel === 'all' || session.level === selectedLevel;
  const visibleCount = schedule.filter(matches).length;
  const selected = schedule.find((session) => session.id === selectedId);
  const totalHours = schedule
    .filter(matches)
    .reduce((sum, s) => {
      const [sh, sm] = s.start.split(':').map(Number);
      const [eh, em] = s.end.split(':').map(Number);
      return sum + (eh * 60 + em - sh * 60 - sm) / 60;
    }, 0);

  return (
    <>
      <PageHeader
        eyebrow="Расписание"
        title="Тренировки"
        subtitle="Неделя клуба в виде сетки. Выбери уровень — подходящие занятия останутся яркими. Нажми на занятие, чтобы увидеть аудиторию и тренера."
      />

      <section className="container">
        <div className="training-toolbar">
          <FilterButtons
            label="Фильтр по уровню"
            options={filterOptions}
            value={selectedLevel}
            onChange={setSelectedLevel}
          />
          <p className="training-toolbar__stat mono">
            занятий: <span className="accent">{visibleCount}</span> · часов в неделю:{' '}
            <span className="accent">{totalHours.toFixed(1)}</span>
          </p>
        </div>

        <Timetable
          days={days}
          sessions={schedule}
          levelsById={levelsById}
          highlight={matches}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        {selected && (
          <div className="session-details panel" key={selected.id}>
            <span className="status" style={{ '--status-color': levelsById[selected.level].color }}>
              {levelsById[selected.level].label}
            </span>
            <h3 className="session-details__title">{selected.topic}</h3>
            <dl className="session-details__meta mono">
              <div>
                <dt>день</dt>
                <dd>{selected.day}</dd>
              </div>
              <div>
                <dt>время</dt>
                <dd>
                  {selected.start}–{selected.end}
                </dd>
              </div>
              <div>
                <dt>место</dt>
                <dd>{selected.room}</dd>
              </div>
              <div>
                <dt>тренер</dt>
                <dd>{selected.coach}</dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      <section className="container section">
        <SectionHeading
          index="01"
          title="Как проходит занятие"
          info={
            <InfoTooltip title="Контест-формат и Upsolving">
              <p>
                <b>Контест-формат</b> — практика проходит как маленькая олимпиада: набор задач, таймер, автоматическая
                проверка и монитор результатов. Так привыкаешь думать под давлением времени и не теряешься на настоящем
                ICPC.
              </p>
              <p>
                <b>Upsolving</b> (дорешивание) — после тренировки обязательно дорешать задачи, которые не успел или не
                смог, разобрав их идеи.
              </p>
              <p>
                Именно на дорешивании и происходит рост: на контесте применяешь то, что уже умеешь, а на upsolving
                учишься тому, чего ещё не умел.
              </p>
            </InfoTooltip>
          }
        />
        <ol className="lesson-flow">
          {lessonFormat.map((item) => (
            <li key={item.time} className="lesson-flow__item">
              <span className="lesson-flow__time mono">T+{item.time}</span>
              <span>{item.text}</span>
            </li>
          ))}
        </ol>
        <p className="notice">
          Приносите ноутбук с компилятором C++ (g++) или Python 3. Нужен аккаунт на Codeforces — через него проводятся
          тренировочные контесты, в том числе по архивам ICPC NERC Kyrgyzstan.
        </p>
      </section>
    </>
  );
}
