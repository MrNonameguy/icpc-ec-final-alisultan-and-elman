// Безопасная работа с localStorage.
// try/catch нужен, потому что localStorage может быть недоступен
// (приватный режим браузера) или содержать испорченный JSON.

export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallbackValue : JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Хранилище недоступно — просто не сохраняем
  }
}
