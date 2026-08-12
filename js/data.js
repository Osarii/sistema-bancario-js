import { getClients, hasStoredValue, saveClients, STORAGE_KEYS } from './storage.js';

export const INITIAL_CLIENTS = Object.freeze([
  {
    id: 'nbc-001',
    nombre: 'Valentina',
    apellido: 'Sánchez',
    identificacion: '1-1456-0892',
    correo: 'valentina.sanchez@ejemplo.cr',
    telefono: '8888-1204',
    tipoCuenta: 'Ahorros',
    saldo: 185000.5
  },
  {
    id: 'nbc-002',
    nombre: 'Daniel',
    apellido: 'Mora',
    identificacion: '2-0789-3341',
    correo: 'daniel.mora@ejemplo.cr',
    telefono: '7012-4480',
    tipoCuenta: 'Corriente',
    saldo: 427500
  },
  {
    id: 'nbc-003',
    nombre: 'Elena',
    apellido: 'Rojas',
    identificacion: '1-1672-5509',
    correo: 'elena.rojas@ejemplo.cr',
    telefono: '8621-9090',
    tipoCuenta: 'Ahorros',
    saldo: 96300.75
  }
]);

export function ensureInitialClients() {
  if (!hasStoredValue(STORAGE_KEYS.CLIENTS)) {
    saveClients(INITIAL_CLIENTS);
  }

  return getClients();
}
