import './CodeDisplay.css';

// Показывает код посимвольно: набранное, курсор и ошибку.
// pos — индекс ожидаемого символа, wrong — последнее нажатие было неверным
// (тогда текущий символ подсвечивается красным, но ввод не блокируется).
// Отступы и переводы строк игрок не печатает — они «проматываются» сами.
export default function CodeDisplay({ code, pos, wrong, active }) {
  return (
    <pre className={`code-display ${active ? 'code-display--active' : ''}`} aria-hidden="true">
      {code.split('').map((char, index) => {
        let className = 'code-display__char';
        if (index < pos) className += ' is-done';
        else if (index === pos) className += wrong ? ' is-current is-wrong' : ' is-current';
        return (
          <span key={index} className={className}>
            {char}
          </span>
        );
      })}
    </pre>
  );
}
