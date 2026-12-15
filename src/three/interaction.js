import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, PointsMaterial, Raycaster, Vector2, Vector3 } from 'three';
import { playClick, playLaunch } from '../utils/soundEngine.js';
import { damp, glowTexture } from './utils.js';

const BURST_SIZE = 90; // сколько искр во вспышке
const BURST_LIFE = 1.2; // секунд

// Интерактив фона: параллакс от мыши и клики по планетам и 3D-объектам.
// Клик ловит сам <canvas> — он лежит под контентом, но в «просветах»
// между панелями (у обёрток стоит pointer-events: none) клик доходит до него.
export function createInteraction({ canvas, camera, scene, decor, stations }) {
  const targets = [...stations.targets, ...decor.targets];
  const raycaster = new Raycaster();
  const pointer = new Vector2();
  const parallaxTarget = new Vector2();
  const parallax = new Vector3();
  const sparkTexture = glowTexture('170, 240, 255');
  const bursts = [];

  // Координаты курсора в системе Three.js: от -1 до 1 по обеим осям
  const setPointer = (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
  };

  // Какой объект под курсором (поднимаемся от детали к самому объекту)
  const pick = () => {
    raycaster.setFromCamera(pointer, camera);
    const [hit] = raycaster.intersectObjects(targets, true);
    if (!hit) return null;
    let object = hit.object;
    while (object && !object.userData.item) object = object.parent;
    return object ? { item: object.userData.item, point: hit.point } : null;
  };

  // Вспышка частиц: искры разлетаются из точки клика и гаснут
  const spawnBurst = (point) => {
    const positions = new Float32Array(BURST_SIZE * 3);
    const velocities = [];
    for (let i = 0; i < BURST_SIZE; i++) {
      point.toArray(positions, i * 3);
      velocities.push(new Vector3().randomDirection().multiplyScalar(2 + Math.random() * 5));
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    const points = new Points(
      geometry,
      new PointsMaterial({
        size: 0.45,
        map: sparkTexture,
        color: '#bff6ff',
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    scene.add(points);
    bursts.push({ points, velocities, life: 0 });
  };

  const onWindowMove = (event) => {
    if (event.pointerType === 'touch') return; // на телефоне параллакс не нужен
    parallaxTarget.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  };

  const onCanvasMove = (event) => {
    setPointer(event);
    canvas.style.cursor = pick() ? 'pointer' : '';
  };

  const onCanvasClick = (event) => {
    setPointer(event);
    const hit = pick();
    if (!hit) return;
    hit.item.boost = 1; // объект ускоряется: планета раскручивается, ракета «взлетает»
    if (hit.item.sound === 'launch') playLaunch(); // ракета на /join «запускает двигатель»
    else playClick();
    spawnBurst(hit.point);
  };

  window.addEventListener('pointermove', onWindowMove);
  canvas.addEventListener('pointermove', onCanvasMove);
  canvas.addEventListener('click', onCanvasClick);

  const removeBurst = (burst) => {
    scene.remove(burst.points);
    burst.points.geometry.dispose();
    burst.points.material.dispose();
  };

  return {
    parallax, // смещение камеры, которое прибавляет SpaceBackground
    update(dt) {
      parallax.x = damp(parallax.x, parallaxTarget.x * 1.2, 2.5, dt);
      parallax.y = damp(parallax.y, -parallaxTarget.y * 0.8, 2.5, dt);

      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i];
        burst.life += dt;
        const position = burst.points.geometry.attributes.position;
        burst.velocities.forEach((velocity, index) => {
          velocity.multiplyScalar(0.96);
          position.setXYZ(
            index,
            position.getX(index) + velocity.x * dt,
            position.getY(index) + velocity.y * dt,
            position.getZ(index) + velocity.z * dt,
          );
        });
        position.needsUpdate = true;
        burst.points.material.opacity = 1 - burst.life / BURST_LIFE;
        if (burst.life >= BURST_LIFE) {
          removeBurst(burst);
          bursts.splice(i, 1);
        }
      }
    },
    dispose() {
      window.removeEventListener('pointermove', onWindowMove);
      canvas.removeEventListener('pointermove', onCanvasMove);
      canvas.removeEventListener('click', onCanvasClick);
      bursts.forEach(removeBurst);
      sparkTexture.dispose();
    },
  };
}
