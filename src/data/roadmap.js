// =========================================================
// Пошаговый план изучения алгоритмов (страница «Как начать»)
// Это реальная учебная программа — темы и задачи с открытых платформ.
// =========================================================

const CF = 'https://codeforces.com/problemset?tags=';
const CSES = 'https://cses.fi/problemset/task/';

export const roadmap = [
  {
    id: 1,
    title: 'Язык C++ и STL',
    duration: '2–3 недели',
    description:
      'Ввод-вывод, циклы, функции, массивы. Затем стандартная библиотека: vector, string, pair, sort, map, set, priority_queue. Быстрый ввод: ios::sync_with_stdio(false).',
    topics: ['C++', 'STL', 'Быстрый ввод-вывод'],
    resources: [
      { label: 'CSES: Weird Algorithm', url: `${CSES}1068` },
      { label: 'CSES: Missing Number', url: `${CSES}1083` },
      { label: 'Codeforces: implementation', url: `${CF}implementation` },
      { label: 'e-olymp: задачи', url: 'https://www.eolymp.com/ru/problems' },
    ],
  },
  {
    id: 2,
    title: 'Сложность, сортировки, бинарный поиск',
    duration: '2–3 недели',
    description:
      'Оценка O(n), O(n log n), O(n²) и ограничение «~10⁸ операций в секунду». Сортировка, бинарный поиск (в том числе по ответу), два указателя, префиксные суммы.',
    topics: ['O-нотация', 'Бинпоиск', 'Два указателя', 'Префиксные суммы'],
    resources: [
      { label: 'CSES: Distinct Numbers', url: `${CSES}1621` },
      { label: 'CSES: Sum of Two Values', url: `${CSES}1640` },
      { label: 'CSES: Ferris Wheel', url: `${CSES}1090` },
      { label: 'Codeforces: binary search', url: `${CF}binary+search` },
    ],
  },
  {
    id: 3,
    title: 'Математика и теория чисел',
    duration: '2 недели',
    description:
      'НОД и алгоритм Евклида, решето Эратосфена, разложение на простые множители, арифметика по модулю 10⁹+7, быстрое возведение в степень, биномиальные коэффициенты.',
    topics: ['НОД', 'Решето', 'Модульная арифметика', 'Комбинаторика'],
    resources: [
      { label: 'CSES: Exponentiation', url: `${CSES}1095` },
      { label: 'CSES: Counting Divisors', url: `${CSES}1713` },
      { label: 'CSES: Common Divisors', url: `${CSES}1081` },
      { label: 'Codeforces: number theory', url: `${CF}number+theory` },
    ],
  },
  {
    id: 4,
    title: 'Графы',
    duration: '3–4 недели',
    description:
      'Представление графа списком смежности. Обход в глубину и ширину, компоненты связности, топологическая сортировка, алгоритм Дейкстры, система непересекающихся множеств (DSU), минимальное остовное дерево.',
    topics: ['DFS / BFS', 'Дейкстра', 'DSU', 'MST', 'Топосорт'],
    resources: [
      { label: 'CSES: Counting Rooms', url: `${CSES}1192` },
      { label: 'CSES: Labyrinth', url: `${CSES}1193` },
      { label: 'CSES: Shortest Routes I', url: `${CSES}1671` },
      { label: 'CSES: Road Reparation', url: `${CSES}1675` },
      { label: 'Codeforces: graphs', url: `${CF}graphs` },
    ],
  },
  {
    id: 5,
    title: 'Динамическое программирование',
    duration: '3–4 недели',
    description:
      'Состояние, переход, база. Классика: число способов, монетки, рюкзак, наибольшая возрастающая подпоследовательность (НВП) за O(n log n), ДП на подотрезках и на масках.',
    topics: ['Рюкзак', 'НВП', 'ДП на отрезках', 'ДП на масках'],
    resources: [
      { label: 'CSES: Dice Combinations', url: `${CSES}1633` },
      { label: 'CSES: Minimizing Coins', url: `${CSES}1634` },
      { label: 'CSES: Book Shop', url: `${CSES}1158` },
      { label: 'CSES: Increasing Subsequence', url: `${CSES}1145` },
      { label: 'Codeforces: dp', url: `${CF}dp` },
    ],
  },
  {
    id: 6,
    title: 'Структуры данных',
    duration: '3 недели',
    description:
      'Запросы на отрезке: дерево Фенвика, дерево отрезков (сумма, минимум), разреженная таблица (sparse table), ленивое проталкивание для изменений на отрезке.',
    topics: ['Фенвик', 'Дерево отрезков', 'Sparse table', 'Lazy propagation'],
    resources: [
      { label: 'CSES: Static Range Sum Queries', url: `${CSES}1646` },
      { label: 'CSES: Dynamic Range Sum Queries', url: `${CSES}1648` },
      { label: 'CSES: Dynamic Range Minimum Queries', url: `${CSES}1649` },
      { label: 'CSES: Range Updates and Sums', url: `${CSES}1735` },
      { label: 'Codeforces: data structures', url: `${CF}data+structures` },
    ],
  },
  {
    id: 7,
    title: 'Строки',
    duration: '2 недели',
    description:
      'Поиск подстроки: префикс-функция (алгоритм Кнута — Морриса — Пратта), Z-функция, полиномиальное хеширование. Базовые знания о суффиксном массиве.',
    topics: ['Префикс-функция', 'Z-функция', 'Хеши'],
    resources: [
      { label: 'CSES: String Matching', url: `${CSES}1753` },
      { label: 'CSES: Finding Borders', url: `${CSES}1732` },
      { label: 'Codeforces: strings', url: `${CF}strings` },
    ],
  },
  {
    id: 8,
    title: 'Командная игра в формате ICPC',
    duration: 'постоянно',
    description:
      'Виртуальные контесты втроём за одним компьютером: быстро прочитать все задачи, распределить их, писать код по очереди, отлаживать на бумаге. После контеста — обязательный разбор и upsolving.',
    topics: ['Стратегия', 'Upsolving', 'Командная работа'],
    resources: [
      { label: 'Codeforces: тренировки (Gym)', url: 'https://codeforces.com/gyms' },
      { label: 'ICPC: официальный сайт', url: 'https://icpc.global/' },
      { label: 'cp-algorithms (теория)', url: 'https://cp-algorithms.com/' },
    ],
  },
];

// Основные платформы для тренировок (реальные сайты)
export const platforms = [
  {
    id: 'codeforces',
    name: 'Codeforces',
    url: 'https://codeforces.com/',
    description: 'Регулярные раунды, рейтинговая система и огромный архив задач с тегами и сложностью.',
  },
  {
    id: 'cses',
    name: 'CSES Problem Set',
    url: 'https://cses.fi/problemset/',
    description: 'Около 300 классических задач, разбитых по темам — идеальный учебный маршрут.',
  },
  {
    id: 'eolymp',
    name: 'e-olymp',
    url: 'https://www.eolymp.com/',
    description: 'Большой архив олимпиадных задач с интерфейсом на русском языке.',
  },
  {
    id: 'cp-algorithms',
    name: 'cp-algorithms',
    url: 'https://cp-algorithms.com/',
    description: 'Справочник алгоритмов с доказательствами и реализациями на C++.',
  },
];
