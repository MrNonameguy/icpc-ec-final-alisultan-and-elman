import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { TEXTURES } from './assets.js';
import { SUN_DIRECTION } from './space.js';
import { canvasTexture, loadTexture } from './utils.js';

// Атмосфера: мягкий светящийся ореол вокруг планеты.
// Рисуем внутреннюю сторону сферы чуть больше планеты (BackSide):
// у края планеты свечение максимальное и плавно гаснет наружу,
// а на солнечной стороне оно ярче, чем на ночной.
const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-viewPosition.xyz);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    float rim = clamp(-dot(vNormal, vViewDir) * 2.1, 0.0, 1.0);
    float halo = pow(rim, 3.0);
    float daylight = 0.25 + 0.75 * max(dot(vWorldNormal, uSunDirection), 0.0);
    gl_FragColor = vec4(uColor, halo * daylight * uIntensity);
  }
`;

// Fresnel rim light: тонкая оболочка поверх планеты (FrontSide).
// Эффект Френеля — чем более «по касательной» мы смотрим на поверхность,
// тем сильнее она светится. Поэтому у края диска появляется яркий ободок
// цвета атмосферы, а в центре оболочка прозрачна.
const rimFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;
  uniform float uPower;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vWorldNormal;

  void main() {
    float fresnel = pow(1.0 - clamp(dot(vNormal, vViewDir), 0.0, 1.0), uPower);
    float daylight = 0.35 + 0.65 * smoothstep(-0.3, 0.6, dot(vWorldNormal, uSunDirection));
    gl_FragColor = vec4(uColor * (1.0 + fresnel), fresnel * daylight * uIntensity);
  }
`;

// Запасная текстура, если файл не загрузился: полосы с шумом нужных цветов
function fallbackTexture(colors) {
  return canvasTexture(256, 128, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      const color = colors[Math.floor((y / h) * colors.length * 3) % colors.length];
      ctx.fillStyle = color;
      ctx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.12})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 1 + Math.random() * 3);
    }
  });
}

// Кольца Сатурна. Текстура — узкая полоска «изнутри наружу», поэтому
// перестраиваем UV-координаты: u = расстояние от центра кольца.
function createRing(radius) {
  const inner = radius * 1.25;
  const outer = radius * 2.3;
  const geometry = new RingGeometry(inner, outer, 128, 1);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    uv.setXY(i, (point.length() - inner) / (outer - inner), 0.5);
  }

  const material = new MeshStandardMaterial({
    color: '#d8c7a6',
    side: DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    roughness: 1,
  });
  const ring = new Mesh(geometry, material);
  ring.rotation.x = -Math.PI / 2;
  return { ring, material };
}

// Планета: сфера с текстурой NASA, атмосфера и (по желанию) кольца
export function createPlanet({
  texture,
  radius,
  atmosphere,
  rim = 1,
  spin = 0.05,
  tilt = 0,
  ring = false,
  colors,
}) {
  let disposed = false;
  const group = new Group();
  const tilted = new Group(); // наклон оси вращения
  tilted.rotation.z = tilt;
  group.add(tilted);

  const material = new MeshStandardMaterial({ map: fallbackTexture(colors), roughness: 0.92, metalness: 0 });
  const surface = new Mesh(new SphereGeometry(radius, 64, 48), material);
  tilted.add(surface);

  // Подменяем запасную текстуру настоящей, когда файл загрузится
  const swapMap = (target, url) =>
    loadTexture(url).then((map) => {
      if (!map) return;
      if (disposed) {
        map.dispose();
        return;
      }
      target.map?.dispose();
      target.map = map;
      target.color = new Color('#ffffff');
      target.needsUpdate = true;
    });
  swapMap(material, TEXTURES[texture]);

  if (atmosphere) {
    // Яркий ободок по краю диска (Fresnel rim light)
    const rimShell = new Mesh(
      new SphereGeometry(radius * 1.015, 64, 48),
      new ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: rimFragmentShader,
        uniforms: {
          uColor: { value: new Color(atmosphere) },
          uSunDirection: { value: SUN_DIRECTION },
          uIntensity: { value: 1.6 * rim },
          uPower: { value: 3.2 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    group.add(rimShell);

    // Мягкий ореол, который гаснет наружу
    const glow = new Mesh(
      new SphereGeometry(radius * 1.15, 64, 48),
      new ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        uniforms: {
          uColor: { value: new Color(atmosphere) },
          uSunDirection: { value: SUN_DIRECTION },
          uIntensity: { value: 1.4 * rim },
        },
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    group.add(glow);
  }

  if (ring) {
    const { ring: ringMesh, material: ringMaterial } = createRing(radius);
    tilted.add(ringMesh);
    swapMap(ringMaterial, TEXTURES.saturnRing);
  }

  // По клику на планету она ненадолго раскручивается (см. interaction.js)
  const item = { boost: 0 };
  surface.userData.item = item;

  return {
    group,
    surface,
    item,
    update(dt) {
      item.boost = Math.max(0, item.boost - dt * 0.8);
      surface.rotation.y += spin * (1 + item.boost * 25) * dt;
    },
    dispose() {
      disposed = true;
    },
  };
}
