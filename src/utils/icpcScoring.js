// =========================================================
// Подсчёт результатов по правилам ICPC
//  1) больше решённых задач — выше место;
//  2) при равенстве — меньше штрафное время;
//  3) штраф по задаче = минута принятой посылки
//     + 20 минут за каждую неверную попытку ДО неё
//     (попытки по нерешённым задачам штрафа не дают).
// =========================================================

// Минуты → «ч:мм», например 125 → «2:05»
export function formatClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = String(Math.floor(minutes % 60)).padStart(2, '0');
  return `${h}:${m}`;
}

// Состояние одной ячейки «команда × задача» на момент времени time
export function buildCell(submissions = [], time, freezeAt, useFreeze) {
  const visible = submissions.filter(([minute]) => minute <= time);
  let wrong = 0;
  let pending = 0;
  let acTime = null;

  for (const [minute, verdict] of visible) {
    if (acTime !== null) break; // после принятой посылки остальные не важны
    if (useFreeze && minute >= freezeAt) {
      pending++; // монитор заморожен: результат посылки скрыт
    } else if (verdict === 'AC') {
      acTime = minute;
    } else {
      wrong++;
    }
  }

  return { solved: acTime !== null, acTime, wrong, pending, submissions: visible };
}

// Таблица результатов: строки отсортированы и пронумерованы
export function computeStandings(teams, problems, { time, freezeAt, useFreeze, penaltyPerWrong }) {
  const rows = teams.map((team) => {
    const cells = {};
    let solved = 0;
    let penalty = 0;
    let lastAc = 0;

    for (const problem of problems) {
      const cell = buildCell(team.submissions[problem.id], time, freezeAt, useFreeze);
      cells[problem.id] = cell;
      if (cell.solved) {
        solved++;
        penalty += cell.acTime + cell.wrong * penaltyPerWrong;
        lastAc = Math.max(lastAc, cell.acTime);
      }
    }
    return { id: team.id, name: team.name, cells, solved, penalty, lastAc };
  });

  rows.sort(
    (a, b) => b.solved - a.solved || a.penalty - b.penalty || a.lastAc - b.lastAc || a.name.localeCompare(b.name),
  );

  // Одинаковые «решено + штраф» → одинаковое место
  rows.forEach((row, index) => {
    const prev = rows[index - 1];
    row.rank = prev && prev.solved === row.solved && prev.penalty === row.penalty ? prev.rank : index + 1;
  });

  return rows;
}

// Кто первым решил каждую задачу (в ICPC за это отдельный почёт)
export function findFirstSolves(rows, problems) {
  const first = {};
  for (const problem of problems) {
    let best = null;
    for (const row of rows) {
      const cell = row.cells[problem.id];
      if (cell.solved && (best === null || cell.acTime < best.time)) best = { teamId: row.id, time: cell.acTime };
    }
    if (best) first[problem.id] = best.teamId;
  }
  return first;
}
