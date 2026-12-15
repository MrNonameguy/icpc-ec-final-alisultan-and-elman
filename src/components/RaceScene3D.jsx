import { useEffect, useRef, useState } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PointLight,
  Points,
  Quaternion,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { createSpace } from '../three/space.js';
import { buildRocket } from '../three/procedural.js';
import { canvasTexture, disposeObject, isWebGLAvailable } from '../three/utils.js';
import './RaceScene3D.css';

// ---------- Параметры трассы ----------
export const TRACK_LENGTH = 420; // длина трассы в условных единицах
const LANES = [
  [-1.8, 0],
  [-4.6, 1.3],
  [1.8, 0.8],
  [4.6, -0.8],
]; // [x, y] коридоров: игрок — первый
const GATE_STEP = 60; // световые ворота через каждые 60 единиц
const ASTEROIDS = 170;
const TRAIL_SIZE = 160; // частиц в шлейфе одной ракеты
const IMPULSE = 7; // насколько разгоняет ракету один верный символ
const STIFFNESS = 9; // пружина «ракета → позиция по прогрессу»
const DAMPING = 5.2;

// Табличка с именем над ракетой
function makeLabel(text, color) {
  return canvasTexture(256, 64, (ctx, w, h) => {
    ctx.fillStyle = 'rgba(5, 9, 20, 0.8)';
    ctx.fillRect(0, 8, w, h - 16);
    ctx.fillStyle = color;
    ctx.fillRect(0, 8, 6, h - 16);
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2 + 3, h / 2 + 1);
  });
}

// ---------- Шлейф частиц за соплом ----------
// Кольцевой буфер: новые частицы записываются поверх самых старых.
// Шейдер делает частицу меньше и прозрачнее с возрастом.
const trailVertexShader = /* glsl */ `
  attribute float aAge;
  uniform float uLife;
  uniform float uSize;
  uniform float uPixelRatio;
  varying float vFade;
  void main() {
    float t = clamp(aAge / uLife, 0.0, 1.0);
    vFade = 1.0 - t;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * uPixelRatio * (1.0 - t * 0.6) * (30.0 / max(-mv.z, 0.1));
    gl_Position = projectionMatrix * mv;
  }
`;

const trailFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5 || vFade <= 0.0) discard;
    vec3 color = mix(uColor, vec3(1.0, 0.95, 0.85), vFade * vFade); // у сопла почти белое
    gl_FragColor = vec4(color, smoothstep(0.5, 0.0, d) * vFade * 0.9);
  }
`;

function createTrail(color, pixelRatio) {
  const positions = new Float32Array(TRAIL_SIZE * 3);
  const ages = new Float32Array(TRAIL_SIZE).fill(99); // 99 — «погасшая» частица
  const velocities = new Float32Array(TRAIL_SIZE * 3);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute('aAge', new BufferAttribute(ages, 1).setUsage(DynamicDrawUsage));
  const material = new ShaderMaterial({
    vertexShader: trailVertexShader,
    fragmentShader: trailFragmentShader,
    uniforms: {
      uColor: { value: new Color(color) },
      uLife: { value: 0.9 },
      uSize: { value: 5 },
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false; // частицы двигаются сами, границы геометрии не пересчитываем
  let head = 0;
  let carry = 0;

  return {
    points,
    // rate — частиц в секунду, from — точка сопла в мире
    update(dt, from, rate) {
      carry += rate * dt;
      while (carry >= 1) {
        carry -= 1;
        positions[head * 3] = from.x + (Math.random() - 0.5) * 0.25;
        positions[head * 3 + 1] = from.y + (Math.random() - 0.5) * 0.25;
        positions[head * 3 + 2] = from.z + Math.random() * 0.3;
        velocities[head * 3] = (Math.random() - 0.5) * 1.2;
        velocities[head * 3 + 1] = (Math.random() - 0.5) * 1.2;
        velocities[head * 3 + 2] = 4 + Math.random() * 3; // назад, против движения
        ages[head] = 0;
        head = (head + 1) % TRAIL_SIZE;
      }
      for (let i = 0; i < TRAIL_SIZE; i++) {
        if (ages[i] > 5) continue;
        ages[i] += dt;
        positions[i * 3] += velocities[i * 3] * dt;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.aAge.needsUpdate = true;
    },
  };
}

// ---------- Астероид: икосаэдр с «вмятинами» ----------
// Вершины сдвигаем по псевдослучайному шуму от их координат —
// одинаковые вершины соседних граней сдвигаются одинаково, щелей нет.
function createAsteroidGeometry() {
  const geometry = new IcosahedronGeometry(1, 2);
  const position = geometry.attributes.position;
  const point = new Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i);
    const n = Math.sin(point.x * 4.1 + point.y * 2.3) * Math.cos(point.z * 3.7 - point.x * 1.3) + Math.sin(point.y * 6.2) * 0.4;
    point.multiplyScalar(1 + n * 0.18);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

// ---------- Световые ворота ----------
function createGate(z, color, radius = 8.5) {
  const group = new Group();
  group.position.set(0, 0.2, z);
  const core = new Mesh(
    new TorusGeometry(radius, 0.09, 8, 96),
    new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false }),
  );
  const glow = new Mesh(
    new TorusGeometry(radius, 0.45, 12, 96),
    new MeshBasicMaterial({ color, transparent: true, opacity: 0.35, blending: AdditiveBlending, depthWrite: false }),
  );
  group.add(core, glow);
  return { group, glow, z, flash: 0, passed: false };
}

// 3D-сцена гонки на Three.js. racers — [{ id, name, color, progress (0…1) }],
// первый элемент — игрок. speed (0…1) — насколько быстро печатает игрок,
// errorTick — счётчик ошибок (камера вздрагивает),
// boostTick — счётчик верных символов (ракета игрока получает импульс).
export default function RaceScene3D({ racers, speed, errorTick, boostTick = 0, children }) {
  const mountRef = useRef(null);
  const liveRef = useRef({ racers, speed, shake: 0, impulses: 0 }); // актуальные данные для анимации
  const [isSupported] = useState(isWebGLAvailable);

  // После каждого рендера передаём свежие пропсы в цикл анимации (без пересоздания сцены)
  useEffect(() => {
    liveRef.current.racers = racers;
    liveRef.current.speed = speed;
  });

  // Ошибка игрока → встряска камеры
  useEffect(() => {
    if (errorTick > 0) liveRef.current.shake = 1;
  }, [errorTick]);

  // Верный символ → импульс ускорения (применяется в ближайшем кадре)
  useEffect(() => {
    if (boostTick > 0) liveRef.current.impulses += 1;
  }, [boostTick]);

  // Сцена создаётся один раз при монтировании и полностью очищается при уходе со страницы
  useEffect(() => {
    if (!isSupported) return undefined;
    const mount = mountRef.current;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);

    // ---------- Рендерер, сцена, камера ----------
    const renderer = new WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(60, 1, 0.1, 4000);
    camera.position.set(0, 3, 10);

    // Тот же космос, что и на фоне сайта: туманность-шейдер и warp-линии
    const space = createSpace(scene, {
      pixelRatio,
      starScale: isMobile ? 0.5 : 0.8,
      warpCount: 700,
      warpRange: [3, 22],
    });
    scene.fog.density = 0.0045; // дальние астероиды растворяются в темноте

    // Подсветка ракеты игрока цветом её колец
    const playerLight = new PointLight('#6ff3ff', 18, 14, 1.6);
    scene.add(playerLight);

    // ---------- Ракеты ----------
    const rockets = liveRef.current.racers.map((racer, index) => {
      const [x, y] = LANES[index % LANES.length];
      const model = buildRocket({ accent: racer.color, flameColor: index === 0 ? '#6ff3ff' : '#ff8a3a' });
      model.rotation.x = -Math.PI / 2; // нос смотрит вдоль −Z — туда, куда летим
      model.scale.setScalar(0.8);
      const holder = new Group();
      holder.position.set(x, y, 0);
      holder.add(model);

      const label = new Sprite(
        new SpriteMaterial({ map: makeLabel(racer.name, racer.color), depthWrite: false, transparent: true }),
      );
      label.position.set(0, 1.5, 0);
      label.scale.set(2.8, 0.7, 1);
      holder.add(label);
      scene.add(holder);

      const trail = createTrail(index === 0 ? '#6ff3ff' : racer.color, pixelRatio);
      scene.add(trail.points);
      return { holder, model, trail, x, y, velocity: 0, boost: 0, nozzle: new Vector3() };
    });

    // ---------- Световые ворота и финиш ----------
    const gates = [];
    for (let z = -GATE_STEP; z > -TRACK_LENGTH; z -= GATE_STEP) {
      const gate = createGate(z, gates.length % 2 ? '#a78bfa' : '#6ff3ff');
      scene.add(gate.group);
      gates.push(gate);
    }
    const finish = createGate(-TRACK_LENGTH, '#ffb347', 9.5);
    scene.add(finish.group);
    gates.push(finish);
    const finishLabel = new Sprite(
      new SpriteMaterial({
        map: canvasTexture(512, 96, (ctx, w, h) => {
          ctx.fillStyle = '#ffb347';
          ctx.font = 'bold 64px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('FINISH', w / 2, h / 2);
        }),
        transparent: true,
        depthWrite: false,
      }),
    );
    finishLabel.position.set(0, 11.5, -TRACK_LENGTH);
    finishLabel.scale.set(10, 1.9, 1);
    scene.add(finishLabel);

    // ---------- Астероидное поле (один InstancedMesh — один вызов отрисовки) ----------
    const asteroidMaterial = new MeshStandardMaterial({ color: '#6d6a72', roughness: 0.95, metalness: 0.05, flatShading: true });
    const asteroids = new InstancedMesh(createAsteroidGeometry(), asteroidMaterial, ASTEROIDS);
    const asteroidData = [];
    const dummy = new Object3D();
    for (let i = 0; i < ASTEROIDS; i++) {
      // Кольцо вокруг оси трассы: ближе 15 единиц камни не подлетают
      const angle = Math.random() * Math.PI * 2;
      const distance = 15 + Math.random() ** 1.5 * 36;
      asteroidData.push({
        position: new Vector3(Math.cos(angle) * distance, Math.sin(angle) * distance * 0.7, 40 - Math.random() * (TRACK_LENGTH + 140)),
        scale: 0.5 + Math.random() ** 2 * 3.2,
        axis: new Vector3().randomDirection(),
        spin: (Math.random() - 0.5) * 0.8,
        quaternion: new Quaternion().random(),
      });
    }
    scene.add(asteroids);
    const turn = new Quaternion();
    const updateAsteroids = (dt) => {
      asteroidData.forEach((rock, i) => {
        turn.setFromAxisAngle(rock.axis, rock.spin * dt);
        rock.quaternion.premultiply(turn);
        dummy.position.copy(rock.position);
        dummy.quaternion.copy(rock.quaternion);
        dummy.scale.setScalar(rock.scale);
        dummy.updateMatrix();
        asteroids.setMatrixAt(i, dummy.matrix);
      });
      asteroids.instanceMatrix.needsUpdate = true;
    };
    updateAsteroids(0);

    // ---------- Размер холста под контейнер ----------
    function resize() {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(mount);
    else window.addEventListener('resize', resize);

    // ---------- Цикл анимации ----------
    let frameId = 0;
    let lastTime = performance.now();
    let smoothSpeed = 0;
    let fov = 60;
    const lookAt = new Vector3();

    function animate(now) {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const time = now / 1000;
      const live = liveRef.current;

      // Импульсы от верных символов: мгновенная добавка скорости ракете игрока
      if (live.impulses > 0) {
        rockets[0].velocity -= IMPULSE * Math.min(live.impulses, 4);
        rockets[0].boost = Math.min(1, rockets[0].boost + 0.35 * live.impulses);
        live.impulses = 0;
      }

      // Ракеты: пружина тянет к позиции по прогрессу, скорость затухает
      live.racers.forEach((racer, index) => {
        const rocket = rockets[index];
        if (!rocket) return;
        const position = rocket.holder.position;
        const targetZ = -racer.progress * TRACK_LENGTH;
        if (targetZ - position.z > 30) {
          // Новый заезд: прогресс обнулился — возвращаем ракету на старт
          position.z = targetZ;
          rocket.velocity = 0;
        }
        const accel = STIFFNESS * (targetZ - position.z) - DAMPING * rocket.velocity;
        rocket.velocity = Math.min(0, rocket.velocity + accel * dt); // ракета никогда не летит назад
        position.z = Math.max(position.z + rocket.velocity * dt, targetZ - 2.5); // и не уносится далеко вперёд
        const forward = -rocket.velocity;

        if (index > 0) rocket.boost = Math.max(rocket.boost, Math.min(1, forward / 12)); // у ботов пламя от скорости
        rocket.boost = Math.max(0, rocket.boost - dt * 1.6);
        position.x = rocket.x + Math.sin(time * 0.9 + index * 2) * 0.25;
        position.y = rocket.y + Math.sin(time * 1.3 + index) * 0.2;
        rocket.model.rotation.y = Math.sin(time * 0.7 + index) * 0.12; // лёгкий крен вокруг оси полёта
        rocket.model.userData.tick(dt, time, Math.min(1, rocket.boost + forward / 20));

        // Шлейф выходит из сопла: оно позади ракеты (+Z)
        rocket.nozzle.set(position.x, position.y, position.z + 1.35);
        rocket.trail.update(dt, rocket.nozzle, 40 + forward * 14);
      });

      // Ворота вспыхивают, когда ракета игрока пролетает сквозь них
      const player = rockets[0].holder.position;
      for (const gate of gates) {
        if (!gate.passed && player.z < gate.z) {
          gate.passed = true;
          gate.flash = 1;
        }
        if (gate.passed && player.z > gate.z + 1) gate.passed = false; // новый заезд
        gate.flash = Math.max(0, gate.flash - dt * 1.5);
        gate.glow.material.opacity = 0.3 + gate.flash * 0.6 + Math.sin(time * 3 + gate.z) * 0.05;
        gate.group.scale.setScalar(1 + gate.flash * 0.25);
        gate.group.rotation.z += dt * 0.2;
      }
      updateAsteroids(dt);

      // Камера от третьего лица: чем быстрее печать, тем дальше камера и шире угол обзора
      smoothSpeed += (live.speed - smoothSpeed) * Math.min(1, dt * 2);
      const targetFov = 58 + smoothSpeed * 18 + rockets[0].boost * 6;
      fov += (targetFov - fov) * Math.min(1, dt * 4);
      camera.fov = fov;
      camera.updateProjectionMatrix();

      // Встряска при ошибке затухает примерно за полсекунды
      live.shake = Math.max(0, live.shake - dt * 2.2);
      const shakeX = (Math.random() - 0.5) * live.shake * 0.7;
      const shakeY = (Math.random() - 0.5) * live.shake * 0.5;
      const idleSway = Math.sin(time * 0.6) * 0.5;

      camera.position.set(
        player.x * 0.5 + shakeX + idleSway,
        player.y + 3.1 + smoothSpeed * 0.8 + shakeY,
        player.z + 11 + smoothSpeed * 4,
      );
      lookAt.set(player.x * 0.3, player.y + 0.6, player.z - 14);
      camera.lookAt(lookAt);
      playerLight.position.set(player.x, player.y + 1.5, player.z + 1.5);

      space.update(dt, time, camera);
      renderer.render(scene, camera);
    }
    frameId = requestAnimationFrame(animate);

    // ---------- Очистка: без неё остаются «висящие» WebGL-контексты и утечки памяти ----------
    return () => {
      cancelAnimationFrame(frameId);
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', resize);
      space.dispose();
      asteroids.dispose();
      disposeObject(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [isSupported]);

  return (
    <div className="scene3d">
      <div ref={mountRef} className="scene3d__canvas" />
      {!isSupported && (
        <p className="scene3d__fallback mono">
          WebGL недоступен в этом браузере — 3D-сцена отключена, гонка идёт по индикаторам ниже.
        </p>
      )}
      {/* HUD поверх сцены передаётся снаружи */}
      <div className="scene3d__hud">{children}</div>
    </div>
  );
}
