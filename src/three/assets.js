// Список файлов из папки public/, которые точно лежат в проекте.
// Загружаем только то, что перечислено здесь, — поэтому браузер не делает
// запросов к несуществующим файлам и в консоли нет красных ошибок 404.
// Если файл всё же не загрузится, вместо него рисуется запасной вариант.
const base = import.meta.env.BASE_URL;

export const TEXTURES = {
  earth: `${base}textures/earth.jpg`,
  mars: `${base}textures/mars.jpg`,
  moon: `${base}textures/moon.jpg`,
  jupiter: `${base}textures/jupiter.jpg`,
  saturn: `${base}textures/saturn.jpg`,
  saturnRing: `${base}textures/saturn_ring.png`,
};
