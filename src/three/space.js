import {
  AdditiveBlending,
  AmbientLight,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  LineSegments,
  Mesh,
  Points,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
} from 'three';
import { glowTexture } from './utils.js';

// Откуда светит «солнце» — общее направление для света и блика
export const SUN_DIRECTION = new Vector3(-0.55, 0.35, 0.75).normalize();

// =========================================================
// 1. Небо: процедурная туманность на GLSL
// Вместо фотографии — шейдер, который для каждого пикселя неба
// считает 3D-шум (Simplex + fBm) по направлению взгляда.
// Отсюда облака газа (тёмно-синий → индиго → фиолетовый → бирюзовый),
// тёмные пылевые прожилки и мерцающие звёзды разного размера.
// =========================================================

// 3D Simplex noise — классическая реализация Ian McEwan, Stefan Gustavson
// (Ashima Arts, лицензия MIT: github.com/ashima/webgl-noise)
const simplexNoise = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
      i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    vec4 m = max(0.5 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 105.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  // fBm: сумма октав шума — каждая следующая вдвое мельче и вдвое слабее
  float fbm(vec3 p) {
    float sum = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += amp * snoise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 5.3);
      amp *= 0.5;
    }
    return sum;
  }
`;

const skyVertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position; // сфера стоит в позиции камеры, поэтому position — направление взгляда
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec3 vDir;

  ${simplexNoise}

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  // Слой звёзд: небо делится на ячейки, в редких ячейках «зажигается» звезда
  // со своим размером, оттенком и частотой мерцания
  vec3 starLayer(vec3 dir, float scale, float density, float size) {
    vec3 p = dir * scale;
    vec3 cell = floor(p);
    float h = hash(cell);
    if (h > density) return vec3(0.0);
    vec3 local = fract(p) - 0.5;
    vec3 offset = (vec3(hash(cell + 1.3), hash(cell + 2.7), hash(cell + 4.1)) - 0.5) * 0.3;
    float d = length(local - offset);
    float rnd = h / density;
    float radius = size * (0.35 + rnd * 0.9);
    float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + hash(cell + 7.1) * 3.0) + rnd * 40.0);
    float core = smoothstep(radius, 0.0, d);
    float halo = exp(-d * d / (radius * radius * 1.8)) * 0.3;
    // Плавно гасим всё у границы ячейки — иначе ореол обрезается квадратом
    vec3 a = abs(local);
    float edge = 1.0 - smoothstep(0.3, 0.48, max(a.x, max(a.y, a.z)));
    vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.88, 0.72), hash(cell + 9.4));
    return tint * (core + halo) * twinkle * edge;
  }

  void main() {
    vec3 dir = normalize(vDir);
    float t = uTime * 0.006; // туманность «дышит» очень медленно

    // Два масштаба шума: крупные облака и детали внутри них
    float clouds = fbm(dir * 1.7 + vec3(0.0, t, 0.0));
    float detail = fbm(dir * 3.6 + clouds * 0.9 + vec3(t, 0.0, -t));
    float tealMask = fbm(dir * 2.4 - vec3(5.0, t, 2.0));
    float dust = fbm(dir * 6.0 + vec3(3.0));

    // Полоса «Млечного Пути»: газ гуще вдоль большого круга неба
    float band = exp(-pow(dot(dir, normalize(vec3(0.35, 1.0, 0.25))) * 2.6, 2.0));

    vec3 deepBlue = vec3(0.008, 0.016, 0.05);
    vec3 indigo = vec3(0.11, 0.07, 0.34);
    vec3 violet = vec3(0.38, 0.12, 0.5);
    vec3 teal = vec3(0.03, 0.42, 0.5);

    vec3 color = deepBlue;
    float gas = smoothstep(-0.25, 0.65, clouds) * (0.45 + 0.75 * band);
    color = mix(color, indigo, gas * 0.85);
    color = mix(color, violet, smoothstep(0.1, 0.8, detail) * gas * 0.75);
    color = mix(color, teal, smoothstep(0.25, 0.85, tealMask) * gas * 0.6);
    // Тёмные пылевые прожилки поверх газа
    color *= 1.0 - smoothstep(0.05, 0.55, dust) * gas * 0.55;
    color *= uIntensity;

    // Звёзды: много мелких, меньше средних и редкие крупные с ореолом
    color += starLayer(dir, 260.0, 0.06, 0.16) * 0.7;
    color += starLayer(dir, 120.0, 0.04, 0.2) * (0.8 + band * 0.4);
    color += starLayer(dir, 48.0, 0.02, 0.22) * 1.4;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function createNebulaSky(intensity) {
  const material = new ShaderMaterial({
    vertexShader: skyVertexShader,
    fragmentShader: skyFragmentShader,
    uniforms: { uTime: { value: 0 }, uIntensity: { value: intensity } },
    side: BackSide,
    depthWrite: false,
  });
  const sky = new Mesh(new SphereGeometry(1500, 64, 32), material);
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  return sky;
}

// =========================================================
// 2. Звёзды-точки вокруг сцены: дают глубину при движении камеры
// =========================================================
const STAR_LAYERS = [
  { count: 900, size: 1.1, minRadius: 500, maxRadius: 900 },
  { count: 380, size: 1.8, minRadius: 420, maxRadius: 800 },
  { count: 90, size: 2.8, minRadius: 400, maxRadius: 700 },
];

const STAR_COLORS = [new Color('#ffffff'), new Color('#cfe3ff'), new Color('#ffe9c7'), new Color('#bfe9ff')];

// Шейдер мерцающих звёзд: у каждой звезды своя фаза мерцания
const starVertexShader = /* glsl */ `
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = 0.55 + 0.45 * sin(uTime * (0.6 + aPhase) + aPhase * 6.2831);
    gl_PointSize = uSize * uPixelRatio * (0.7 + aPhase * 0.6);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
  }
`;

function createStarLayer({ count, size, minRadius, maxRadius }, pixelRatio) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // Случайная точка в сферическом слое между minRadius и maxRadius
    const direction = new Vector3().randomDirection();
    const radius = minRadius + Math.random() * (maxRadius - minRadius);
    direction.multiplyScalar(radius).toArray(positions, i * 3);
    STAR_COLORS[i % STAR_COLORS.length].toArray(colors, i * 3);
    phases[i] = Math.random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));

  const material = new ShaderMaterial({
    vertexShader: starVertexShader,
    fragmentShader: starFragmentShader,
    uniforms: { uTime: { value: 0 }, uSize: { value: size }, uPixelRatio: { value: pixelRatio } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  return new Points(geometry, material);
}

// =========================================================
// 3. Warp-эффект: звёздная пыль вокруг камеры, которая при быстром
// полёте вытягивается в светящиеся линии вдоль вектора скорости.
// Каждая линия — два вершины в одной точке; «хвост» сдвигается
// в вершинном шейдере назад на скорость × время экспозиции.
// =========================================================
const warpVertexShader = /* glsl */ `
  attribute float aTail;
  attribute float aSeed;
  uniform vec3 uCamera;
  uniform vec3 uVelocity;
  uniform float uBox;
  uniform float uWarp;
  varying float vAlpha;

  void main() {
    // Частицы «заворачиваются» в куб вокруг камеры — пыль бесконечна
    vec3 p = mod(position - uCamera + uBox * 0.5, uBox) - uBox * 0.5 + uCamera;
    p -= uVelocity * aTail * (0.07 + aSeed * 0.07);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float dist = length(mv.xyz);
    vAlpha = uWarp * mix(1.0, 0.0, aTail) * smoothstep(uBox * 0.5, uBox * 0.18, dist) * smoothstep(1.5, 8.0, dist);
    gl_Position = projectionMatrix * mv;
  }
`;

const warpFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor, vAlpha);
  }
`;

function createWarpStreaks(count, box) {
  const positions = new Float32Array(count * 6);
  const tails = new Float32Array(count * 2);
  const seeds = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * box;
    const y = (Math.random() - 0.5) * box;
    const z = (Math.random() - 0.5) * box;
    const seed = Math.random();
    positions.set([x, y, z, x, y, z], i * 6);
    tails.set([0, 1], i * 2);
    seeds.set([seed, seed], i * 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aTail', new BufferAttribute(tails, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));

  const material = new ShaderMaterial({
    vertexShader: warpVertexShader,
    fragmentShader: warpFragmentShader,
    uniforms: {
      uCamera: { value: new Vector3() },
      uVelocity: { value: new Vector3() },
      uBox: { value: box },
      uWarp: { value: 0 },
      uColor: { value: new Color('#bfeaff') },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false; // позиции считаются в шейдере
  return lines;
}

// Базовый космос: небо-шейдер, звёзды, warp-пыль, туман, солнце.
// warpRange — при какой скорости камеры (ед./с) линии появляются и становятся максимальными.
export function createSpace(
  scene,
  { pixelRatio = 1, starScale = 1, skyIntensity = 1, warpCount = 500, warpRange = [10, 70] } = {},
) {
  const root = new Group();
  scene.add(root);

  scene.background = new Color('#02040a');
  scene.fog = new FogExp2('#02040a', 0.0014);

  const sky = createNebulaSky(skyIntensity);
  root.add(sky);

  const starLayers = STAR_LAYERS.map((layer) =>
    createStarLayer({ ...layer, count: Math.round(layer.count * starScale) }, pixelRatio),
  );
  starLayers.forEach((layer) => root.add(layer));

  const warp = createWarpStreaks(Math.round(warpCount * starScale), 220);
  root.add(warp);

  // Свет: тёплое направленное «солнце» + слабый холодный заполняющий
  const sunLight = new DirectionalLight('#fff3e0', 2.8);
  sunLight.position.copy(SUN_DIRECTION).multiplyScalar(100);
  root.add(sunLight, new AmbientLight('#3a4a6e', 0.35));

  // Яркий блик солнца далеко на небе
  const sun = new Sprite(
    new SpriteMaterial({
      map: glowTexture('255, 236, 200'),
      blending: AdditiveBlending,
      depthWrite: false,
      fog: false,
      transparent: true,
    }),
  );
  sun.scale.setScalar(320);
  root.add(sun);

  // Скорость камеры считаем сами — по смещению между кадрами
  const prevCamera = new Vector3();
  const velocity = new Vector3();
  const frameVelocity = new Vector3();
  let hasPrev = false;
  let warpAmount = 0;

  return {
    update(dt, time, camera) {
      // Небо и солнце «едут» вместе с камерой — они бесконечно далеко
      sky.position.copy(camera.position);
      sun.position.copy(camera.position).addScaledVector(SUN_DIRECTION, 1300);
      sky.material.uniforms.uTime.value = time;
      for (const layer of starLayers) layer.material.uniforms.uTime.value = time;

      if (hasPrev && dt > 0) {
        frameVelocity.subVectors(camera.position, prevCamera);
        // Мгновенный перенос камеры (без анимации) — это не полёт, линии не рисуем
        if (frameVelocity.length() > 40) frameVelocity.set(0, 0, 0);
        else frameVelocity.divideScalar(dt);
        velocity.lerp(frameVelocity, 1 - Math.exp(-10 * dt)); // сглаживаем рывки
      }
      prevCamera.copy(camera.position);
      hasPrev = true;

      const speed = velocity.length();
      const [from, to] = warpRange;
      const target = Math.min(1, Math.max(0, (speed - from) / (to - from)));
      warpAmount += (target - warpAmount) * (1 - Math.exp(-8 * dt));
      const uniforms = warp.material.uniforms;
      uniforms.uCamera.value.copy(camera.position);
      uniforms.uVelocity.value.copy(velocity);
      uniforms.uWarp.value = warpAmount;
    },
    // 0…1 — насколько сильно сейчас «варп» (пригодится для FOV и вибрации)
    get warp() {
      return warpAmount;
    },
    dispose() {},
  };
}
