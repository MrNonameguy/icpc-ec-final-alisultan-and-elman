// Проверка полей формы заявки. Возвращает объект ошибок:
// { имяПоля: 'текст ошибки' }. Пустой объект — форма заполнена верно.

const NAME_RE = /^[A-Za-zА-Яа-яЁё]+(?:-[A-Za-zА-Яа-яЁё]+)?$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^\+?[\d\s()-]+$/;
const GROUP_RE = /^[A-Za-zА-Яа-яЁё]{1,6}-?\d{1,4}[A-Za-zА-Яа-яЁё]?$/;
const HANDLE_RE = /^[A-Za-z0-9_.-]{3,24}$/;

export const MOTIVATION_MIN = 30;
export const MOTIVATION_MAX = 500;

export function validateJoinForm(values) {
  const errors = {};

  // ФИО: 2–3 слова, только буквы (допускается двойная фамилия через дефис)
  const nameParts = values.fullName.trim().split(/\s+/).filter(Boolean);
  if (nameParts.length === 0) {
    errors.fullName = 'Введите фамилию и имя.';
  } else if (nameParts.length < 2 || nameParts.length > 3) {
    errors.fullName = 'Укажите фамилию и имя (можно с отчеством) — 2 или 3 слова.';
  } else if (!nameParts.every((part) => NAME_RE.test(part) && part.length >= 2)) {
    errors.fullName = 'ФИО может содержать только буквы и дефис, минимум 2 буквы в каждом слове.';
  }

  // Email
  if (!values.email.trim()) {
    errors.email = 'Введите email.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Некорректный email. Пример: student@example.com';
  }

  // Телефон: разрешены цифры, пробелы, скобки, дефисы и «+» в начале; 10–15 цифр
  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!values.phone.trim()) {
    errors.phone = 'Введите номер телефона.';
  } else if (!PHONE_RE.test(values.phone.trim()) || phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Некорректный номер: нужно 10–15 цифр. Пример: +7 700 123-45-67';
  }

  // Курс
  if (!values.course) {
    errors.course = 'Выберите курс.';
  }

  // Группа: буквы, необязательный дефис, цифры (например, ИС-21)
  if (!values.group.trim()) {
    errors.group = 'Укажите учебную группу.';
  } else if (!GROUP_RE.test(values.group.trim())) {
    errors.group = 'Формат группы: буквы и номер, например ИС-21.';
  }

  // Уровень подготовки
  if (!values.level) {
    errors.level = 'Выберите уровень подготовки.';
  }

  // Язык программирования
  if (!values.language) {
    errors.language = 'Выберите основной язык.';
  }

  // Ник на Codeforces — необязательное поле, но если заполнено, проверяем формат
  if (values.handle.trim() && !HANDLE_RE.test(values.handle.trim())) {
    errors.handle = 'Ник: 3–24 символа — латиница, цифры, «_», «-», «.»';
  }

  // Мотивация
  const motivationLength = values.motivation.trim().length;
  if (motivationLength === 0) {
    errors.motivation = 'Расскажите, почему хотите вступить в клуб.';
  } else if (motivationLength < MOTIVATION_MIN) {
    errors.motivation = `Слишком коротко: минимум ${MOTIVATION_MIN} символов (сейчас ${motivationLength}).`;
  } else if (motivationLength > MOTIVATION_MAX) {
    errors.motivation = `Слишком длинно: максимум ${MOTIVATION_MAX} символов.`;
  }

  // Согласие на обработку данных
  if (!values.agree) {
    errors.agree = 'Нужно согласие на обработку персональных данных.';
  }

  return errors;
}
