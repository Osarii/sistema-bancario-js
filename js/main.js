import { authenticate, endSession, hasActiveSession } from './auth.js';
import { initializeClients } from './clientes.js';
import { ensureInitialClients } from './data.js';

const loginView = document.querySelector('#login-view');
const appView = document.querySelector('#app-view');
const loginForm = document.querySelector('#login-form');
const loginError = document.querySelector('#login-error');
let clientsInitialized = false;

function showDashboard() {
  loginView.classList.add('is-hidden');
  appView.classList.remove('is-hidden');
  if (!clientsInitialized) {
    initializeClients({});
    clientsInitialized = true;
  }
}

function showLogin() {
  appView.classList.add('is-hidden');
  loginView.classList.remove('is-hidden');
  loginForm.reset();
  loginError.textContent = '';
  document.querySelector('#login-user').focus();
}

function handleLogin(event) {
  event.preventDefault();
  loginError.textContent = '';
  const data = new FormData(loginForm);
  const result = authenticate(String(data.get('username') ?? ''), String(data.get('password') ?? ''));

  if (!result.ok) {
    loginError.textContent = result.message;
    document.querySelector('#login-password').value = '';
    document.querySelector('#login-password').focus();
    return;
  }

  showDashboard();
}

function initializeApp() {
  ensureInitialClients();
  loginForm.addEventListener('submit', handleLogin);
  loginForm.querySelectorAll('input').forEach((field) => field.addEventListener('input', () => {
    loginError.textContent = '';
  }));
  document.querySelector('#toggle-password').addEventListener('click', (event) => {
    const password = document.querySelector('#login-password');
    const visible = password.type === 'text';
    password.type = visible ? 'password' : 'text';
    event.currentTarget.textContent = visible ? 'Mostrar' : 'Ocultar';
    event.currentTarget.setAttribute('aria-label', visible ? 'Mostrar contraseña' : 'Ocultar contraseña');
    event.currentTarget.setAttribute('aria-pressed', String(!visible));
  });
  document.querySelector('#logout-button').addEventListener('click', () => {
    endSession();
    showLogin();
  });

  if (hasActiveSession()) {
    showDashboard();
  } else {
    document.querySelector('#login-user').focus();
  }
}

initializeApp();
