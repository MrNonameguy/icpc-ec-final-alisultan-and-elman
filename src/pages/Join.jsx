import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import FormField from '../components/FormField.jsx';
import { MOTIVATION_MAX, validateJoinForm } from '../utils/validateJoinForm.js';
import { loadFromStorage, saveToStorage } from '../utils/storage.js';
import { courses, languages, levelOptions, nextSteps } from '../data/joinForm.js';
import './Join.css';

const STORAGE_KEY = 'icpc-join-applications';

const INITIAL_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  course: '',
  group: '',
  level: '',
  language: '',
  handle: '',
  motivation: '',
  agree: false,
};

// Порядок полей — чтобы при ошибке поставить фокус на первое неверное поле
const FIELD_ORDER = Object.keys(INITIAL_VALUES);

export default function Join() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({}); // поля, которые пользователь уже покинул
  const [submitted, setSubmitted] = useState(null); // сохранённая заявка → экран успеха

  // Одна функция для всех полей: имя поля берём из атрибута name
  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    const nextValues = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(nextValues);
    // Если поле уже проверялось — обновляем ошибки «на лету»
    if (touched[name]) setErrors(validateJoinForm(nextValues));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors(validateJoinForm(values));
  }

  function handleSubmit(event) {
    event.preventDefault(); // не перезагружаем страницу
    const validationErrors = validateJoinForm(values);
    setErrors(validationErrors);
    setTouched(Object.fromEntries(FIELD_ORDER.map((name) => [name, true])));

    const firstError = FIELD_ORDER.find((name) => validationErrors[name]);
    if (firstError) {
      document.getElementById(firstError === 'level' ? 'level-beginner' : firstError)?.focus();
      return;
    }

    // Всё верно — сохраняем заявку в localStorage
    const application = {
      ...values,
      fullName: values.fullName.trim().replace(/\s+/g, ' '),
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    const saved = loadFromStorage(STORAGE_KEY, []);
    saveToStorage(STORAGE_KEY, [...saved, application]);
    setSubmitted({ application, total: saved.length + 1 });
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setErrors({});
    setTouched({});
    setSubmitted(null);
  }

  // Ошибку показываем только для полей, которые пользователь уже трогал
  const visibleError = (name) => (touched[name] ? errors[name] : undefined);
  const errorProps = (name) => ({
    'aria-invalid': Boolean(visibleError(name)),
    'aria-describedby': visibleError(name) ? `${name}-error` : undefined,
  });

  // ---------- Экран успешной отправки ----------
  if (submitted) {
    const { application, total } = submitted;
    return (
      <section className="container join-success">
        <div className="join-success__card panel">
          <span className="status status--ac">Verdict: Accepted</span>
          <h1>Заявка отправлена!</h1>
          <p className="muted">
            Спасибо, {application.fullName}! Мы свяжемся с тобой по адресу <strong>{application.email}</strong> и
            пригласим на ближайшую тренировку.
          </p>
          <p className="muted join-success__count">Заявок сохранено на этом устройстве: {total}</p>
          <div className="join-success__actions">
            <Link to="/roadmap" className="btn btn--primary">
              Пока изучить roadmap
            </Link>
            <button type="button" className="btn btn--ghost" onClick={handleReset}>
              Отправить ещё одну
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ---------- Форма ----------
  const motivationLength = values.motivation.trim().length;

  return (
    <>
      <PageHeader
        eyebrow="Заявка"
        title="Вступить в клуб"
        subtitle="Клуб открыт для студентов всех курсов — опыт олимпиад не обязателен. Заполни форму, и мы пригласим тебя на первое занятие."
      />

      <section className="container join-layout">
        <form className="join-form panel" onSubmit={handleSubmit} noValidate>
          <div className="join-form__grid">
            <FormField id="fullName" label="Фамилия и имя" required error={visibleError('fullName')}>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="name"
                placeholder="Фамилия Имя"
                value={values.fullName}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('fullName')}
              />
            </FormField>

            <FormField id="email" label="Email" required error={visibleError('email')}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="student@example.com"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('email')}
              />
            </FormField>

            <FormField id="phone" label="Телефон" required error={visibleError('phone')}>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+7 700 123-45-67"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('phone')}
              />
            </FormField>

            <FormField id="course" label="Курс" required error={visibleError('course')}>
              <select
                id="course"
                name="course"
                value={values.course}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('course')}
              >
                <option value="">— выберите курс —</option>
                {courses.map((course) => (
                  <option key={course} value={String(course)}>
                    {course} курс
                  </option>
                ))}
              </select>
            </FormField>

            <FormField id="group" label="Группа" required hint="Например: ИС-21" error={visibleError('group')}>
              <input
                id="group"
                name="group"
                type="text"
                placeholder="ИС-21"
                value={values.group}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('group')}
              />
            </FormField>

            <FormField id="language" label="Основной язык" required error={visibleError('language')}>
              <select
                id="language"
                name="language"
                value={values.language}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('language')}
              >
                <option value="">— выберите язык —</option>
                {languages.map((language) => (
                  <option key={language} value={language}>
                    {language}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <fieldset
            className={`join-form__levels ${visibleError('level') ? 'join-form__levels--error' : ''}`}
            aria-describedby={visibleError('level') ? 'level-error' : undefined}
          >
            <legend className="field__label">
              Уровень подготовки <span className="field__required">*</span>
            </legend>
            {levelOptions.map((option) => (
              <label key={option.value} className="radio">
                <input
                  id={`level-${option.value}`}
                  type="radio"
                  name="level"
                  value={option.value}
                  checked={values.level === option.value}
                  onChange={handleChange}
                  onBlur={handleBlur}
                />
                {option.label}
              </label>
            ))}
            {visibleError('level') && (
              <p id="level-error" className="field__error" role="alert">
                {visibleError('level')}
              </p>
            )}
          </fieldset>

          <FormField
            id="handle"
            label="Ник на Codeforces"
            hint="Необязательно, но поможет нам оценить уровень"
            error={visibleError('handle')}
          >
            <input
              id="handle"
              name="handle"
              type="text"
              autoComplete="off"
              placeholder="например, my_handle"
              value={values.handle}
              onChange={handleChange}
              onBlur={handleBlur}
              {...errorProps('handle')}
            />
          </FormField>

          <FormField
            id="motivation"
            label="Почему хочешь в клуб?"
            required
            hint={`Минимум 30 символов · ${motivationLength}/${MOTIVATION_MAX}`}
            error={visibleError('motivation')}
          >
            <textarea
              id="motivation"
              name="motivation"
              placeholder="Расскажи о своём опыте и целях: олимпиады, любимые задачи, чему хочешь научиться…"
              maxLength={MOTIVATION_MAX + 50}
              value={values.motivation}
              onChange={handleChange}
              onBlur={handleBlur}
              {...errorProps('motivation')}
            />
          </FormField>

          <div className="join-form__agree">
            <label className="checkbox">
              <input
                id="agree"
                name="agree"
                type="checkbox"
                checked={values.agree}
                onChange={handleChange}
                onBlur={handleBlur}
                {...errorProps('agree')}
              />
              Я согласен(на) на обработку персональных данных для связи по заявке
            </label>
            {visibleError('agree') && (
              <p id="agree-error" className="field__error" role="alert">
                {visibleError('agree')}
              </p>
            )}
          </div>

          <button type="submit" className="btn btn--primary join-form__submit">
            Отправить заявку
          </button>
          <p className="muted join-form__note">
            Поля со звёздочкой (*) обязательны. Заявка сохраняется в localStorage этого браузера.
          </p>
        </form>

        <aside className="join-aside">
          <p className="kicker">Что дальше</p>
          <ol className="join-aside__steps">
            {nextSteps.map((step) => (
              <li key={step.time}>
                <span className="mono accent">{step.time}</span>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
          <p className="notice">Опыт олимпиад не обязателен: начинающие стартуют с основ C++ и STL.</p>
        </aside>
      </section>
    </>
  );
}
