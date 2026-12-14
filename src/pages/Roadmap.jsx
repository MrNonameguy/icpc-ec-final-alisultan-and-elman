import { useEffect, useState } from 'react';
import PageHeader from '../components/PageHeader.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import InfoTooltip from '../components/InfoTooltip.jsx';
import RoadmapStep from '../components/RoadmapStep.jsx';
import BigOChecker from '../components/BigOChecker.jsx';
import RatingTable from '../components/RatingTable.jsx';
import { platforms, roadmap } from '../data/roadmap.js';
import { loadFromStorage, saveToStorage } from '../utils/storage.js';
import './Roadmap.css';

const STORAGE_KEY = 'icpc-roadmap-progress';

export default function Roadmap() {
  // Массив id пройденных шагов; начальное значение читаем из localStorage
  const [doneSteps, setDoneSteps] = useState(() => loadFromStorage(STORAGE_KEY, []));

  // Сохраняем прогресс при каждом изменении
  useEffect(() => {
    saveToStorage(STORAGE_KEY, doneSteps);
  }, [doneSteps]);

  function toggleStep(id) {
    setDoneSteps((prev) => (prev.includes(id) ? prev.filter((stepId) => stepId !== id) : [...prev, id]));
  }

  const progress = Math.round((doneSteps.length / roadmap.length) * 100);

  return (
    <>
      <PageHeader
        eyebrow="Roadmap"
        title="Как начать"
        subtitle="Пошаговый план: от первой программы на C++ до командных контестов. Отмечай пройденные шаги — прогресс сохранится в браузере."
      >
        <div className="roadmap-progress">
          {/* Сегментированная шкала: один сегмент — один шаг */}
          <div className="roadmap-progress__segments" aria-hidden="true">
            {roadmap.map((step) => (
              <span key={step.id} className={doneSteps.includes(step.id) ? 'is-done' : ''} />
            ))}
          </div>
          <span className="mono">
            {doneSteps.length}/{roadmap.length} · {progress}%
          </span>
        </div>
      </PageHeader>

      <section className="container">
        <SectionHeading index="01" title="План подготовки" />
        <ol className="roadmap-list">
          {roadmap.map((step, index) => (
            <RoadmapStep
              key={step.id}
              step={step}
              index={index}
              isDone={doneSteps.includes(step.id)}
              onToggle={toggleStep}
            />
          ))}
        </ol>
      </section>

      <section className="container section">
        <SectionHeading
          index="02"
          title="Big-O калькулятор"
          lead="Главный вопрос перед написанием кода: пройдёт ли решение по времени? Двигай ползунок N и смотри, какие асимптотики получат Accepted, а какие — Time Limit Exceeded."
          info={
            <InfoTooltip title="Почему важна сложность">
              <p>
                Проверяющий сервер успевает примерно <b>10⁸ простых операций за 1 секунду</b> (на C++), а лимит времени
                на задачу обычно 1–2 секунды.
              </p>
              <p>Пример при <b>N = 10⁵</b>:</p>
              <ul>
                <li>
                  <b className="tip-ok">O(N log N)</b> ≈ 1,7·10⁶ операций — сотые доли секунды → <b className="tip-ok">Accepted</b>;
                </li>
                <li>
                  <b className="tip-bad">O(N²)</b> = 10¹⁰ операций — около 100 секунд → <b className="tip-bad">Time Limit Exceeded (TLE)</b>.
                </li>
              </ul>
              <p>Поэтому ещё до написания кода смотрят на ограничение N и выбирают алгоритм, который в него уложится.</p>
            </InfoTooltip>
          }
        />
        <BigOChecker />
      </section>

      <section className="container section">
        <SectionHeading index="03" title="Где тренироваться" />
        <div className="platforms">
          {platforms.map((platform) => (
            <a key={platform.id} href={platform.url} target="_blank" rel="noreferrer" className="panel panel--interactive platform">
              <span className="platform__name">{platform.name}</span>
              <span className="platform__text">{platform.description}</span>
              <span className="platform__url mono">{platform.url.replace('https://', '')} ↗</span>
            </a>
          ))}
        </div>
      </section>

      <section className="container section">
        <SectionHeading index="04" title="Рейтинг Codeforces" />
        <RatingTable />
      </section>
    </>
  );
}
