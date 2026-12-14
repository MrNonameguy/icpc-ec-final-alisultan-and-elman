import { Link } from 'react-router-dom';
import './AchievementCard.css';

// Строка «журнала результатов»: ведёт на страницу подробного разбора
export default function AchievementCard({ achievement }) {
  const { id, year, date, contest, stage, location, team, place, participants, solved, total } = achievement;
  const isPodium = place <= 3;

  return (
    <Link to={`/achievements/${id}`} className="result-row">
      <span className="result-row__year mono">{year}</span>
      <span className="result-row__main">
        <span className="result-row__contest">{contest}</span>
        <span className="result-row__meta mono">
          {stage} · {location} · {date}
        </span>
      </span>
      <span className="result-row__team">{team}</span>
      <span className={`result-row__place ${isPodium ? 'result-row__place--podium' : ''}`}>
        <span className="mono">#{place}</span>
        <span className="result-row__of mono">/ {participants}</span>
      </span>
      <span className="result-row__solved">
        <span className="result-row__bar" aria-hidden="true">
          <span style={{ width: `${(solved / total) * 100}%` }} />
        </span>
        <span className="mono">
          {solved}/{total}
        </span>
      </span>
      <span className="result-row__arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}
