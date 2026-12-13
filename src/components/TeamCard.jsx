import RadarChart from './RadarChart.jsx';
import { SKILL_AXES } from '../data/teams.js';
import './TeamCard.css';

// Карточка-«ростер» команды: состав с ролями, тренер и диаграмма навыков
export default function TeamCard({ team, index }) {
  const { name, code, level, color, members, coach, skills } = team;
  const strongest = SKILL_AXES[skills.indexOf(Math.max(...skills))];

  return (
    // CSS-переменная --team задаёт акцентный цвет конкретной команды
    <article className="team-card panel" style={{ '--team': color }}>
      <header className="team-card__head">
        <span className="team-card__code mono">{code}</span>
        <div>
          <p className="team-card__index mono">TEAM_{String(index + 1).padStart(2, '0')}</p>
          <h3 className="team-card__name">{name}</h3>
        </div>
        <span className="chip team-card__level">{level}</span>
      </header>

      <div className="team-card__body">
        <ol className="team-card__roster">
          {members.map((member, i) => (
            <li key={member.id} className="roster-row">
              <span className="roster-row__slot mono">P{i + 1}</span>
              <span className="roster-row__name">{member.name}</span>
              <span className="roster-row__role">{member.role}</span>
            </li>
          ))}
        </ol>

        <figure className="team-card__chart">
          <RadarChart axes={SKILL_AXES} values={skills} color={color} />
          <figcaption className="mono">
            сильная сторона: <span style={{ color }}>{strongest}</span>
          </figcaption>
        </figure>
      </div>

      <footer className="team-card__coach mono">
        <span className="muted">coach ›</span> {coach}
      </footer>
    </article>
  );
}
