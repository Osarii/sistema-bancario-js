import { clearSession, getSession, saveSession } from './storage.js';

const EDUCATIONAL_CREDENTIALS = Object.freeze({ username: 'admin', password: '1234' });

export function authenticate(username, password) {
  if (username.trim() !== EDUCATIONAL_CREDENTIALS.username || password !== EDUCATIONAL_CREDENTIALS.password) {
    return { ok: false, message: 'Usuario o contraseña incorrectos. Use las credenciales del entorno educativo.' };
  }

  const session = { username: EDUCATIONAL_CREDENTIALS.username, startedAt: new Date().toISOString() };
  saveSession(session);
  return { ok: true, session };
}

export function hasActiveSession() {
  return Boolean(getSession());
}

export function endSession() {
  clearSession();
}
