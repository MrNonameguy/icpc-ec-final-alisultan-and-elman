import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Shape,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector2,
} from 'three';
import { glowTexture } from './utils.js';

// 3D-модели, собранные из примитивов Three.js. Их всего две:
// светящийся граф (страница «План») и ракета (страница «Вступить» и гонка).
// Внутреннюю анимацию модель кладёт в userData.tick(dt, time, boost).

const metal = (color, extra = {}) => new MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.4, ...extra });
const neon = (color, intensity = 1.6) =>
  new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

// ---------------------------------------------------------
// Граф алгоритмов: светящиеся вершины и рёбра. По графу бежит «волна BFS» —
// вершины загораются в порядке обхода в ширину от вершины 0.
// ---------------------------------------------------------
const GRAPH_NODES = [
  [0, 0, 0],
  [1.6, 0.8, 0.4],
  [1.4, -1.1, -0.3],
  [-1.5, 0.9, 0.2],
  [-1.3, -1, 0.6],
  [3, 0, -0.4],
  [2.9, 1.9, 0.3],
  [-2.8, -0.2, -0.5],
  [0.2, 2, -0.6],
  [0.4, -2.1, 0.5],
  [-0.6, 0.4, 1.6],
];
const GRAPH_EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [2, 5], [3, 7], [4, 7], [3, 8], [1, 8], [2, 9], [4, 9], [0, 10], [3, 10],
];

function bfsLevels() {
  const level = Array(GRAPH_NODES.length).fill(-1);
  level[0] = 0;
  const queue = [0];
  while (queue.length) {
    const v = queue.shift();
    for (const [a, b] of GRAPH_EDGES) {
      const u = a === v ? b : b === v ? a : -1;
      if (u >= 0 && level[u] < 0) {
        level[u] = level[v] + 1;
        queue.push(u);
      }
    }
  }
  return level;
}

export function buildGraph() {
  const group = new Group();
  const levels = bfsLevels();
  const maxLevel = Math.max(...levels);
  const base = new Color('#2b5d8a');
  const lit = new Color('#6ff3ff');
  const haloTexture = glowTexture('111, 243, 255');

  const nodes = GRAPH_NODES.map((position) => {
    const node = new Mesh(new SphereGeometry(0.22, 20, 14), neon('#2b5d8a', 1));
    node.position.fromArray(position);
    // Ореол вокруг вершины: разгорается, когда до неё доходит волна
    const halo = new Sprite(
      new SpriteMaterial({ map: haloTexture, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.2 }),
    );
    halo.scale.setScalar(1.3);
    node.add(halo);
    group.add(node);
    return { node, halo };
  });

  const linePositions = [];
  for (const [a, b] of GRAPH_EDGES) linePositions.push(...GRAPH_NODES[a], ...GRAPH_NODES[b]);
  const edgesGeometry = new BufferGeometry();
  edgesGeometry.setAttribute('position', new Float32BufferAttribute(linePositions, 3));
  const edges = new LineSegments(
    edgesGeometry,
    new LineBasicMaterial({ color: '#6ff3ff', transparent: true, opacity: 0.5, blending: AdditiveBlending }),
  );
  group.add(edges);

  group.userData.tick = (dt, time, boost) => {
    // Текущий «фронт» волны: 0, 1, 2, ... затем пауза и заново
    const wave = (time * (0.9 + boost * 4)) % (maxLevel + 2.5);
    nodes.forEach(({ node, halo }, i) => {
      const heat = Math.max(0, 1 - Math.abs(wave - levels[i]));
      node.material.emissive.copy(base).lerp(lit, heat);
      node.material.color.copy(node.material.emissive);
      node.scale.setScalar(1 + heat * 0.5);
      halo.material.opacity = 0.18 + heat * 0.8;
    });
    edges.material.opacity = 0.4 + Math.sin(time * 2) * 0.1 + boost * 0.4;
  };
  return group;
}

// ---------------------------------------------------------
// Пламя двигателя: два конуса и свечение, «дрожит» каждый кадр
// ---------------------------------------------------------
export function buildFlame(scale = 1, color = '#ff7a1a') {
  const flame = new Group();
  const outer = new Mesh(
    new ConeGeometry(0.32, 1.6, 20, 1, true),
    new MeshBasicMaterial({ color, transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false }),
  );
  const inner = new Mesh(
    new ConeGeometry(0.16, 1, 16, 1, true),
    new MeshBasicMaterial({ color: '#fff1d0', transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false }),
  );
  outer.rotation.x = Math.PI; // остриём вниз
  inner.rotation.x = Math.PI;
  outer.position.y = -0.8;
  inner.position.y = -0.5;
  const tint = new Color(color);
  const glow = new Sprite(
    new SpriteMaterial({
      map: glowTexture(`${Math.round(tint.r * 255)}, ${Math.round(tint.g * 255)}, ${Math.round(tint.b * 255)}`),
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.setScalar(1.8);
  glow.position.y = -0.3;
  flame.add(outer, inner, glow);
  flame.scale.setScalar(scale);

  flame.userData.tick = (dt, time, boost) => {
    const pulse = 1 + Math.sin(time * 30) * 0.08 + Math.random() * 0.08;
    flame.scale.set(scale * (1 + boost * 0.4), scale * pulse * (1 + boost * 1.8), scale * (1 + boost * 0.4));
  };
  return flame;
}

// ---------------------------------------------------------
// Ракета: обтекаемый корпус (тело вращения), светящиеся кольца
// цвета команды, стреловидные стабилизаторы, иллюминатор и сопло.
// Смотрит носом вверх (+Y).
// ---------------------------------------------------------
export function buildRocket({ accent = '#6ff3ff', body = '#e9edf4', flameColor = '#ff8a3a' } = {}) {
  const group = new Group();
  const hull = metal(body, { metalness: 0.35, roughness: 0.32 });
  const dark = metal('#1b2230', { metalness: 0.7, roughness: 0.35 });
  const glowing = neon(accent, 1.25);

  // Корпус — профиль «огива»: плавно сужается к носу
  const profile = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = -1.2 + t * 3.1;
    const radius = t < 0.55 ? 0.46 + Math.sin(t * Math.PI) * 0.04 : 0.48 * Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2));
    profile.push(new Vector2(Math.max(radius, 0.001), y));
  }
  group.add(new Mesh(new LatheGeometry(profile, 40), hull));

  // Тёмный обтекатель носа и светящиеся кольца
  const tip = new Mesh(new ConeGeometry(0.2, 0.42, 32), dark);
  tip.position.y = 1.72;
  group.add(tip);
  for (const y of [0.95, -0.55]) {
    const ring = new Mesh(new TorusGeometry(0.475, 0.035, 10, 48), glowing);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    group.add(ring);
  }

  // Четыре стреловидных стабилизатора (плоская фигура с толщиной)
  const finShape = new Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(0.55, -0.45);
  finShape.lineTo(0.55, -0.75);
  finShape.lineTo(0, -0.55);
  finShape.closePath();
  const finGeometry = new ExtrudeGeometry(finShape, { depth: 0.05, bevelEnabled: false });
  finGeometry.translate(0, 0, -0.025);
  for (let i = 0; i < 4; i++) {
    const fin = new Mesh(finGeometry, i % 2 ? dark : glowing);
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    fin.position.set(Math.cos(angle) * 0.42, -0.5, Math.sin(angle) * 0.42);
    fin.rotation.y = -angle;
    group.add(fin);
  }

  // Иллюминатор
  const porthole = new Mesh(new SphereGeometry(0.15, 16, 12), neon('#bff6ff', 1.4));
  porthole.position.set(0, 0.45, 0.44);
  porthole.scale.z = 0.4;
  group.add(porthole);
  const frame = new Mesh(new TorusGeometry(0.16, 0.03, 8, 24), dark);
  frame.position.copy(porthole.position);
  group.add(frame);

  // Сопло и пламя
  const nozzle = new Mesh(new CylinderGeometry(0.24, 0.34, 0.32, 24, 1, true), metal('#3a404c', { side: DoubleSide }));
  nozzle.position.y = -1.35;
  group.add(nozzle);

  const flame = buildFlame(0.9, flameColor);
  flame.position.y = -1.5;
  group.add(flame);
  group.userData.flame = flame;
  group.userData.tick = (dt, time, boost) => flame.userData.tick(dt, time, boost);
  return group;
}
