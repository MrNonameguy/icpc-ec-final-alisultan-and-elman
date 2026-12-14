import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import CodeTabs from '../components/CodeTabs.jsx';
import { achievements } from '../data/achievements.js';
import { solutions } from '../data/solutions.js';
import './AchievementDetail.css';

const STATUS = {
  solved: { text: 'Accepted', className: 'status--ac' },
  upsolved: { text: 'Upsolved', className: 'status--tle' },
  unsolved: { text: 'Не решена', className: 'status--wa' },
};

// Динамическая страница: id контеста берётся из адреса /achievements/:id
export default function AchievementDetail() {
  const { id } = useParams();
  const index = achievements.findIndex((item) => item.id === id);
  const achievement = achievements[index];
  const [selectedLetter, setSelectedLetter] = useState(achievement?.problems[0].letter);

  if (!achievement) {
    return (
      <section className="container detail-missing">
        <p className="status status--wa">404 · contest not found</p>
        <h1>Контест не найден</h1>
        <p className="muted">Разбора с идентификатором «{id}» нет.</p>
        <Link to="/achievements" className="btn btn--primary">
          ← Ко всем достижениям
        </Link>
      </section>
    );
  }

  const { contest, stage, location, date, team, place, participants, solved, total, penalty, summary, problems, lessons } =
    achievement;
  const problem = problems.find((p) => p.letter === selectedLetter) ?? problems[0];
  const prev = achievements[index + 1]; // более ранний контест
  const next = achievements[index - 1]; // более поздний контест

  const facts = [
    { label: 'команда', value: team },
    { label: 'место', value: `#${place} / ${participants}` },
    { label: 'решено', value: `${solved} / ${total}` },
    { label: 'штраф', value: `${penalty} мин` },
  ];

  return (
    <>
      <PageHeader eyebrow={`${stage} · ${location} · ${date}`} title={contest} subtitle={summary}>
        <Link to="/achievements" className="detail-back mono">
          ← все достижения
        </Link>
      </PageHeader>

      <section className="container">
        <dl className="detail-facts">
          {facts.map((fact) => (
            <div key={fact.label} className="detail-facts__item">
              <dt className="mono">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container section">
        <div className="workspace">
          {/* Список задач слева — как в тестирующей системе */}
          <nav className="workspace__problems" aria-label="Задачи контеста">
            {problems.map((p) => (
              <button
                key={p.letter}
                type="button"
                className={`problem-tab ${p.letter === problem.letter ? 'problem-tab--active' : ''}`}
                onClick={() => setSelectedLetter(p.letter)}
                aria-pressed={p.letter === problem.letter}
              >
                <span className="problem-tab__letter mono">{p.letter}</span>
                <span className="problem-tab__title">{p.title}</span>
                <span className={`problem-tab__dot problem-tab__dot--${p.status}`} aria-hidden="true" />
              </button>
            ))}
          </nav>

          {/* Выбранная задача: идея и код решения */}
          <article className="workspace__problem" key={problem.letter}>
            <header className="workspace__head">
              <h2 className="workspace__title">
                <span className="accent mono">{problem.letter}.</span> {problem.title}
              </h2>
              <span className="chip">{problem.topic}</span>
              <span className={`status ${STATUS[problem.status].className}`}>{STATUS[problem.status].text}</span>
            </header>
            <p className="workspace__idea">
              <span className="mono accent">идея › </span>
              {problem.idea}
            </p>
            <CodeTabs solution={solutions[problem.solution]} />
          </article>
        </div>
      </section>

      <section className="container">
        <div className="detail-bottom">
          <div>
            <p className="kicker">Выводы команды</p>
            <ul className="lessons">
              {lessons.map((lesson) => (
                <li key={lesson}>{lesson}</li>
              ))}
            </ul>
          </div>
          <nav className="detail-nav" aria-label="Другие контесты">
            {prev && (
              <Link to={`/achievements/${prev.id}`} className="detail-nav__link">
                <span className="mono muted">← раньше</span>
                {prev.contest}
              </Link>
            )}
            {next && (
              <Link to={`/achievements/${next.id}`} className="detail-nav__link detail-nav__link--next">
                <span className="mono muted">позже →</span>
                {next.contest}
              </Link>
            )}
          </nav>
        </div>
      </section>
    </>
  );
}
