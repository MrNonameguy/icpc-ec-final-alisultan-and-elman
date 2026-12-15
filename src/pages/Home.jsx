import { Link } from 'react-router-dom';
import CountdownTimer from '../components/CountdownTimer.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import InfoTooltip from '../components/InfoTooltip.jsx';
import Scoreboard from '../components/Scoreboard.jsx';
import { nextContest, schedule } from '../data/schedule.js';
import { teams } from '../data/teams.js';
import { achievements } from '../data/achievements.js';
import { icpcRules, seasonPath } from '../data/icpc.js';
import './Home.css';

// Оглавление сайта
const SECTIONS = [
  { to: '/teams', title: 'Команды', text: 'Составы, роли и профиль навыков' },
  { to: '/training', title: 'Тренировки', text: 'Сетка занятий по уровням' },
  { to: '/achievements', title: 'Достижения', text: 'Результаты и разборы с кодом' },
  { to: '/roadmap', title: 'Как начать', text: 'План, Big-O калькулятор, рейтинг' },
  { to: '/race', title: 'Гонка ракет 3D', text: 'Космическая гонка на скорость печати кода' },
  { to: '/join', title: 'Вступить', text: 'Заявка в клуб' },
];

export default function Home() {
  // Цифры считаются из данных, а не пишутся вручную
  const stats = [
    { value: teams.length, label: 'команды' },
    { value: schedule.length, label: 'занятий / нед' },
    { value: achievements.length, label: 'разборов' },
  ];

  return (
    <>
      {/* ---------- Первый экран ---------- */}
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content rise">
            <span className="kicker">Клуб спортивного программирования</span>
            <h1 className="hero__title">
              ICPC
              <span className="hero__title-sub">Инженерный колледж</span>
            </h1>
            <p className="hero__lead">
              Тренируемся решать алгоритмические задачи в команде из трёх человек и готовимся к сезону{' '}
              <strong>ICPC NERC Kyrgyzstan</strong> — отборочному и региональному контестам в Бишкеке.
            </p>
            <div className="hero__actions">
              <Link to="/join" className="btn btn--primary">
                Вступить в клуб →
              </Link>
              <Link to="/roadmap" className="btn btn--ghost">
                С чего начать
              </Link>
            </div>
            <dl className="hero__stats">
              {stats.map((stat) => (
                <div key={stat.label} className="hero__stat">
                  <dt className="mono">{stat.label}</dt>
                  <dd>{String(stat.value).padStart(2, '0')}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Пустое «окно»: здесь сквозь страницу видна 3D-планета на фоне */}
          <div className="hero__window" aria-hidden="true" />
        </div>
      </section>

      <div className="container">
        <CountdownTimer
          targetDate={nextContest.date}
          title={nextContest.title}
          place={nextContest.place}
          format={nextContest.format}
        />
      </div>

      {/* ---------- Монитор ---------- */}
      <section className="container section">
        <SectionHeading
          index="01"
          title="Живой монитор контеста"
          lead="Так выглядит таблица результатов ICPC. Прокрути время ползунком или нажми «Повтор», чтобы увидеть, как менялись места; включи заморозку последнего часа, как на настоящем контесте."
          aside={<span className="status status--info">Демо</span>}
          info={
            <InfoTooltip title="Как читать монитор ICPC">
              <p>
                Строка — команда, столбец — задача (A, B, C…). Выше стоит тот, кто решил <b>больше задач</b>, а при
                равенстве — у кого <b>меньше штрафное время</b>.
              </p>
              <ul>
                <li><code className="tip-ok">+</code> — задача принята с первой попытки;</li>
                <li><code className="tip-ok">+1</code> — принята, но перед этим была 1 неверная попытка;</li>
                <li><code className="tip-bad">−3</code> — 3 неверные попытки, задача пока не решена;</li>
                <li><code className="tip-wait">?1</code> — посылка во время заморозки: результат скрыт.</li>
              </ul>
              <p>
                <b>Штраф</b> считается только по решённым задачам: минута, на которой задачу приняли, плюс 20 минут за
                каждую неверную попытку до этого.
              </p>
              <p>
                <b>Заморозка:</b> за последний час монитор перестаёт обновляться — видно лишь, что команда что-то
                отправила. Итоговые места раскрывают на церемонии закрытия.
              </p>
            </InfoTooltip>
          }
        />
        <Scoreboard />
      </section>

      {/* ---------- Правила ---------- */}
      <section className="container section">
        <SectionHeading
          index="02"
          title="Формат ICPC"
          lead="International Collegiate Programming Contest — командная олимпиада по программированию для студентов, которая проводится с 1970-х годов."
        />
        <ul className="rules">
          {icpcRules.map((rule) => (
            <li key={rule.unit} className="rules__item">
              <p className="rules__value">
                {rule.value}
                <span className="rules__unit mono">{rule.unit}</span>
              </p>
              <p className="rules__text">{rule.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Путь сезона ---------- */}
      <section className="container section">
        <SectionHeading
          index="03"
          title="Путь сезона"
          aside={
            <a className="chip" href="https://olymp.krsu.kg/regionals/regionals" target="_blank" rel="noreferrer">
              olymp.krsu.kg ↗
            </a>
          }
        />
        <ol className="season">
          {seasonPath.map((item) => (
            <li key={item.step} className="season__item">
              <span className="season__step mono">{item.step}</span>
              <span className="season__dot" aria-hidden="true" />
              <span className="chip">{item.tag}</span>
              <h3 className="season__title">{item.title}</h3>
              <p className="season__text">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Оглавление ---------- */}
      <section className="container section">
        <SectionHeading index="04" title="Разделы" />
        <nav className="toc" aria-label="Разделы сайта">
          {SECTIONS.map((section, index) => (
            <Link key={section.to} to={section.to} className="toc__link">
              <span className="toc__index mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="toc__title">{section.title}</span>
              <span className="toc__text">{section.text}</span>
              <span className="toc__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </nav>
      </section>
    </>
  );
}
