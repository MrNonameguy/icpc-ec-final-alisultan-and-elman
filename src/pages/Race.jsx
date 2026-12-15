import { useEffect, useRef, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import InfoTooltip from '../components/InfoTooltip.jsx';
import FilterButtons from '../components/FilterButtons.jsx';
import RaceScene3D from '../components/RaceScene3D.jsx';
import CodeDisplay from '../components/CodeDisplay.jsx';
import RaceRecords from '../components/RaceRecords.jsx';
import { raceSnippets } from '../data/raceSnippets.js';
import { countTypeable, createRun, isFinished, startRun, typedCount, typeKey } from '../utils/typingEngine.js';
import { loadFromStorage, saveToStorage } from '../utils/storage.js';
import { playCombo, playError, playKey, playLaunch, startEngine } from '../utils/soundEngine.js';
import './Race.css';

const RECORDS_KEY = 'icpc-race-records';
const TICK_MS = 100; // как часто обновляем ботов и таймер
const PLAYER_COLOR = '#6ff3ff';
const FAST_WPM = 80; // при такой скорости камера отъезжает максимально
const COMBO_STEP = 15; // каждые 15 верных символов подряд — «форсаж»

const LANGUAGE_OPTIONS = [
  { value: 'cpp', label: 'C++' },
  { value: 'python', label: 'Python' },
];

// Скорость ботов (слов в минуту) для каждого уровня сложности
const DIFFICULTIES = {
  easy: { label: 'Лёгкий', wpm: [16, 22, 28] },
  normal: { label: 'Средний', wpm: [26, 34, 42] },
  hard: { label: 'Сложный', wpm: [40, 50, 60] },
};
const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTIES).map(([value, item]) => ({ value, label: item.label }));

const BOTS = [
  { id: 'bot-dijkstra', name: 'DIJKSTRA', color: '#ff4d5e' },
  { id: 'bot-fenwick', name: 'FENWICK', color: '#ffb020' },
  { id: 'bot-knuth', name: 'KNUTH', color: '#9d8cff' },
];

// Клавиша → символ кода. null — клавиша не участвует в наборе
function keyToChar(event) {
  if (event.key === 'Enter') return '\n';
  if (event.key === 'Tab') return '\t';
  return event.key.length === 1 ? event.key : null;
}

// WPM: по стандарту одно «слово» = 5 нажатий
function calcWpm(keys, ms) {
  return ms > 0 ? Math.round(keys / 5 / (ms / 60000)) : 0;
}

function calcAccuracy({ keys, errors }) {
  return keys === 0 ? 100 : Math.round(((keys - errors) / keys) * 100);
}

function formatTime(ms) {
  return `${(ms / 1000).toFixed(1)} c`;
}

export default function Race() {
  const [language, setLanguage] = useState('cpp');
  const [difficulty, setDifficulty] = useState('normal');
  const [status, setStatus] = useState('idle'); // 'idle' | 'countdown' | 'racing' | 'finished'
  const [countdown, setCountdown] = useState(3);
  const [snippet, setSnippet] = useState(raceSnippets.cpp[0]);
  const [run, setRun] = useState(createRun); // состояние набора: pos, keys, errors, correctKeys, wrong
  const [errorTick, setErrorTick] = useState(0); // растёт при каждой ошибке → встряска камеры
  const [boostTick, setBoostTick] = useState(0); // растёт при каждом верном символе → импульс ракеты
  const [combo, setCombo] = useState(0); // последнее достигнутое комбо (для надписи в HUD)
  const comboRef = useRef(0); // верные символы подряд без ошибки
  const engineRef = useRef(null); // звук двигателя на время заезда
  const [elapsed, setElapsed] = useState(0);
  const [bots, setBots] = useState([]);
  const [result, setResult] = useState(null);
  const [records, setRecords] = useState(() => loadFromStorage(RECORDS_KEY, []));
  const [layoutWarning, setLayoutWarning] = useState(false); // нажата кириллица — подсказка про раскладку

  // useRef хранит значения между рендерами, не вызывая перерисовку.
  // Обработчик клавиатуры читает свежие данные отсюда, а не из старого замыкания.
  const startTimeRef = useRef(0);
  const runRef = useRef(run);
  const liveRef = useRef({ bots, records });
  liveRef.current = { bots, records };

  const code = snippet.code;
  const typeable = countTypeable(code); // сколько символов реально печатать

  // ---------- Обратный отсчёт 3-2-1 ----------
  useEffect(() => {
    if (status !== 'countdown') return;
    const timeoutId = setTimeout(() => {
      if (countdown > 1) {
        setCountdown(countdown - 1);
      } else {
        startTimeRef.current = Date.now();
        playLaunch(); // рёв двигателя на старте
        setStatus('racing');
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [status, countdown]);

  // ---------- Звук двигателя: работает, пока идёт заезд ----------
  useEffect(() => {
    if (status !== 'racing') return undefined;
    const engine = startEngine();
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [status]);

  // ---------- Игровой цикл: таймер и движение ботов ----------
  useEffect(() => {
    if (status !== 'racing') return;
    const intervalId = setInterval(() => {
      const now = Date.now() - startTimeRef.current;
      setElapsed(now);
      setBots((prevBots) =>
        prevBots.map((bot) => {
          if (bot.progress >= 1) return bot;
          // Нажатий за тик при скорости bot.wpm (± случайный разброс 40%)
          const keysPerTick = ((bot.wpm * 5) / 60000) * TICK_MS * (0.6 + Math.random() * 0.8);
          const progress = Math.min(1, bot.progress + keysPerTick / typeable);
          return { ...bot, progress, finishTime: progress >= 1 ? now : null };
        }),
      );
    }, TICK_MS);
    return () => clearInterval(intervalId);
  }, [status, typeable]);

  // ---------- Глобальный ввод с клавиатуры (без <input> и <textarea>) ----------
  useEffect(() => {
    if (status !== 'racing') return undefined;
    // Кнопка «Старт» могла остаться в фокусе — пробел не должен её «нажимать»
    document.activeElement?.blur?.();

    function finishRace(finalRun) {
      const timeMs = Date.now() - startTimeRef.current;
      const wpm = calcWpm(finalRun.correctKeys, timeMs);
      const accuracy = calcAccuracy(finalRun);
      const { bots: currentBots, records: currentRecords } = liveRef.current;
      const place = 1 + currentBots.filter((bot) => bot.progress >= 1).length; // сколько ботов уже финишировали
      const bestBefore = currentRecords.length > 0 ? currentRecords[0].wpm : 0;

      const record = { id: Date.now(), wpm, accuracy, place, language, date: new Date().toISOString() };
      const nextRecords = [...currentRecords, record].sort((a, b) => b.wpm - a.wpm).slice(0, 10); // 10 лучших

      setRecords(nextRecords);
      saveToStorage(RECORDS_KEY, nextRecords);
      setResult({ ...record, timeMs, isBest: wpm > bestBefore });
      setElapsed(timeMs);
      setStatus('finished');
    }

    function handleKeyDown(event) {
      // Сочетания с Ctrl/Cmd/Alt (копировать, обновить страницу…) не трогаем.
      // AltGr на европейских раскладках приходит как Ctrl+Alt — его пропускаем как символ.
      const altGraph = event.getModifierState?.('AltGraph');
      if ((event.ctrlKey || event.metaKey || event.altKey) && !altGraph) return;

      if (event.key === 'Backspace') {
        event.preventDefault(); // исправлять нечего: ошибка не сдвигает курсор
        return;
      }
      const ch = keyToChar(event);
      if (ch === null || event.isComposing) return;
      event.preventDefault(); // пробел не прокручивает страницу, Tab не уводит фокус
      if (event.repeat) return; // зажатая клавиша не должна «строчить» ошибками

      setLayoutWarning(/[а-яё]/i.test(ch));
      const step = typeKey(runRef.current, ch, code);
      if (step.event === 'ignored') return;
      runRef.current = step.run;
      setRun(step.run);
      if (step.event === 'correct') {
        setBoostTick((tick) => tick + 1);
        playKey(); // щелчок + импульс ускорения
        engineRef.current?.thrust(); // двигатель на мгновение ревёт громче
        comboRef.current += 1;
        if (comboRef.current % COMBO_STEP === 0) {
          playCombo();
          setCombo(comboRef.current);
        }
      } else {
        setErrorTick((tick) => tick + 1);
        playError();
        comboRef.current = 0; // ошибка сбрасывает серию
        setCombo(0);
      }
      if (isFinished(step.run, code)) finishRace(step.run);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, code, language]);

  function startRace() {
    // Случайный фрагмент кода (по возможности не тот же, что был)
    const list = raceSnippets[language];
    const candidates = list.length > 1 ? list.filter((item) => item.id !== snippet.id) : list;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    const fresh = startRun(next.code);
    setSnippet(next);
    runRef.current = fresh;
    setRun(fresh);
    setElapsed(0);
    setResult(null);
    setLayoutWarning(false);
    comboRef.current = 0;
    setCombo(0);
    setBots(BOTS.map((bot, i) => ({ ...bot, wpm: DIFFICULTIES[difficulty].wpm[i], progress: 0, finishTime: null })));
    setCountdown(3);
    setStatus('countdown');
  }

  function stopRace() {
    const fresh = createRun();
    runRef.current = fresh;
    setStatus('idle');
    setRun(fresh);
    setBots([]);
    setElapsed(0);
  }

  function clearRecords() {
    setRecords([]);
    saveToStorage(RECORDS_KEY, []);
  }

  // ---------- Значения для отображения ----------
  const playerProgress = typedCount(code, run.pos) / typeable;
  const isActive = status === 'countdown' || status === 'racing';
  const liveWpm = status === 'finished' && result ? result.wpm : calcWpm(run.correctKeys, elapsed);

  const shownBots = bots.length > 0 ? bots : BOTS.map((bot) => ({ ...bot, progress: 0 }));
  const racers = [
    { id: 'player', name: 'ТЫ', color: PLAYER_COLOR, progress: playerProgress, isPlayer: true },
    ...shownBots,
  ];
  const standings = [...racers].sort((a, b) => b.progress - a.progress);
  const allBotsFinished = status === 'racing' && bots.every((bot) => bot.progress >= 1);

  let hint = '';
  if (status === 'idle') hint = '› выбери язык и сложность, затем нажми «Старт» (нужна физическая клавиатура)';
  else if (status === 'countdown') hint = '› приготовься… ввод начнётся сразу после отсчёта';
  else if (status === 'finished') hint = '› заезд окончен — нажми «Ещё заезд»';
  else if (layoutWarning) hint = '› похоже, включена русская раскладка — переключись на EN';
  else if (allBotsFinished) hint = '› все боты финишировали — но долети до конца!';
  else if (run.wrong) hint = '› ошибка! нажми верную клавишу — подсвеченный символ ждёт тебя';
  else hint = '› печатай прямо сейчас: Enter, отступы и Backspace не нужны';

  return (
    <>
      <PageHeader
        eyebrow="Бонус · мини-игра · Three.js"
        title="Космическая гонка ракет"
        subtitle="Твоя ракета против трёх ботов среди астероидов и световых ворот. Печатай настоящий код на C++ или Python — каждый верный символ даёт ракете импульс. Enter и отступы печатать не нужно: в конце строки курсор сам перепрыгивает на следующую."
      >
        <div className="race__why">
          <InfoTooltip title="Зачем тренажёр печати кода">
            <p>
              На ICPC у команды из <b>трёх человек — всего один компьютер</b>. Пока один набирает решение, остальные
              думают над задачами на бумаге и ждут своей очереди.
            </p>
            <p>
              Чем быстрее и <b>без опечаток</b> набран код, тем раньше компьютер свободен для следующей задачи. А
              опечатка — это долгая отладка или неверная посылка (+20 штрафных минут).
            </p>
            <p>За пятичасовой контест сэкономленные минуты нередко решают, чьё место выше.</p>
          </InfoTooltip>
          <span className="mono">зачем печатать код на скорость?</span>
        </div>
      </PageHeader>

      <section className="container race">
        {!isActive && (
          <div className="race__settings">
            <div>
              <p className="race__label mono">язык</p>
              <FilterButtons label="Язык кода" options={LANGUAGE_OPTIONS} value={language} onChange={setLanguage} />
            </div>
            <div>
              <p className="race__label mono">боты</p>
              <FilterButtons label="Сложность" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={setDifficulty} />
            </div>
            <button type="button" className="btn btn--primary race__start" onClick={startRace}>
              {status === 'finished' ? '↻ Ещё заезд' : '▶ Старт'}
            </button>
          </div>
        )}

        <RaceScene3D
          racers={racers}
          speed={Math.min(1, liveWpm / FAST_WPM)}
          errorTick={errorTick}
          boostTick={boostTick}
        >
          {/* ---------- HUD ---------- */}
          <ol className="hud-standings mono">
            {standings.map((racer, index) => (
              <li key={racer.id} className={racer.isPlayer ? 'is-player' : ''}>
                <span className="hud-standings__pos">P{index + 1}</span>
                <i style={{ background: racer.color }} />
                <span className="hud-standings__name">{racer.name}</span>
                <span className="hud-standings__pct">{Math.round(racer.progress * 100)}%</span>
              </li>
            ))}
          </ol>

          <div className="hud-speed mono">
            <span className="hud-speed__value">{liveWpm}</span>
            <span className="hud-speed__unit">WPM</span>
            <span className="hud-speed__sub">
              {calcAccuracy(run)}% · {formatTime(elapsed)}
            </span>
          </div>

          {status === 'countdown' && <div className="hud-center hud-center--count mono">{countdown}</div>}
          {status === 'racing' && combo > 0 && (
            <div key={combo} className="hud-combo mono" aria-hidden="true">
              комбо ×{combo}
            </div>
          )}
          {status === 'finished' && result && (
            <div className="hud-center hud-center--result" role="status">
              <span className="mono hud-center__kicker">{result.place === 1 ? 'victory' : 'finish'}</span>
              <span className="hud-center__place">P{result.place}</span>
              <span className="mono hud-center__stats">
                {result.wpm} WPM · {result.accuracy}% · {formatTime(result.timeMs)}
                {result.isBest && <strong> · новый рекорд!</strong>}
              </span>
            </div>
          )}

          <div className="hud-minimap" aria-hidden="true">
            {racers.map((racer) => (
              <span
                key={racer.id}
                className={`hud-minimap__dot ${racer.isPlayer ? 'is-player' : ''}`}
                style={{ left: `${racer.progress * 100}%`, background: racer.color }}
              />
            ))}
          </div>
        </RaceScene3D>

        <div className={`race__editor ${status === 'racing' ? 'race__editor--live' : ''}`}>
          <div className="race__editor-bar">
            <span className="mono">{language === 'cpp' ? 'solution.cpp' : 'solution.py'}</span>
            <span className="race__snippet muted">{snippet.title}</span>
            {isActive && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={stopRace}>
                Сдаться
              </button>
            )}
          </div>

          <CodeDisplay code={code} pos={run.pos} wrong={run.wrong} active={status === 'racing'} />

          <p className={`race__hint mono ${allBotsFinished || layoutWarning ? 'race__hint--warn' : ''}`}>{hint}</p>
        </div>

        <div className="race__records panel">
          <p className="kicker">Рекорды</p>
          <RaceRecords records={records} onClear={clearRecords} />
        </div>
      </section>
    </>
  );
}
