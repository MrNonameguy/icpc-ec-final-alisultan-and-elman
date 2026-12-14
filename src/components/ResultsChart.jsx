// Столбчатая диаграмма на SVG: доля решённых задач в каждом контесте.
// items — достижения по порядку, activeYear — подсвеченный год ('all' — все)
export default function ResultsChart({ items, activeYear }) {
  const width = 640;
  const height = 220;
  const pad = { top: 24, right: 16, bottom: 46, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxTotal = Math.max(...items.map((item) => item.total));
  const step = innerW / items.length;
  const barW = Math.min(56, step * 0.5);
  const y = (value) => pad.top + innerH - (value / maxTotal) * innerH;

  return (
    <svg className="results-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Решённые задачи по контестам">
      {/* Горизонтальная сетка */}
      {[0, 0.5, 1].map((k) => {
        const value = Math.round(maxTotal * k);
        return (
          <g key={k}>
            <line x1={pad.left} x2={width - pad.right} y1={y(value)} y2={y(value)} stroke="#1f2733" strokeDasharray="3 4" />
            <text x={pad.left - 8} y={y(value) + 4} textAnchor="end" className="results-chart__axis">
              {value}
            </text>
          </g>
        );
      })}

      {items.map((item, i) => {
        const x = pad.left + step * i + (step - barW) / 2;
        const isActive = activeYear === 'all' || String(item.year) === activeYear;
        return (
          <g key={item.id} className="results-chart__bar" opacity={isActive ? 1 : 0.2}>
            {/* Всего задач — контур, решено — заливка */}
            <rect x={x} y={y(item.total)} width={barW} height={innerH + pad.top - y(item.total)} fill="none" stroke="#2c3644" />
            <rect
              x={x}
              y={y(item.solved)}
              width={barW}
              height={innerH + pad.top - y(item.solved)}
              fill="#6ff3ff"
              fillOpacity="0.85"
            />
            <text x={x + barW / 2} y={y(item.solved) - 6} textAnchor="middle" className="results-chart__value">
              {item.solved}/{item.total}
            </text>
            <text x={x + barW / 2} y={height - 26} textAnchor="middle" className="results-chart__axis">
              {item.year}
            </text>
            <text x={x + barW / 2} y={height - 10} textAnchor="middle" className="results-chart__place">
              #{item.place}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
