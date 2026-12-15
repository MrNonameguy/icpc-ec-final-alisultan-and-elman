import './FormField.css';

// Обёртка для поля формы: подпись, само поле (children), подсказка и ошибка.
// id ошибки связывается с полем через aria-describedby для экранных дикторов.
export default function FormField({ id, label, required, hint, error, children }) {
  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor={id} className="field__label">
        {label}
        {required && (
          <span className="field__required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field__error" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="field__hint">{hint}</p>
      )}
    </div>
  );
}
