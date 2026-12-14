import { useState } from 'react';
import FilterButtons from './FilterButtons.jsx';
import { COMPLEXITIES, SPEED, formatN, formatSeconds, getVerdict, maxN } from '../utils/complexity.js';
import './BigOChecker.css';

const PRESETS = [20, 500, 5000, 200000, 1000000, 10000000]; // типичные ограничения в задачах
const VERDICT_VIEW = {
  AC: { text: 'Accepted', className: 'status--ac' },
  RISK: { text: 'На грани', className: 'status--tle' },
  TLE: { text: 'TLE', className: 'status--wa' },
};

// SVG-график: ось X — log10(N), ось Y — log10(число операций)
const CHART = { w: 420, h: 260, left: 34, bottom: 26, top: 10, right: 10, maxY: 16 };

function chartX(logN) {
  return CHART.left + ((logN - 1) / 6) * (CHART.w - CHART.left - CHART.right);
}
function chartY(logOps) {
  const clamped = Math.min(CHART.maxY, Math.max(0, logOps));
  return CHART.top + (1 - clamped / CHART.maxY) * (CHART.h - CHART.top - CHART.bottom);
}

export default function BigOChecker() {
  const [exponent, setExponent] = useState(5.3); // N = 10^exponent
  const [timeLimit, setTimeLimit] = useState('1');
  const [language, setLanguage] = useState('cpp');

  const n = Math.round(10 ** exponent);
  const logBudget = Math.log10(SPEED[language].opsPerSecond * Number(timeLimit));

  return (
    <div className="bigo panel">
      <div className="bigo__controls">
        <div className="bigo__n">
          <label htmlFor="bigo-n" className="mono bigo__label">
            размер входа N
          </label>
          <output className="bigo__value" htmlFor="bigo-n">
            {formatN(n)}
          </output>
          <input
            id="bigo-n"
            className="bigo__range"
            type="range"
            min="1"
            max="7"
            step="0.01"
            value={exponent}
            onChange={(event) => setExponent(Number(event.target.value))}
            style={{ '--fill': `${((exponent - 1) / 6) * 100}%` }}
          />
          <div className="bigo__presets">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="chip bigo__preset"
                onClick={() => setExponent(Math.log10(preset))}
              >
                {formatN(preset)}
              </button>
            ))}
          </div>
        </div>
        <div className="bigo__options">
          <div>
            <p className="mono bigo__label">лимит времени</p>
            <FilterButtons
              label="Лимит времени"
              options={[
                { value: '1', label: '1 c' },
                { value: '2', label: '2 c' },
              ]}
              value={timeLimit}
              onChange={setTimeLimit}
            />
          </div>
          <div>
            <p className="mono bigo__label">язык</p>
            <FilterButtons
              label="Язык"
              options={Object.entries(SPEED).map(([value, item]) => ({ value, label: item.label }))}
              value={language}
              onChange={setLanguage}
            />
          </div>
          <p className="bigo__budget mono">
            бюджет ≈ 10<sup>{logBudget.toFixed(0)}</sup> операций
          </p>
        </div>
      </div>

      <div className="bigo__body">
        <table className="bigo__table">
          <thead>
            <tr>
              <th scope="col">Сложность</th>
              <th scope="col">Операций</th>
              <th scope="col">Время</th>
              <th scope="col">Вердикт</th>
              <th scope="col">Макс. N</th>
            </tr>
          </thead>
          <tbody>
            {COMPLEXITIES.map((complexity) => {
              const logOps = complexity.log(n);
              const verdict = getVerdict(logOps, logBudget);
              return (
                <tr key={complexity.id} className={`bigo__row bigo__row--${verdict.toLowerCase()}`}>
                  <th scope="row">
                    <span className="bigo__swatch" style={{ background: complexity.color }} />
                    <span className="mono">{complexity.label}</span>
                    <span className="bigo__example">{complexity.example}</span>
                  </th>
                  <td className="mono">
                    10<sup>{logOps.toFixed(1)}</sup>
                  </td>
                  <td className="mono">{formatSeconds(logOps - Math.log10(SPEED[language].opsPerSecond))}</td>
                  <td>
                    <span className={`status ${VERDICT_VIEW[verdict].className}`}>{VERDICT_VIEW[verdict].text}</span>
                  </td>
                  <td className="mono muted">{formatN(maxN(complexity, logBudget))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <svg className="bigo__chart" viewBox={`0 0 ${CHART.w} ${CHART.h}`} role="img" aria-label="Рост числа операций">
          {/* Зона TLE — выше линии бюджета */}
          <rect
            x={CHART.left}
            y={CHART.top}
            width={CHART.w - CHART.left - CHART.right}
            height={chartY(logBudget) - CHART.top}
            fill="rgba(255, 77, 94, 0.06)"
          />
          {[1, 2, 3, 4, 5, 6, 7].map((k) => (
            <text key={k} x={chartX(k)} y={CHART.h - 8} textAnchor="middle" className="bigo__axis">
              10{'⁰¹²³⁴⁵⁶⁷'[k]}
            </text>
          ))}
          {[0, 4, 8, 12, 16].map((k) => (
            <g key={k}>
              <line x1={CHART.left} x2={CHART.w - CHART.right} y1={chartY(k)} y2={chartY(k)} stroke="#1f2733" />
              <text x={CHART.left - 6} y={chartY(k) + 3} textAnchor="end" className="bigo__axis">
                {k}
              </text>
            </g>
          ))}
          {/* Кривые сложностей */}
          {COMPLEXITIES.map((complexity) => {
            const points = [];
            for (let x = 1; x <= 7.001; x += 0.1) points.push(`${chartX(x)},${chartY(complexity.log(10 ** x))}`);
            return <polyline key={complexity.id} points={points.join(' ')} fill="none" stroke={complexity.color} strokeWidth="1.6" />;
          })}
          {/* Линия бюджета и текущее N */}
          <line
            x1={CHART.left}
            x2={CHART.w - CHART.right}
            y1={chartY(logBudget)}
            y2={chartY(logBudget)}
            stroke="#ff4d5e"
            strokeDasharray="5 4"
          />
          <text x={CHART.w - CHART.right - 4} y={chartY(logBudget) - 6} textAnchor="end" className="bigo__tle">
            TLE
          </text>
          <line x1={chartX(exponent)} x2={chartX(exponent)} y1={CHART.top} y2={CHART.h - CHART.bottom} stroke="#eef2f7" strokeWidth="1" />
          {COMPLEXITIES.map((complexity) => (
            <circle
              key={complexity.id}
              cx={chartX(exponent)}
              cy={chartY(complexity.log(n))}
              r="3.5"
              fill={complexity.color}
            />
          ))}
        </svg>
      </div>
      <p className="bigo__note muted">
        Оценка по правилу «~10⁸ простых операций в секунду для C++». Реальное время зависит от константы, кэша и
        компилятора — пограничные случаи стоит проверять на максимальном тесте.
      </p>
    </div>
  );
}
