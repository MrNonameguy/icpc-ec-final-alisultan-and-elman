import './SectionHeading.css';

// Заголовок секции с порядковым номером и линией до правого края.
// index — номер секции ("01"), aside — необязательный элемент справа
export default function SectionHeading({ index, title, lead, aside }) {
  return (
    <div className="section-heading">
      <div className="section-heading__row">
        <span className="section-heading__index mono">{index}</span>
        <h2 className="section-heading__title">{title}</h2>
        <span className="section-heading__rule" aria-hidden="true" />
        {aside}
      </div>
      {lead && <p className="section-heading__lead">{lead}</p>}
    </div>
  );
}
