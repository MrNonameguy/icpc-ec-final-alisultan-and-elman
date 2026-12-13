import { Vector3 } from 'three';
import { buildGraph, buildRocket } from './procedural.js';
import { damp } from './utils.js';

// 3D-объекты возле станций. Их сознательно немного — только те,
// что связаны со смыслом страницы:
// • «План» (Юпитер) — светящийся граф с волной обхода в ширину;
// • «Вступить» (стартовая орбита) — ракета, готовая к запуску.
// offset — положение относительно центра станции (x — вправо, y — вверх, z — к камере).
export function createDecor(scene, stations) {
  const items = [];
  const add = (object, stationId, offset, options = {}) => {
    const item = {
      object,
      center: stations.positionOf(stationId),
      offset: new Vector3(...offset),
      spin: options.spin ?? [0, 0.3, 0],
      bob: options.bob ?? 0.25,
      phase: Math.random() * Math.PI * 2,
      lift: options.lift ?? 0, // насколько объект «подпрыгивает» от клика
      boost: 0, // «импульс» от клика: ускоряет вращение и анимацию
      sound: options.sound, // какой звук играть при клике ('launch' — запуск ракеты)
    };
    if (options.scale) object.scale.setScalar(options.scale);
    if (options.rotation) object.rotation.set(...options.rotation);
    object.userData.item = item;
    scene.add(object);
    items.push(item);
    return item;
  };

  // Юпитер: граф алгоритмов над планетой
  add(buildGraph(), 'jupiter', [9, 7.5, 6], { spin: [0, 0.15, 0], scale: 0.9 });

  // Стартовая орбита: ракета из примитивов (та же модель, что и в гонке), висит над формой справа
  add(buildRocket(), 'launch', [0, 2.2, 0], { spin: [0, 0.3, 0], rotation: [0, 0, -0.18], bob: 0.18, lift: 2.5, scale: 0.75, sound: 'launch' });

  return {
    items,
    // Объекты, по которым можно кликнуть
    targets: items.map((item) => item.object),
    update(dt, time) {
      for (const item of items) {
        const { object, center, offset } = item;
        item.boost = damp(item.boost, 0, 1.2, dt);
        const speedUp = 1 + item.boost * 6;

        object.position.copy(center).add(offset);
        object.position.y += Math.sin(time * 0.8 + item.phase) * item.bob + item.boost * item.lift;

        object.rotation.x += item.spin[0] * speedUp * dt;
        object.rotation.y += item.spin[1] * speedUp * dt;
        object.rotation.z += item.spin[2] * speedUp * dt;
        object.userData.tick?.(dt, time, item.boost);
      }
    },
    dispose() {},
  };
}
