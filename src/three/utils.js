import { CanvasTexture, SRGBColorSpace, TextureLoader } from 'three';

// Есть ли в браузере WebGL. В тестовой среде (jsdom) и на очень старых
// устройствах его нет — тогда сайт показывает обычный CSS-фон.
export function isWebGLAvailable() {
  try {
    if (typeof window === 'undefined' || !window.WebGLRenderingContext) return false;
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

// Плавное приближение значения к цели, не зависящее от FPS.
// lambda — «жёсткость»: чем больше, тем быстрее догоняем цель.
export function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

// Текстура, нарисованная на <canvas>. Так делаем свечения, экраны и
// запасные текстуры планет — без лишних файлов.
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const textureLoader = new TextureLoader();

// Загружает картинку-текстуру. Никогда не бросает ошибку: если файла нет
// или он повреждён, Promise вернёт null, и вызывающий код оставит запасной вид.
export function loadTexture(url) {
  return new Promise((resolve) => {
    textureLoader.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        resolve(texture);
      },
      undefined,
      () => resolve(null),
    );
  });
}

// Мягкое круглое свечение (для солнца, пламени, вспышек)
export function glowTexture(color = '255, 255, 255') {
  return canvasTexture(128, 128, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, `rgba(${color}, 1)`);
    gradient.addColorStop(0.25, `rgba(${color}, 0.55)`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  });
}

// Освобождаем видеопамять: у каждого объекта сцены удаляем геометрию,
// материалы и все их текстуры. Без этого при уходе со страницы
// WebGL-ресурсы остались бы в памяти.
export function disposeObject(root) {
  root.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!material) continue;
      for (const value of Object.values(material)) {
        if (value && value.isTexture) value.dispose();
      }
      if (material.uniforms) {
        for (const uniform of Object.values(material.uniforms)) {
          if (uniform.value && uniform.value.isTexture) uniform.value.dispose();
        }
      }
      material.dispose();
    }
  });
}
