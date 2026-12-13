import { Vector3 } from 'three';
import { createPlanet } from './planets.js';

// «Карта полётов»: каждой вкладке сайта соответствует точка в космосе.
// Станции выстроены вертикальным каскадом: каждая следующая вкладка
// лежит ниже (ось Y) и дальше (ось Z) — при переходе камера «ныряет» вниз.
// position — центр станции, view.offset — где висит камера относительно центра,
// view.shift — насколько сдвинуть планету вправо на широком экране (narrowShift — на телефоне),
// чтобы она не пряталась под текстом.
export const STATIONS = [
  {
    id: 'earth',
    label: 'Земля',
    paths: ['/'],
    position: [0, 0, 0],
    planet: {
      texture: 'earth',
      radius: 5,
      atmosphere: '#62b6ff',
      spin: 0.05,
      tilt: 0.41,
      colors: ['#1d4f91', '#2f6f4a', '#c9d8e6'],
    },
    view: { offset: [4, 2, 22], shift: 5.5 },
  },
  {
    id: 'mars',
    label: 'Марс',
    paths: ['/teams'],
    position: [9, -60, -50],
    planet: {
      texture: 'mars',
      radius: 3.6,
      atmosphere: '#ff9466',
      spin: 0.06,
      tilt: 0.44,
      colors: ['#9c4a2b', '#c4673d', '#7a3a24'],
    },
    view: { offset: [3, 1.5, 16], shift: 4.2 },
  },
  {
    id: 'saturn',
    label: 'Сатурн',
    paths: ['/achievements'],
    position: [8, -185, -150],
    planet: {
      texture: 'saturn',
      radius: 5,
      atmosphere: '#ffd9a0',
      spin: 0.08,
      tilt: 0.42,
      ring: true,
      colors: ['#c9a874', '#e0c99a', '#a88a5c'],
    },
    view: { offset: [3, 5, 25], shift: 7 },
  },
  {
    id: 'moon',
    label: 'Луна',
    paths: ['/training'],
    position: [-7, -120, -100],
    planet: {
      texture: 'moon',
      radius: 2.6,
      spin: 0.03,
      tilt: 0.1,
      atmosphere: '#9fc3ff',
      rim: 0.45,
      colors: ['#8d8d8d', '#a5a5a5', '#6f6f6f'],
    },
    view: { offset: [2, 1, 12], shift: 3.2 },
  },
  {
    id: 'jupiter',
    label: 'Юпитер',
    paths: ['/roadmap'],
    position: [-6, -260, -215],
    planet: {
      texture: 'jupiter',
      radius: 9,
      atmosphere: '#ffdcb0',
      spin: 0.1,
      tilt: 0.05,
      colors: ['#c99f7a', '#e3cfb4', '#a8754f', '#efe2cf'],
    },
    view: { offset: [6, 3, 38], shift: 10 },
  },
  {
    // Ракета ждёт старта на нижней ступени каскада
    id: 'launch',
    label: 'Стартовая орбита',
    paths: ['/join'],
    position: [3, -320, -265],
    planet: null,
    view: { offset: [0, 1, 11], shift: 4.2, narrowShift: 2.3 },
  },
  {
    // Сюда улетает камера на неизвестных адресах (404)
    id: 'deep',
    label: 'Глубокий космос',
    paths: [],
    position: [0, -390, -330],
    planet: null,
    view: { offset: [0, 0.5, 9], shift: 2 },
  },
];

// Какая станция соответствует адресу страницы
export function stationForPath(pathname) {
  const exact = STATIONS.find((station) => station.paths.includes(pathname));
  if (exact) return exact;
  // /achievements/:id — та же станция, что и список достижений
  const nested = STATIONS.find((station) =>
    station.paths.some((path) => path !== '/' && pathname.startsWith(`${path}/`)),
  );
  return nested ?? STATIONS.find((station) => station.id === 'deep');
}

// Создаёт все планеты и умеет считать, куда поставить камеру
export function createStations(scene) {
  const planets = [];
  const targets = []; // поверхности планет — по ним можно кликнуть

  for (const station of STATIONS) {
    if (!station.planet) continue;
    const planet = createPlanet(station.planet);
    planet.group.position.fromArray(station.position);
    scene.add(planet.group);
    planets.push(planet);
    targets.push(planet.surface);
  }

  const center = new Vector3();
  const view = { position: new Vector3(), target: new Vector3() };

  return {
    targets,
    // Центр станции по её id — нужен, чтобы расставить вокруг неё 3D-объекты
    positionOf(id) {
      return new Vector3().fromArray(STATIONS.find((station) => station.id === id).position);
    },
    // Точка камеры и точка взгляда для текущей страницы.
    // На узком экране (телефон) планета по центру, а камера чуть дальше.
    viewFor(pathname, aspect) {
      const station = stationForPath(pathname);
      const wide = aspect > 1.1;
      const radius = station.planet?.radius ?? 2;
      center.fromArray(station.position);
      view.position.fromArray(station.view.offset).multiplyScalar(wide ? 1 : 1.45).add(center);
      view.target.copy(center);
      if (wide) view.target.x -= station.view.shift;
      else {
        view.target.y -= radius * 0.35;
        view.target.x -= station.view.narrowShift ?? 0; // на телефоне — к правому краю, подальше от текста
      }
      return view;
    },
    update(dt, time) {
      for (const planet of planets) planet.update(dt, time);
    },
    dispose() {
      planets.forEach((planet) => planet.dispose());
    },
  };
}
