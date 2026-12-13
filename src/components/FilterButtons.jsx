import './FilterButtons.css';

// Сегментированный переключатель. Выбранное значение хранит родитель (через props):
// options — [{ value, label, color? }], value — текущее значение, onChange — функция смены
export default function FilterButtons({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`segmented__btn ${option.value === value ? 'segmented__btn--active' : ''}`}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.color && <span className="segmented__dot" style={{ background: option.color }} />}
          {option.label}
        </button>
      ))}
    </div>
  );
}
