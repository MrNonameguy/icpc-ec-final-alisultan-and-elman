// =========================================================
// Достижения и разборы контестов
// Названия этапов ICPC реальные: в Бишкеке ежегодно проходят
// ICPC NERC Kyrgyzstan Qualification Contest и Regional Contest.
// TODO: заменить на реальные данные — места, количество задач,
// штраф и даты выступлений команд колледжа. Сейчас это демо-заглушки.
// Разборы задач описывают реальные алгоритмические идеи,
// код решений лежит в solutions.js (поле solution — ключ).
// =========================================================

export const achievements = [
  {
    id: 'kg-regional-2025',
    year: 2025,
    date: 'Ноябрь 2025', // TODO: заменить на реальные данные
    contest: 'ICPC NERC Kyrgyzstan Regional Contest',
    location: 'Бишкек',
    stage: 'Региональный этап',
    team: 'Команда Beta', // TODO: заменить на реальные данные
    place: 11, // TODO: заменить на реальные данные
    participants: 45, // TODO: заменить на реальные данные
    solved: 6, // TODO: заменить на реальные данные
    total: 11, // TODO: заменить на реальные данные
    penalty: 812, // TODO: заменить на реальные данные
    summary: 'Ровный контест, но потеряли время на задаче со строками из-за коллизии хешей.',
    problems: [
      { letter: 'A', title: 'Палиндромы', topic: 'Два указателя', status: 'solved', solution: 'two-pointers-palindrome', idea: 'Сравниваем символы с двух концов и сдвигаем указатели навстречу друг другу — O(n).' },
      { letter: 'B', title: 'Периоды', topic: 'Префикс-функция', status: 'solved', solution: 'prefix-function-period', idea: 'Минимальный период строки равен n − π[n−1], если n делится на это число, иначе — n.' },
      { letter: 'C', title: 'Совпадения', topic: 'Хеширование', status: 'upsolved', solution: 'double-hash', idea: 'Скользящий полиномиальный хеш по двум модулям: одиночный хеш ломается на анти-хеш тестах.' },
      { letter: 'D', title: 'Многоугольник', topic: 'Геометрия', status: 'unsolved', solution: 'shoelace', idea: 'Формула шнурования (Гаусса) в целых числах: считаем удвоенную площадь и делим на 2 только при выводе.' },
    ],
    lessons: ['Двойное хеширование по умолчанию', 'Геометрию — в целых числах, где это возможно'],
  },
  {
    id: 'kg-qualification-2025',
    year: 2025,
    date: 'Октябрь 2025', // TODO: заменить на реальные данные
    contest: 'ICPC NERC Kyrgyzstan Qualification Contest',
    location: 'Бишкек',
    stage: 'Отборочный этап',
    team: 'Команда Alpha', // TODO: заменить на реальные данные
    place: 4, // TODO: заменить на реальные данные
    participants: 60, // TODO: заменить на реальные данные
    solved: 8, // TODO: заменить на реальные данные
    total: 12, // TODO: заменить на реальные данные
    penalty: 1041, // TODO: заменить на реальные данные
    summary: 'Сильный старт: первые четыре задачи за час, затем удачный бинпоиск по ответу.',
    problems: [
      { letter: 'A', title: 'Сумма на отрезке', topic: 'Префиксные суммы', status: 'solved', solution: 'prefix-sums', idea: 'pref[i] = a[1] + … + a[i], тогда сумма на [l, r] = pref[r] − pref[l−1] за O(1).' },
      { letter: 'B', title: 'Минимальное время', topic: 'Бинпоиск по ответу', status: 'solved', solution: 'binary-search-answer', idea: 'Функция «успеем ли за время T» монотонна, поэтому минимальное T ищем бинарным поиском.' },
      { letter: 'C', title: 'Острова', topic: 'BFS', status: 'solved', solution: 'bfs-grid', idea: 'Каждая непосещённая клетка суши запускает обход в ширину — число запусков равно числу островов.' },
      { letter: 'D', title: 'Дорогие дороги', topic: 'Дейкстра', status: 'solved', solution: 'dijkstra', idea: 'Кратчайшие пути при неотрицательных весах: Дейкстра с priority_queue за O(m log n).' },
      { letter: 'E', title: 'Подпоследовательность', topic: 'ДП, НВП', status: 'upsolved', solution: 'lis', idea: 'НВП за O(n log n): храним минимальный последний элемент для каждой длины и ищем место через lower_bound.' },
    ],
    lessons: ['Сначала читать все задачи', 'При WA на сложной задаче — писать стресс-тест'],
  },
  {
    id: 'kg-qualification-2024',
    year: 2024,
    date: 'Октябрь 2024', // TODO: заменить на реальные данные
    contest: 'ICPC NERC Kyrgyzstan Qualification Contest',
    location: 'Бишкек',
    stage: 'Отборочный этап',
    team: 'Команда Alpha', // TODO: заменить на реальные данные
    place: 9, // TODO: заменить на реальные данные
    participants: 55, // TODO: заменить на реальные данные
    solved: 6, // TODO: заменить на реальные данные
    total: 12, // TODO: заменить на реальные данные
    penalty: 905, // TODO: заменить на реальные данные
    summary: 'Решили все задачи на структуры данных, но не успели геометрию.',
    problems: [
      { letter: 'A', title: 'Минимум на отрезке', topic: 'Sparse table', status: 'solved', solution: 'sparse-table', idea: 'Предподсчёт минимумов на отрезках длины 2^k — ответ за O(1), если массив не меняется.' },
      { letter: 'B', title: 'Изменения и суммы', topic: 'Дерево Фенвика', status: 'solved', solution: 'fenwick', idea: 'Точечное изменение и сумма на префиксе за O(log n) через младший бит i & −i.' },
      { letter: 'C', title: 'Минимум с изменениями', topic: 'Дерево отрезков', status: 'solved', solution: 'segment-tree-min', idea: 'Нерекурсивное дерево отрезков: листья во второй половине массива, родитель — минимум детей.' },
    ],
    lessons: ['Готовить шаблоны структур данных заранее'],
  },
  {
    id: 'club-cup-2024',
    year: 2024,
    date: 'Апрель 2024', // TODO: заменить на реальные данные
    contest: 'Командный кубок клуба', // TODO: заменить на реальные данные
    location: 'Колледж',
    stage: 'Внутренний контест',
    team: 'Команда Gamma', // TODO: заменить на реальные данные
    place: 7, // TODO: заменить на реальные данные
    participants: 30, // TODO: заменить на реальные данные
    solved: 5, // TODO: заменить на реальные данные
    total: 10, // TODO: заменить на реальные данные
    penalty: 640, // TODO: заменить на реальные данные
    summary: 'Первый очный командный контест: научились делить задачи между участниками.',
    problems: [
      { letter: 'A', title: 'Монеты', topic: 'ДП', status: 'solved', solution: 'coin-change', idea: 'dp[x] = min(dp[x − c] + 1) по всем монетам c — классическая задача о размене.' },
      { letter: 'B', title: 'Рюкзак', topic: 'ДП', status: 'solved', solution: 'knapsack', idea: 'dp[w] — лучшая ценность при весе w; вес перебираем в обратном порядке, чтобы взять предмет один раз.' },
      { letter: 'C', title: 'Друзья', topic: 'DSU', status: 'solved', solution: 'dsu', idea: 'Система непересекающихся множеств со сжатием путей и объединением по размеру.' },
      { letter: 'D', title: 'Расписание', topic: 'Топологическая сортировка', status: 'upsolved', solution: 'kahn', idea: 'Алгоритм Кана: очередь вершин с нулевой входящей степенью.' },
    ],
    lessons: ['Один пишет код — двое думают над следующими задачами'],
  },
  {
    id: 'club-training-2023',
    year: 2023,
    date: 'Декабрь 2023', // TODO: заменить на реальные данные
    contest: 'Внутренний контест клуба', // TODO: заменить на реальные данные
    location: 'Колледж',
    stage: 'Внутренний контест',
    team: 'Команда Delta', // TODO: заменить на реальные данные
    place: 2, // TODO: заменить на реальные данные
    participants: 12, // TODO: заменить на реальные данные
    solved: 7, // TODO: заменить на реальные данные
    total: 9, // TODO: заменить на реальные данные
    penalty: 520, // TODO: заменить на реальные данные
    summary: 'Первый контест клуба в формате ICPC — старт подготовки команд.',
    problems: [
      { letter: 'A', title: 'Числа-близнецы', topic: 'Решето Эратосфена', status: 'solved', solution: 'sieve-twins', idea: 'Отмечаем составные числа до N за O(N log log N) и проверяем пары p и p + 2.' },
      { letter: 'B', title: 'Большая степень', topic: 'Быстрое возведение в степень', status: 'solved', solution: 'binpow', idea: 'a^b mod m за O(log b): возводим основание в квадрат и смотрим на биты показателя.' },
      { letter: 'C', title: 'Общий делитель', topic: 'Алгоритм Евклида', status: 'solved', solution: 'gcd', idea: 'gcd(a, b) = gcd(b, a mod b), пока b не станет нулём; НОК = a / gcd · b.' },
    ],
    lessons: ['Читать ограничения: long long там, где ответ больше 2·10⁹'],
  },
];
