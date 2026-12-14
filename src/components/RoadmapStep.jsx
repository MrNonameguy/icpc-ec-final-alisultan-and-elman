import './RoadmapStep.css';

// Один шаг плана обучения. isDone и onToggle приходят от родителя
export default function RoadmapStep({ step, index, isDone, onToggle }) {
  return (
    <li className={`roadmap-step ${isDone ? 'roadmap-step--done' : ''}`}>
      <div className="roadmap-step__rail" aria-hidden="true">
        <span className="roadmap-step__node mono">{isDone ? '✓' : String(index + 1).padStart(2, '0')}</span>
      </div>

      <div className="roadmap-step__body">
        <div className="roadmap-step__head">
          <h3 className="roadmap-step__title">{step.title}</h3>
          <span className="chip">{step.duration}</span>
          <label className="roadmap-step__check">
            <input type="checkbox" checked={isDone} onChange={() => onToggle(step.id)} />
            <span className="mono">{isDone ? 'пройдено' : 'отметить'}</span>
          </label>
        </div>

        <p className="roadmap-step__text">{step.description}</p>

        <div className="roadmap-step__topics">
          {step.topics.map((topic) => (
            <span key={topic} className="chip">
              {topic}
            </span>
          ))}
        </div>

        <ul className="roadmap-step__links">
          {step.resources.map((resource) => (
            <li key={resource.url}>
              <a href={resource.url} target="_blank" rel="noreferrer">
                <span className="mono">↗</span> {resource.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
