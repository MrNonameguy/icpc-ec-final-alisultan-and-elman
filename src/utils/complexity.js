// =========================================================
// Оценка времени работы алгоритма по асимптотике.
// Правило из практики олимпиад: C++ выполняет около 10⁸ простых
// операций в секунду, Python (CPython) — примерно в 10–30 раз меньше.
// Всё считаем в логарифмах (log10), чтобы 2^N при N = 10⁷ не дал Infinity.
// =========================================================

export const SPEED = {
  cpp: { label: 'C++', opsPerSecond: 1e8 },
  python: { label: 'Python', opsPerSecond: 1e7 },
};

const log2 = (n) => Math.log2(Math.max(n, 2));

// log — десятичный логарифм числа операций при размере входа n
export const COMPLEXITIES = [
  { id: 'logn', label: 'O(log N)', example: 'бинарный поиск', color: '#2ee59d', log: (n) => Math.log10(log2(n)) },
  { id: 'n', label: 'O(N)', example: 'один проход, префиксные суммы', color: '#c8ff2e', log: (n) => Math.log10(n) },
  {
    id: 'nlogn',
    label: 'O(N log N)',
    example: 'сортировка, Дейкстра, дерево отрезков',
    color: '#3ee0ff',
    log: (n) => Math.log10(n) + Math.log10(log2(n)),
  },
  { id: 'nsqrtn', label: 'O(N√N)', example: 'sqrt-декомпозиция', color: '#2f8fe0', log: (n) => 1.5 * Math.log10(n) },
  { id: 'n2', label: 'O(N²)', example: 'два вложенных цикла', color: '#ffb020', log: (n) => 2 * Math.log10(n) },
  { id: 'n3', label: 'O(N³)', example: 'Флойд — Уоршелл, ДП на отрезках', color: '#ff4d5e', log: (n) => 3 * Math.log10(n) },
  { id: '2n', label: 'O(2ᴺ)', example: 'перебор всех подмножеств', color: '#9d8cff', log: (n) => n * Math.log10(2) },
];

// Вердикт: укладываемся в лимит — AC, превышаем до 4 раз — «на грани», иначе TLE
export function getVerdict(logOps, logBudget) {
  const diff = logOps - logBudget;
  if (diff <= 0) return 'AC';
  if (diff <= Math.log10(4)) return 'RISK';
  return 'TLE';
}

// Время в секундах → читаемая строка
export function formatSeconds(logSeconds) {
  if (logSeconds < -3) return '< 1 мс';
  if (logSeconds < 0) return `${Math.round(10 ** logSeconds * 1000)} мс`;
  if (logSeconds < 3) return `${(10 ** logSeconds).toFixed(1)} с`;
  if (logSeconds < 7.5) return `≈ ${Math.round(10 ** logSeconds / 86400)} дн`;
  return `≈ 10^${Math.floor(logSeconds - 7.5)} лет`;
}

// Максимальное N, которое укладывается в бюджет (бинарный поиск по N)
export function maxN(complexity, logBudget) {
  let lo = 1;
  let hi = 1e18;
  for (let i = 0; i < 200 && hi - lo > 1; i++) {
    const mid = Math.floor((lo + hi) / 2);
    if (complexity.log(mid) <= logBudget) lo = mid;
    else hi = mid;
  }
  return lo;
}

// 12345678 → «1.2·10⁷», 4500 → «4 500»
export function formatN(n) {
  if (n < 100000) return n.toLocaleString('ru-RU');
  const exp = Math.floor(Math.log10(n));
  const mantissa = n / 10 ** exp;
  const superscript = String(exp)
    .split('')
    .map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])
    .join('');
  return `${mantissa.toFixed(1).replace('.0', '')}·10${superscript}`;
}
