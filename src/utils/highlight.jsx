// Минимальная подсветка синтаксиса для C++ и Python (одна строка за раз).
// Регулярное выражение по очереди находит: комментарий, строку, число или слово.

const KEYWORDS = {
  cpp: new Set([
    'int', 'long', 'bool', 'char', 'void', 'auto', 'const', 'struct', 'return', 'for', 'while', 'if', 'else',
    'continue', 'break', 'true', 'false', 'size_t', 'string', 'vector', 'pair', 'queue', 'priority_queue',
  ]),
  python: new Set([
    'def', 'return', 'for', 'while', 'if', 'elif', 'else', 'in', 'not', 'and', 'or', 'import', 'from',
    'class', 'self', 'True', 'False', 'None', 'continue', 'break', 'range', 'len', 'min', 'max', 'sum',
  ]),
};

const PATTERNS = {
  cpp: /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d']*\b)|([A-Za-z_]\w*)/g,
  python: /(#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d[\d_]*\b)|([A-Za-z_]\w*)/g,
};

// Возвращает массив: обычные куски текста и <span> с классом токена
export function highlightLine(line, lang) {
  const re = PATTERNS[lang];
  re.lastIndex = 0;
  const parts = [];
  let last = 0;
  let match;

  while ((match = re.exec(line)) !== null) {
    const [text, comment, str, num, word] = match;
    if (match.index > last) parts.push(line.slice(last, match.index));

    let className = null;
    if (comment) className = 'tok-comment';
    else if (str) className = 'tok-string';
    else if (num) className = 'tok-number';
    else if (word && KEYWORDS[lang].has(word)) className = 'tok-keyword';
    else if (word && line[match.index + word.length] === '(') className = 'tok-func';

    parts.push(className ? <span key={match.index} className={className}>{text}</span> : text);
    last = match.index + text.length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return parts;
}
