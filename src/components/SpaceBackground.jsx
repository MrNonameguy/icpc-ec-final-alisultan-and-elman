import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ACESFilmicToneMapping, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three';
import { createSpace } from '../three/space.js';
import { createStations } from '../three/stations.js';
import { createDecor } from '../three/decor.js';
import { createInteraction } from '../three/interaction.js';
import { disposeObject, isWebGLAvailable } from '../three/utils.js';
import { playWhoosh } from '../utils/soundEngine.js';
import './SpaceBackground.css';

const BASE_FOV = 50;
const WARP_FOV = 24; // насколько расширяется угол обзора на пике перелёта
const GUIDE_RATE = 2.6; // как быстро «направляющая точка» уходит к цели — даёт плавный разгон
const STIFFNESS = 9; // «жёсткость пружины», которой камера тянется за направляющей точкой
const DAMPING = 2 * Math.sqrt(STIFFNESS) * 0.92; // затухание чуть меньше критического — мягкая остановка без рывка

// Глобальный 3D-фон сайта: полноэкранный <canvas> за всеми страницами.
// При смене вкладки камера ныряет по дуге вниз, к планете следующей ступени каскада.
export default function SpaceBackground() {
  const mountRef = useRef(null);
  const veilRef = useRef(null);
  const { pathname } = useLocation();
  // Адрес храним в ref: анимация читает его каждый кадр без перезапуска сцены
  const pathRef = useRef(pathname);
  const [isSupported] = useState(isWebGLAvailable);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  // Чем ниже прокручена страница, тем темнее фон — длинный текст читается легче.
  // Меняем стиль напрямую, без setState, чтобы не перерисовывать компонент на каждый скролл.
  useEffect(() => {
    const onScroll = () => {
      const progress = Math.min(window.scrollY / window.innerHeight, 1);
      veilRef.current.style.setProperty('--scroll', String(progress));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isSupported) return undefined;

    const mount = mountRef.current;
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pixelRatio = Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2);

    const renderer = new WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance' });
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(BASE_FOV, 1, 0.1, 4000);

    // Каждая «часть» сцены умеет update(dt, time, camera) и dispose()
    const space = createSpace(scene, { pixelRatio, starScale: isMobile ? 0.55 : 1 });
    const stations = createStations(scene);
    const decor = createDecor(scene, stations);
    const interaction = createInteraction({ canvas: renderer.domElement, camera, scene, decor, stations });
    const parts = [space, stations, decor, interaction];

    // Где должна быть камера для текущей страницы
    const getView = (aspect) => stations.viewFor(pathRef.current, aspect);

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Первый кадр — сразу на месте, без перелёта
    const startView = getView(camera.aspect);
    const base = startView.position.clone(); // «тело» камеры, которое тянет пружина
    const velocity = new Vector3(); // скорость тела камеры (ед./с)
    const lookTarget = startView.target.clone();
    const lookVelocity = new Vector3();
    const guide = base.clone(); // направляющая точка: камера летит за ней на пружине
    const guideLook = lookTarget.clone();
    const goal = startView.position.clone(); // куда летим сейчас
    const arc = new Vector3();
    const force = new Vector3();
    let flightDistance = 0; // длина текущего перелёта — нужна, чтобы выгнуть дугу
    camera.position.copy(base);

    // Пружина с затуханием: ускорение = жёсткость × (цель − позиция) − затухание × скорость.
    // Скорость камеры нарастает плавно и плавно гаснет у цели (velocity damping).
    const springStep = (position, vel, target, dt) => {
      force.subVectors(target, position).multiplyScalar(STIFFNESS).addScaledVector(vel, -DAMPING);
      vel.addScaledVector(force, dt);
      position.addScaledVector(vel, dt);
    };

    let frameId = 0;
    let last = performance.now();

    const animate = (now) => {
      frameId = requestAnimationFrame(animate);
      // На странице гонки работает своя 3D-сцена — фон отдыхает
      if (pathRef.current === '/race') return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;

      const view = getView(camera.aspect);
      if (view.position.distanceTo(goal) > 1) {
        // Новая цель — начинается перелёт
        goal.copy(view.position);
        flightDistance = base.distanceTo(goal);
        if (flightDistance > 20 && !reducedMotion) playWhoosh(); // звук гиперпрыжка (если звук включён)
      }

      if (reducedMotion) {
        // Пользователь просил меньше анимации — переносимся сразу
        base.copy(view.position);
        guide.copy(view.position);
        lookTarget.copy(view.target);
        guideLook.copy(view.target);
        velocity.set(0, 0, 0);
      } else {
        // Направляющая точка плавно (экспоненциально) едет к цели, а камера
        // тянется за ней на пружине: разгон мягкий, торможение — с затуханием.
        const follow = 1 - Math.exp(-GUIDE_RATE * dt);
        guide.lerp(view.position, follow);
        guideLook.lerp(view.target, follow);
        // Шагаем по 1/120 с, чтобы пружина была устойчивой при любом FPS
        const steps = Math.ceil(dt / (1 / 120));
        for (let i = 0; i < steps; i++) {
          springStep(base, velocity, guide, dt / steps);
          springStep(lookTarget, lookVelocity, guideLook, dt / steps);
        }
      }

      // Дуга: в середине перелёта камера отходит назад и в сторону,
      // поэтому траектория — не прямая, а плавная кривая «нырка»
      const remaining = base.distanceTo(goal);
      const t = flightDistance > 0 ? Math.min(remaining / flightDistance, 1) : 0;
      const bulge = 4 * t * (1 - t) * flightDistance * 0.22;
      arc.set(0.35, 0.15, 1).normalize().multiplyScalar(bulge);

      camera.position.copy(base).add(arc);
      if (!reducedMotion) camera.position.y += Math.sin(time * 0.35) * 0.35; // лёгкое «дыхание» невесомости
      camera.position.add(interaction.parallax);
      camera.lookAt(lookTarget);

      for (const part of parts) part.update(dt, time, camera);

      // Warp: на пике скорости угол обзора кратковременно расширяется,
      // а звёздная пыль вытягивается в линии (см. space.js)
      const fov = BASE_FOV + space.warp * WARP_FOV;
      camera.fov += (fov - camera.fov) * Math.min(1, dt * 6);
      camera.updateProjectionMatrix();

      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(animate);

    // Очистка при размонтировании: останавливаем цикл, снимаем обработчики,
    // освобождаем геометрии, материалы, текстуры и сам WebGL-контекст
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      parts.forEach((part) => part.dispose());
      disposeObject(scene);
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [isSupported]);

  return (
    <div className={`space-bg ${isSupported ? '' : 'space-bg--static'}`} aria-hidden="true">
      <div ref={mountRef} className="space-bg__canvas" />
      <div ref={veilRef} className="space-bg__veil" />
    </div>
  );
}
