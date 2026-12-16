// =========================================================
// Звук сайта на встроенном Web Audio API — без единого аудиофайла.
// Все звуки синтезируются «на лету» из осцилляторов и шума:
// • фоновый космический эмбиент — тёплый пэд из расстроенных низких
//   осцилляторов, которые проходят через медленно «дышащий» фильтр;
// • короткие эффекты: клик по кнопке, «гиперпрыжок» при перелёте камеры,
//   тик и импульс верного символа в гонке, глухой сигнал ошибки;
// • ракеты: рёв запуска, непрерывный двигатель в гонке с импульсами тяги, «форсаж» за комбо;
// • космическое эхо: DelayNode с обратной связью (feedback GainNode) —
//   каждый повтор тише и глуше предыдущего, как отражение в пустоте.
//
// Браузеры запрещают звук до первого действия пользователя, поэтому
// по умолчанию звук выключен: AudioContext создаётся только по клику
// на переключатель. Выбор запоминается в localStorage; если звук был
// включён раньше, он «проснётся» при первом клике или нажатии клавиши.
// =========================================================

const STORAGE_KEY = 'icpc-sound';
const MUSIC_KEY = 'icpc-sound-music';
const SFX_KEY = 'icpc-sound-sfx';
const DEFAULT_VOLUME = 0.8; // громко «из коробки» — рассчитано на колонки в аудитории
// Во сколько раз шины громче исходных уровней (до 1 → эмбиент ≈ ×2,5, эффекты ≈ ×2,4).
// От перегруза защищает компрессор-лимитер на общем выходе.
const MUSIC_BOOST = 1;
const SFX_BOOST = 2.7;
const listeners = new Set();

let ctx = null;
let master = null; // общая громкость: плавно уводим в 0 при выключении
let sfxBus = null;
let musicBus = null; // громкость фоновой музыки (эмбиента)
let echoSend = null; // вход линии эха: сюда эффекты отправляют часть сигнала
let ambient = null; // узлы фонового пэда
let enabled = false;
let noiseBuffer = null;
let musicVolume = readVolume(MUSIC_KEY);
let sfxVolume = readVolume(SFX_KEY);

// Громкость 0…1 из localStorage (по умолчанию DEFAULT_VOLUME)
function readVolume(key) {
  try {
    const value = Number.parseFloat(window.localStorage.getItem(key));
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

function saveVolume(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // localStorage недоступен (приватный режим) — громкость просто не запомнится
  }
}

function readPreference() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
}

function savePreference(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off');
  } catch {
    /* приватный режим — просто не запоминаем */
  }
}

function getAudioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

// Был ли на странице настоящий жест пользователя (клик, тап, клавиша)?
// Без него браузер не даст запустить звук и напишет предупреждение в консоль
function hasUserGesture() {
  return !navigator.userActivation || navigator.userActivation.hasBeenActive;
}

export function isSoundSupported() {
  return Boolean(getAudioContextClass());
}

// Создаём контекст и общую цепочку: эффекты и эмбиент → master → динамики
function ensureContext() {
  if (ctx) return ctx;
  const AudioContextClass = getAudioContextClass();
  if (!AudioContextClass) return null;
  ctx = new AudioContextClass();
  master = ctx.createGain();
  master.gain.value = 0;
  // Компрессор-лимитер на выходе: громкие пики мягко прижимаются, звук не «хрипит»
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 8;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  master.connect(limiter).connect(ctx.destination);
  sfxBus = ctx.createGain();
  sfxBus.gain.value = sfxVolume * SFX_BOOST;
  sfxBus.connect(master);
  musicBus = ctx.createGain();
  musicBus.gain.value = musicVolume * MUSIC_BOOST;
  musicBus.connect(master);

  // Космическое эхо: задержка → фильтр → обратно в задержку через feedback.
  // Фильтр в петле срезает верха, поэтому каждый следующий повтор глуше.
  echoSend = ctx.createGain();
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = 0.34;
  const damping = ctx.createBiquadFilter();
  damping.type = 'lowpass';
  damping.frequency.value = 2200;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.42; // < 1, иначе эхо не затухнет
  const echoReturn = ctx.createGain();
  echoReturn.gain.value = 0.55;
  echoSend.connect(delay);
  delay.connect(damping);
  damping.connect(feedback).connect(delay);
  damping.connect(echoReturn).connect(sfxBus); // эхо — часть эффектов, громкость общая с SFX

  // Секунда белого шума — из неё делаются «whoosh» и щелчки
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return ctx;
}

// ---------- Фоновый эмбиент ----------
// Аккорд A1–E2–A2–C#3 (ля мажор без терции внизу звучит «просторно»):
// по два слегка расстроенных осциллятора на ноту дают мягкое биение,
// низкочастотный фильтр с медленным LFO заставляет звук «дышать».
function startAmbient() {
  if (ambient) return;
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.setValueAtTime(0, now);
  out.gain.linearRampToValueAtTime(0.4, now + 4); // медленное появление (было 0.16 — слишком тихо для аудитории)

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.Q.value = 0.7;
  filter.connect(out);
  out.connect(musicBus);

  // LFO: раз в ~14 секунд фильтр приоткрывается и закрывается
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 260;
  lfo.connect(lfoDepth).connect(filter.frequency);
  lfo.start(now);

  const voices = [];
  const notes = [55, 82.41, 110, 138.59];
  notes.forEach((frequency, index) => {
    for (const detune of [-7, 7]) {
      const osc = ctx.createOscillator();
      osc.type = index === 0 ? 'sine' : 'sawtooth';
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      const gain = ctx.createGain();
      gain.gain.value = index === 0 ? 0.5 : 0.11 / (index + 0.5);
      osc.connect(gain).connect(filter);
      osc.start(now);
      voices.push(osc);
    }
  });

  ambient = { out, voices, lfo };
}

function stopAmbient() {
  if (!ambient) return;
  const { out, voices, lfo } = ambient;
  const now = ctx.currentTime;
  out.gain.cancelScheduledValues(now);
  out.gain.setTargetAtTime(0, now, 0.4);
  [...voices, lfo].forEach((node) => node.stop(now + 2));
  ambient = null;
}

// ---------- Вкл / выкл ----------
export function setSoundEnabled(value) {
  if (value === enabled) return;
  if (value) {
    if (!hasUserGesture() || !ensureContext()) return;
    ctx.resume?.();
    enabled = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(1, ctx.currentTime, 0.15);
    startAmbient();
  } else {
    enabled = false;
    if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      stopAmbient();
    }
  }
  savePreference(enabled);
  listeners.forEach((listener) => listener());
}

// ---------- Громкость музыки и эффектов (0…1) ----------
// Плавно (за ~50 мс) меняем усиление шины, чтобы не было щелчков
function applyVolume(bus, value) {
  if (!ctx || !bus) return;
  bus.gain.cancelScheduledValues(ctx.currentTime);
  bus.gain.setTargetAtTime(value, ctx.currentTime, 0.05);
}

export function setMusicVolume(value) {
  musicVolume = Math.min(1, Math.max(0, Number(value) || 0));
  applyVolume(musicBus, musicVolume * MUSIC_BOOST);
  saveVolume(MUSIC_KEY, musicVolume);
  listeners.forEach((listener) => listener());
}

export function setSfxVolume(value) {
  sfxVolume = Math.min(1, Math.max(0, Number(value) || 0));
  applyVolume(sfxBus, sfxVolume * SFX_BOOST);
  saveVolume(SFX_KEY, sfxVolume);
  listeners.forEach((listener) => listener());
}

export function getMusicVolume() {
  return musicVolume;
}

export function getSfxVolume() {
  return sfxVolume;
}

export function toggleSound() {
  setSoundEnabled(!enabled);
}

export function isSoundEnabled() {
  return enabled;
}

// Подписка для React (useSyncExternalStore)
export function subscribeSound(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Звук был включён в прошлый визит — включаем его при первом действии пользователя
export function armSoundFromPreference() {
  if (!readPreference() || !isSoundSupported()) return () => {};
  const wake = () => {
    cleanup();
    setSoundEnabled(true);
  };
  const cleanup = () => {
    window.removeEventListener('pointerdown', wake, true);
    window.removeEventListener('keydown', wake, true);
  };
  window.addEventListener('pointerdown', wake, true);
  window.addEventListener('keydown', wake, true);
  return cleanup;
}

// ---------- Эффекты ----------
// Подключаем звук к выходу эффектов; echo (0…1) — какая доля уходит в эхо
function output(node, echo = 0) {
  node.connect(sfxBus);
  if (echo > 0) {
    const send = ctx.createGain();
    send.gain.value = echo;
    node.connect(send).connect(echoSend);
  }
}

// Короткий тон с огибающей: быстрая атака, экспоненциальное затухание
function tone({ type = 'sine', from, to = from, duration, volume, delay = 0, echo = 0 }) {
  if (!enabled || ctx.state !== 'running') return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  output(gain, echo);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

// Шум через полосовой фильтр, частота которого «едет» — основа whoosh
function noiseSweep({ from, to, duration, volume, q = 1.2, echo = 0 }) {
  if (!enabled || ctx.state !== 'running') return;
  const start = ctx.currentTime;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration * 0.55);
  filter.frequency.exponentialRampToValueAtTime(from * 1.2, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain);
  output(gain, echo);
  source.start(start);
  source.stop(start + duration + 0.05);
}

// Клик по кнопке или вкладке: лёгкий «футуристичный» блип
export function playClick() {
  tone({ type: 'triangle', from: 1400, to: 700, duration: 0.07, volume: 0.09, echo: 0.35 });
  tone({ type: 'sine', from: 2800, to: 2200, duration: 0.04, volume: 0.03, delay: 0.01, echo: 0.2 });
}

// Гиперпрыжок: шум, проносящийся вверх по частоте, и низкий «гул» двигателя
export function playWhoosh() {
  noiseSweep({ from: 180, to: 2600, duration: 1.4, volume: 0.22, echo: 0.5 });
  tone({ type: 'sine', from: 70, to: 140, duration: 1.2, volume: 0.12, echo: 0.25 });
}

// Верный символ в гонке: короткий щелчок + импульс ускорения
export function playKey() {
  tone({ type: 'square', from: 1800, to: 1200, duration: 0.025, volume: 0.025, echo: 0.1 });
  tone({ type: 'sine', from: 160, to: 320, duration: 0.09, volume: 0.06 });
}

// Ошибка в гонке: глухой низкий «бум»
export function playError() {
  tone({ type: 'sawtooth', from: 140, to: 70, duration: 0.16, volume: 0.06, echo: 0.15 });
}

// ---------- Ракеты ----------
// Запуск: нарастающий рёв (шум, у которого фильтр «открывается») и низкий подъём тона
export function playLaunch() {
  noiseSweep({ from: 90, to: 900, duration: 1.7, volume: 0.32, q: 0.8, echo: 0.45 });
  tone({ type: 'sawtooth', from: 45, to: 110, duration: 1.5, volume: 0.06, echo: 0.3 });
  tone({ type: 'sine', from: 60, to: 170, duration: 1.6, volume: 0.13 });
}

// Комбо в гонке: вспышка тяги и восходящее арпеджио (мажорное трезвучие)
export function playCombo() {
  noiseSweep({ from: 300, to: 3200, duration: 0.55, volume: 0.16, echo: 0.5 });
  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    tone({ type: 'triangle', from: frequency, to: frequency * 1.01, duration: 0.14, volume: 0.06, delay: index * 0.07, echo: 0.45 });
  });
}

// Двигатель ракеты на время заезда: непрерывный шум + низкий гул через фильтр.
// thrust() — импульс тяги: фильтр и громкость подскакивают и плавно возвращаются.
// Возвращает объект { thrust, stop }; если звук выключен — «пустышку».
export function startEngine() {
  if (!enabled || ctx.state !== 'running') return { thrust() {}, stop() {} };
  const now = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const rumble = ctx.createOscillator();
  rumble.type = 'sawtooth';
  rumble.frequency.value = 42;
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0.05;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 260;
  filter.Q.value = 1.4;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.09, now + 0.6);
  noise.connect(filter);
  rumble.connect(rumbleGain).connect(filter);
  filter.connect(gain);
  output(gain, 0.25);
  noise.start(now);
  rumble.start(now);

  // Мгновенно поднять параметр (не выше max) и дать ему плавно вернуться к base
  const kick = (param, add, max, base, time) => {
    const t = ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(Math.min(param.value + add, max), t);
    param.setTargetAtTime(base, t + 0.03, time);
  };

  let stopped = false;
  return {
    thrust() {
      if (stopped) return;
      kick(filter.frequency, 220, 2000, 260, 0.4);
      kick(gain.gain, 0.02, 0.16, 0.09, 0.5);
      kick(rumble.frequency, 4, 90, 42, 0.6);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.setTargetAtTime(0, t, 0.25);
      noise.stop(t + 1.5);
      rumble.stop(t + 1.5);
    },
  };
}

// Клик по любой кнопке или ссылке сайта → playClick (один слушатель на весь документ)
export function installClickSounds() {
  const onClick = (event) => {
    if (event.target.closest?.('a, button, [role="button"]')) playClick();
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
