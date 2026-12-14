import { useEffect, useState } from 'react';
import { highlightLine } from '../utils/highlight.jsx';
import './CodeTabs.css';

const LANGUAGES = [
  { id: 'cpp', label: 'C++', file: 'solution.cpp' },
  { id: 'python', label: 'Python', file: 'solution.py' },
];

// Запасной способ копирования для старых браузеров (без Clipboard API)
function fallbackCopy(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

// Блок кода с переключателем языка и кнопкой «Скопировать».
// solution — объект { cpp: '...', python: '...' }
export default function CodeTabs({ solution }) {
  const [lang, setLang] = useState('cpp');
  const [copied, setCopied] = useState(false);

  // Надпись «Скопировано» исчезает через 1.8 секунды
  useEffect(() => {
    if (!copied) return;
    const timeoutId = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(timeoutId);
  }, [copied]);

  const code = solution[lang];
  const current = LANGUAGES.find((item) => item.id === lang);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      fallbackCopy(code);
    }
    setCopied(true);
  }

  return (
    <div className="code-tabs">
      <div className="code-tabs__bar">
        <div className="code-tabs__tabs" role="tablist" aria-label="Язык решения">
          {LANGUAGES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={lang === item.id}
              className={`code-tabs__tab ${lang === item.id ? 'code-tabs__tab--active' : ''}`}
              onClick={() => setLang(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="code-tabs__file mono">{current.file}</span>
        <button
          type="button"
          className={`code-tabs__copy ${copied ? 'code-tabs__copy--done' : ''}`}
          onClick={handleCopy}
        >
          {copied ? '✓ Скопировано' : 'Скопировать код'}
        </button>
      </div>

      <pre className="code-tabs__code" role="tabpanel">
        <code>
          {code.split('\n').map((line, i) => (
            <span key={i} className="code-line">
              <span className="code-line__num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="code-line__text">{highlightLine(line, lang)}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
