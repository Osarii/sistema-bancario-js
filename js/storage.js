export const STORAGE_KEYS = Object.freeze({
  SESSION: 'bank_session',
  CLIENTS: 'bank_clients'
});

export function hasStoredValue(key) {
  return localStorage.getItem(key) !== null;
}

export function readJSON(key, fallback) {
  const value = localStorage.getItem(key);

  if (value === null) return fallback;

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function removeValue(key) {
  localStorage.removeItem(key);
}

export function getSession() {
  const session = readJSON(STORAGE_KEYS.SESSION, null);
  return session?.username === 'admin' ? session : null;
}

export function saveSession(session) {
  writeJSON(STORAGE_KEYS.SESSION, session);
}

export function clearSession() {
  removeValue(STORAGE_KEYS.SESSION);
}

export function getClients() {
  const clients = readJSON(STORAGE_KEYS.CLIENTS, []);
  return Array.isArray(clients) ? clients : [];
}

export function saveClients(clients) {
  writeJSON(STORAGE_KEYS.CLIENTS, clients);
}

export function deleteClients() {
  removeValue(STORAGE_KEYS.CLIENTS);
}
