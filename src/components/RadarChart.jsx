// Лепестковая диаграмма навыков на чистом SVG.
// axes — подписи осей, values — значения 0…max, color — цвет заливки
export default function RadarChart({ axes, values, color, max = 10, size = 220 }) {
  const center = size / 2;
  const radius = size / 2 - 34; // место под подписи

  // Точка на оси index при значении value (ось 0 смотрит вверх)
  function point(index, value) {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    const r = (value / max) * radius;
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)];
  }

  const rings = [0.25, 0.5, 0.75, 1];
  const shape = values.map((value, i) => point(i, value).join(',')).join(' ');

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="radar" role="img" aria-label={`Профиль навыков: ${axes.map((a, i) => `${a} ${values[i]}`).join(', ')}`}>
      {/* Концентрические шестиугольники-сетка */}
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={axes.map((_, i) => point(i, ring * max).join(',')).join(' ')}
          fill="none"
          stroke="#1f2733"
        />
      ))}
      {/* Оси и подписи */}
      {axes.map((axis, i) => {
        const [x, y] = point(i, max);
        const [lx, ly] = point(i, max * 1.22);
        return (
          <g key={axis}>
            <line x1={center} y1={center} x2={x} y2={y} stroke="#1f2733" />
            <text x={lx} y={ly + 3} textAnchor="middle" className="radar__label">
              {axis}
            </text>
          </g>
        );
      })}
      {/* Сам профиль: группа «вырастает» из центра при появлении (styles/animations.css) */}
      <g className="radar__profile">
        <polygon points={shape} fill={color} fillOpacity="0.18" stroke={color} strokeWidth="1.5" className="radar__shape" />
        {values.map((value, i) => {
          const [x, y] = point(i, value);
          return <circle key={axes[i]} cx={x} cy={y} r="2.5" fill={color} />;
        })}
      </g>
    </svg>
  );
}
