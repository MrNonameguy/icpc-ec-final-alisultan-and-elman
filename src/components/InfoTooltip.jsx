import { useEffect, useId, useRef, useState } from 'react';
import './InfoTooltip.css';

const CARD_MAX_WIDTH = 340;
const EDGE_GAP = 12; // отступ карточки от краёв экрана

// Круглая кнопка «i» со стеклянной карточкой-подсказкой.
// Мышью — открывается при наведении; кликом (или тапом) — закрепляется,
// закрывается повторным кликом, кликом мимо или клавишей Escape.
// title — заголовок карточки, children — текст объяснения, label — подпись для скринридеров
export default function InfoTooltip({ title, label, children }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [placement, setPlacement] = useState({ left: 0, arrow: 0, width: CARD_MAX_WIDTH });
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const cardId = useId();
  const isOpen = isHovered || isPinned;

  // Карточка не должна вылезать за край экрана: перед открытием считаем сдвиг относительно кнопки
  const measure = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth || window.innerWidth;
    const width = Math.min(CARD_MAX_WIDTH, viewport - EDGE_GAP * 2);
    const center = rect.left + rect.width / 2;
    const cardLeft = Math.min(Math.max(center - width / 2, EDGE_GAP), viewport - EDGE_GAP - width);
    setPlacement({ left: cardLeft - rect.left, arrow: center - cardLeft, width });
  };

  // Закрепленную карточку закрываем кликом мимо и клавишей Escape
  useEffect(() => {
    if (!isOpen) return undefined;
    const close = () => {
      setIsPinned(false);
      setIsHovered(false);
    };
    const handlePointer = (event) => {
      if (!rootRef.current?.contains(event.target)) close();
    };
    const handleKey = (event) => {
      if (event.key !== 'Escape') return;
      close();
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  // Наведение учитываем только для мыши: на телефоне карточку открывает тап
  const handleEnter = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (!isOpen) measure();
    setIsHovered(true);
  };
  const handleLeave = (event) => {
    if (event.pointerType === 'mouse') setIsHovered(false);
  };

  const handleClick = () => {
    const nextPinned = !isPinned;
    if (nextPinned && !isOpen) measure();
    setIsPinned(nextPinned);
    if (!nextPinned) setIsHovered(false);
  };

  return (
    <div
      ref={rootRef}
      className={`info-tip ${isOpen ? 'info-tip--open' : ''}`}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`info-tip__button mono ${isPinned ? 'info-tip__button--pinned' : ''}`}
        aria-label={label ?? `Пояснение: ${title}`}
        aria-expanded={isOpen}
        aria-controls={cardId}
        onClick={handleClick}
      >
        i
      </button>

      {isOpen && (
        <div
          id={cardId}
          className="info-tip__card"
          role="note"
          style={{ left: placement.left, width: placement.width, '--arrow-x': `${placement.arrow}px` }}
        >
          <p className="info-tip__title mono">{title}</p>
          <div className="info-tip__body">{children}</div>
        </div>
      )}
    </div>
  );
}
