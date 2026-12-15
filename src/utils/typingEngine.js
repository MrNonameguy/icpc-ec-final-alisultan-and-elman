// =========================================================
// Движок набора кода для «Космической гонки ракет».
// Чистые функции: получают состояние заезда и возвращают новое,
// поэтому логику легко проверить и объяснить отдельно от React.
//
// Правила:
// 1. Переводы строк и отступы игрок НЕ печатает. Когда набран последний
//    символ строки, курсор сам перескакивает на первый непробельный
//    символ следующей строки.
// 2. Каждое нажатие сразу сравнивается с ожидаемым символом.
// 3. Ошибка не блокирует ввод: курсор остаётся на месте, символ
//    подсвечивается красным, пока не будет нажата верная клавиша.
// =========================================================

// pos — индекс ожидаемого символа в коде, wrong — последнее нажатие было ошибкой
export function createRun() {
  return { pos: 0, keys: 0, errors: 0, correctKeys: 0, wrong: false };
}

// Пропускаем переводы строк и отступы (пробелы и табы), начиная с позиции pos
export function skipLineBreaks(code, pos) {
  while (code[pos] === '\n') {
    pos++;
    while (code[pos] === ' ' || code[pos] === '\t') pos++;
  }
  return pos;
}

// Курсор стоит в начале строки (сразу после автоперехода)?
function atLineStart(code, pos) {
  let i = pos - 1;
  while (i >= 0 && (code[i] === ' ' || code[i] === '\t')) i--;
  return i < 0 || code[i] === '\n';
}

// Сколько символов игрок реально должен напечатать (без автопереходов)
export function countTypeable(code) {
  return code.replace(/\n[ \t]*/g, '').length;
}

// Сколько из них уже напечатано (для прогресса ракеты 0…1)
export function typedCount(code, pos) {
  return countTypeable(code.slice(0, pos));
}

export function isFinished(run, code) {
  return run.pos >= code.length;
}

// Обработка одной нажатой клавиши. ch — символ ('\n' для Enter, '\t' для Tab).
// Возвращает { run, event }, где event: 'correct' | 'wrong' | 'ignored'
export function typeKey(run, ch, code) {
  if (isFinished(run, code)) return { run, event: 'ignored' };

  if (ch === code[run.pos]) {
    // Верный символ: курсор вперёд + автопереход на следующую строку
    return {
      run: {
        ...run,
        pos: skipLineBreaks(code, run.pos + 1),
        keys: run.keys + 1,
        correctKeys: run.correctKeys + 1,
        wrong: false,
      },
      event: 'correct',
    };
  }

  // Enter, пробел или Tab по привычке в начале строки — без штрафа
  if ((ch === '\n' || ch === ' ' || ch === '\t') && atLineStart(code, run.pos)) {
    return { run, event: 'ignored' };
  }

  // Ошибка: считаем её и подсвечиваем символ, но ввод не блокируем
  return { run: { ...run, keys: run.keys + 1, errors: run.errors + 1, wrong: true }, event: 'wrong' };
}

// Если код начинается с отступа — сразу ставим курсор на первый символ
export function startRun(code) {
  const run = createRun();
  let pos = 0;
  while (code[pos] === ' ' || code[pos] === '\t') pos++;
  return { ...run, pos: skipLineBreaks(code, pos) };
}
