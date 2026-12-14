import { useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import FilterButtons from '../components/FilterButtons.jsx';
import AchievementCard from '../components/AchievementCard.jsx';
import ResultsChart from '../components/ResultsChart.jsx';
import { achievements } from '../data/achievements.js';
import './Achievements.css';

// Уникальные годы (Set убирает повторы), от новых к старым
const years = [...new Set(achievements.map((item) => item.year))].sort((a, b) => b - a);
// Для графика — в хронологическом порядке
const chronological = [...achievements].reverse();

export default function Achievements() {
  const [selectedYear, setSelectedYear] = useState('all');

  const yearOptions = [
    { value: 'all', label: 'Все' },
    ...years.map((year) => ({ value: String(year), label: String(year) })),
  ];

  const filtered =
    selectedYear === 'all' ? achievements : achievements.filter((item) => String(item.year) === selectedYear);

  // Итоги по выбранному году
  const metrics = [
    { label: 'контестов', value: filtered.length },
    { label: 'решено задач', value: filtered.reduce((sum, item) => sum + item.solved, 0) },
    { label: 'лучшее место', value: filtered.length ? `#${Math.min(...filtered.map((item) => item.place))}` : '—' },
    {
      label: 'этапов ICPC NERC',
      value: filtered.filter((item) => item.contest.startsWith('ICPC')).length,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Результаты"
        title="Достижения"
        subtitle="Выступления команд клуба на отборочных и региональных этапах ICPC NERC Kyrgyzstan и на внутренних контестах. Каждая строка открывает разбор задач с кодом."
      />

      <section className="container">
        <div className="achievements-top">
          <FilterButtons label="Фильтр по году" options={yearOptions} value={selectedYear} onChange={setSelectedYear} />
        </div>

        <dl className="metrics">
          {metrics.map((metric) => (
            <div key={metric.label} className="metrics__item">
              <dt className="mono">{metric.label}</dt>
              <dd>{metric.value}</dd>
            </div>
          ))}
        </dl>

        <div className="panel achievements-chart">
          <ResultsChart items={chronological} activeYear={selectedYear} />
        </div>
      </section>

      <section className="container section">
        <SectionHeading index="01" title="Журнал выступлений" />
        <div className="results-log">
          <div className="results-log__head mono" aria-hidden="true">
            <span>год</span>
            <span>контест</span>
            <span>команда</span>
            <span>место</span>
            <span>решено</span>
          </div>
          {filtered.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))}
        </div>
      </section>
    </>
  );
}
