// =========================================================
// Рейтинг участников (страница «Как начать» → таблица рейтинга)
// =========================================================

// TODO: заменить на реальные данные — Codeforces-ники участников клуба.
// Сейчас для демонстрации работы Codeforces API подставлены публичные
// ники известных спортивных программистов мира.
export const CF_HANDLES = [
  'tourist',
  'jiangly',
  'Benq',
  'Um_nik',
  'ecnerwala',
  'Radewoosh',
  'maroonrk',
  'ksun48',
  'Petr',
  'SecondThread',
];

// TODO: заменить на реальные данные — офлайн-таблица клуба.
// Используется как запасной вариант (фолбэк), если Codeforces API недоступен.
export const fallbackRating = [
  { handle: 'member_1', name: 'Участник 1', rating: 1912, maxRating: 1987 },
  { handle: 'member_2', name: 'Участник 2', rating: 1745, maxRating: 1801 },
  { handle: 'member_3', name: 'Участник 3', rating: 1630, maxRating: 1688 },
  { handle: 'member_4', name: 'Участник 4', rating: 1514, maxRating: 1560 },
  { handle: 'member_5', name: 'Участник 5', rating: 1402, maxRating: 1455 },
  { handle: 'member_6', name: 'Участник 6', rating: 1288, maxRating: 1350 },
  { handle: 'member_7', name: 'Участник 7', rating: 1176, maxRating: 1203 },
  { handle: 'member_8', name: 'Участник 8', rating: 1015, maxRating: 1099 },
];

// Звания Codeforces по рейтингу (официальные границы и цвета)
export const CF_RANKS = [
  { min: 3000, title: 'legendary grandmaster', color: '#ff3333' },
  { min: 2600, title: 'international grandmaster', color: '#ff3333' },
  { min: 2400, title: 'grandmaster', color: '#ff3333' },
  { min: 2300, title: 'international master', color: '#ff8c00' },
  { min: 2100, title: 'master', color: '#ff8c00' },
  { min: 1900, title: 'candidate master', color: '#c77dff' },
  { min: 1600, title: 'expert', color: '#5b8cff' },
  { min: 1400, title: 'specialist', color: '#03a89e' },
  { min: 1200, title: 'pupil', color: '#4ade80' },
  { min: -Infinity, title: 'newbie', color: '#a0a0a0' },
];

export function getRank(rating) {
  return CF_RANKS.find((rank) => rating >= rank.min);
}
