import { getClients, saveClients } from './storage.js';

const currency = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  minimumFractionDigits: 2
});

let clients = [];
let selectedClientId = null;
let modalReadOnly = false;
let clientModal;
let deleteModal;
let form;
let tableBody;
let countElement;
let emptyState;
let toastRegion;

function normalized(value) {
  return value.trim().toLocaleLowerCase('es-CR');
}

function makeId() {
  if (crypto?.randomUUID) return crypto.randomUUID();
  return `client-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

function clearErrors() {
  form.querySelector('#client-form-error').textContent = '';
  form.querySelectorAll('.field-error').forEach((element) => {
    element.textContent = '';
  });
  form.querySelectorAll('[aria-invalid="true"]').forEach((element) => {
    element.removeAttribute('aria-invalid');
  });
}

function showErrors(errors) {
  const fields = Object.keys(errors);
  form.querySelector('#client-form-error').textContent = 'Revise los campos marcados antes de guardar.';

  fields.forEach((fieldName) => {
    const input = form.elements.namedItem(fieldName);
    const message = form.querySelector(`[data-error-for="${fieldName}"]`);
    input.setAttribute('aria-invalid', 'true');
    message.textContent = errors[fieldName];
  });

  form.elements.namedItem(fields[0]).focus();
}

function validateClient(values, editingId) {
  const errors = {};
  const identification = values.identificacion.trim();
  const email = normalized(values.correo);
  const balance = Number(values.saldo);

  if (!values.nombre.trim()) errors.nombre = 'Ingrese el nombre.';
  if (!values.apellido.trim()) errors.apellido = 'Ingrese el apellido.';
  if (!identification) {
    errors.identificacion = 'Ingrese la identificación.';
  } else if (!/^[A-Za-z0-9-]{5,20}$/.test(identification)) {
    errors.identificacion = 'Use entre 5 y 20 letras, números o guiones.';
  }
  if (!values.correo.trim()) {
    errors.correo = 'Ingrese el correo electrónico.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.correo.trim())) {
    errors.correo = 'Ingrese un correo electrónico válido.';
  }
  if (!values.telefono.trim()) {
    errors.telefono = 'Ingrese el teléfono.';
  } else if (!/^[0-9+()\s-]{8,20}$/.test(values.telefono.trim())) {
    errors.telefono = 'Use un teléfono válido.';
  }
  if (!values.tipoCuenta) errors.tipoCuenta = 'Seleccione el tipo de cuenta.';
  if (values.saldo === '' || Number.isNaN(balance) || !Number.isFinite(balance) || balance < 0) {
    errors.saldo = 'Ingrese un saldo igual o mayor a cero.';
  }

  const hasDuplicateIdentification = clients.some((client) =>
    client.id !== editingId && normalized(client.identificacion) === normalized(identification)
  );
  const hasDuplicateEmail = clients.some((client) =>
    client.id !== editingId && normalized(client.correo) === email
  );

  if (hasDuplicateIdentification) errors.identificacion = 'Esta identificación ya está registrada.';
  if (hasDuplicateEmail) errors.correo = 'Este correo ya está registrado.';

  return errors;
}

function cell(label, content, className = '') {
  const element = document.createElement('td');
  element.dataset.label = label;
  element.className = className;
  if (content instanceof Node) element.append(content);
  else element.textContent = content;
  return element;
}

function actionButton(label, action, id, extraClass = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `text-button ${extraClass}`.trim();
  button.dataset.action = action;
  button.dataset.id = id;
  button.textContent = label;
  return button;
}

function createRow(client) {
  const row = document.createElement('tr');
  const clientInfo = document.createElement('div');
  const fullName = document.createElement('strong');
  const phone = document.createElement('span');
  fullName.textContent = `${client.nombre} ${client.apellido}`;
  phone.className = 'client-email';
  phone.textContent = client.telefono;
  clientInfo.append(fullName, phone);
  const account = document.createElement('span');
  account.className = 'account-tag';
  account.textContent = client.tipoCuenta;
  const actions = document.createElement('div');
  actions.className = 'row-actions';
  actions.append(actionButton('Consultar', 'view', client.id), actionButton('Editar', 'edit', client.id), actionButton('Eliminar', 'delete', client.id, 'text-button--danger'));
  row.append(
    cell('ID', client.id.slice(0, 8), 'id-cell'),
    cell('Cliente', clientInfo),
    cell('Identificación', client.identificacion),
    cell('Correo', client.correo),
    cell('Cuenta', account),
    cell('Saldo', currency.format(client.saldo), 'amount'),
    cell('Acciones', actions, 'actions-cell')
  );
  return row;
}

function renderClients() {
  countElement.textContent = String(clients.length);
  tableBody.replaceChildren(...clients.map(createRow));
  emptyState.classList.toggle('is-hidden', clients.length !== 0);
  tableBody.closest('table').classList.toggle('is-hidden', clients.length === 0);
}

function openClientModal(client = null, readOnly = false) {
  clearErrors();
  selectedClientId = client?.id ?? null;
  modalReadOnly = readOnly;
  form.reset();
  form.elements.namedItem('saldo').value = '';

  const isEditing = Boolean(client);
  document.querySelector('#modal-mode').textContent = readOnly ? 'Consulta de registro' : isEditing ? 'Registro seleccionado' : 'Nuevo registro';
  document.querySelector('#client-modal-title').textContent = readOnly ? 'Consultar cliente' : isEditing ? 'Editar cliente' : 'Crear cliente';
  const submitButton = form.querySelector('[type="submit"]');
  submitButton.textContent = isEditing ? 'Guardar cambios' : 'Guardar cliente';
  submitButton.classList.toggle('is-hidden', readOnly);
  form.querySelector('#cancel-client-modal').textContent = readOnly ? 'Cerrar' : 'Cancelar';
  form.querySelectorAll('input, select').forEach((field) => { field.disabled = readOnly; });

  if (client) {
    Object.entries(client).forEach(([key, value]) => {
      const field = form.elements.namedItem(key);
      if (field) field.value = value;
    });
  }

  clientModal.showModal();
  window.setTimeout(() => form.elements.namedItem('nombre').focus(), 20);
}

function closeClientModal() {
  if (clientModal.open) clientModal.close();
}

function openDeleteModal(client) {
  selectedClientId = client.id;
  document.querySelector('#delete-message').textContent = `Se eliminará el registro de ${client.nombre} ${client.apellido}. Esta acción no se puede deshacer.`;
  deleteModal.showModal();
}

function saveClient(event) {
  event.preventDefault();
  if (modalReadOnly) return;
  clearErrors();
  const formData = new FormData(form);
  const values = Object.fromEntries(formData.entries());
  const errors = validateClient(values, selectedClientId);

  if (Object.keys(errors).length) {
    showErrors(errors);
    return;
  }

  const client = {
    id: selectedClientId ?? makeId(),
    nombre: values.nombre.trim(),
    apellido: values.apellido.trim(),
    identificacion: values.identificacion.trim(),
    correo: values.correo.trim().toLocaleLowerCase('es-CR'),
    telefono: values.telefono.trim(),
    tipoCuenta: values.tipoCuenta,
    saldo: Number(values.saldo)
  };

  if (selectedClientId) {
    clients = clients.map((current) => current.id === selectedClientId ? client : current);
    showToast('Los cambios del cliente se guardaron correctamente.');
  } else {
    clients = [...clients, client];
    showToast('El cliente se agregó al directorio.');
  }

  saveClients(clients);
  renderClients();
  closeClientModal();
}

function handleTableAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const client = clients.find((item) => item.id === button.dataset.id);
  if (!client) return;

  if (button.dataset.action === 'view') openClientModal(client, true);
  if (button.dataset.action === 'edit') openClientModal(client);
  if (button.dataset.action === 'delete') openDeleteModal(client);
}

function confirmDeletion() {
  const client = clients.find((item) => item.id === selectedClientId);
  if (!client) return;

  clients = clients.filter((item) => item.id !== selectedClientId);
  saveClients(clients);
  renderClients();
  deleteModal.close();
  showToast(`${client.nombre} ${client.apellido} fue eliminado del directorio.`);
}

export function initializeClients({ onToast }) {
  clients = getClients();
  clientModal = document.querySelector('#client-modal');
  deleteModal = document.querySelector('#delete-modal');
  form = document.querySelector('#client-form');
  tableBody = document.querySelector('#clients-table-body');
  countElement = document.querySelector('#client-count');
  emptyState = document.querySelector('#empty-state');
  toastRegion = document.querySelector('#toast-region');

  const notify = onToast ?? showToast;
  document.querySelector('#new-client-button').addEventListener('click', () => openClientModal());
  document.querySelector('#empty-new-client-button').addEventListener('click', () => openClientModal());
  document.querySelector('#close-client-modal').addEventListener('click', closeClientModal);
  document.querySelector('#cancel-client-modal').addEventListener('click', closeClientModal);
  document.querySelector('#cancel-delete').addEventListener('click', () => deleteModal.close());
  document.querySelector('#confirm-delete').addEventListener('click', confirmDeletion);
  form.addEventListener('submit', saveClient);
  tableBody.addEventListener('click', handleTableAction);
  clientModal.addEventListener('close', clearErrors);
  form.querySelectorAll('input, select').forEach((field) => {
    const clearFieldError = () => {
      field.removeAttribute('aria-invalid');
      const error = form.querySelector(`[data-error-for="${field.name}"]`);
      if (error) error.textContent = '';
      if (!form.querySelectorAll('[aria-invalid="true"]').length) form.querySelector('#client-form-error').textContent = '';
    };
    field.addEventListener('input', clearFieldError);
    field.addEventListener('change', clearFieldError);
  });
  [clientModal, deleteModal].forEach((modal) => modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.close();
  }));

  renderClients();
  if (notify !== showToast) notify('Directorio de clientes listo.');
}

export function refreshClients() {
  clients = getClients();
  renderClients();
}
