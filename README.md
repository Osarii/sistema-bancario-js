# NovaBank CR — Sistema Bancario Frontend

Aplicación educativa para administrar un directorio de clientes. Está construida exclusivamente con HTML5, CSS3, JavaScript puro, ES Modules y LocalStorage.

## Características

- Inicio de sesión educativo con usuario `admin` y contraseña `1234`.
- Persistencia de sesión mediante `bank_session`.
- Dashboard administrativo con contador dinámico.
- CRUD de clientes con consulta, modal, confirmación de eliminación y alertas.
- Datos ficticios iniciales persistidos en `bank_clients`.
- Validación de campos, correo, teléfono, saldo e identificadores/correos duplicados.
- Diseño responsive y navegación con teclado.

## Ejecutar el proyecto

No requiere dependencias de aplicación. Node.js y npm se usan únicamente con Vite, como servidor y verificador de desarrollo.

```bash
npm install
npm run dev
```

Abra la dirección que indique Vite, normalmente `http://localhost:5173`.

Para generar la versión de producción:

```bash
npm run build
```

## Credenciales de práctica

| Usuario | Contraseña |
| --- | --- |
| `admin` | `1234` |

El acceso es una simulación educativa: no usa un backend ni datos reales.

## Estructura

```text
.
├── assets/            # Recursos locales opcionales
├── css/style.css      # Sistema visual y responsive
├── js/auth.js         # Inicio y cierre de sesión
├── js/clientes.js     # Renderizado, CRUD y validaciones
├── js/data.js         # Datos ficticios iniciales
├── js/main.js         # Orquestación de la interfaz
├── js/storage.js      # Adaptador de LocalStorage
├── index.html         # Estructura semántica de la aplicación
└── package.json       # Script de desarrollo
```

## Modelo de cliente

Cada registro contiene `id`, `nombre`, `apellido`, `identificacion`, `correo`, `telefono`, `tipoCuenta` y `saldo`.

## LocalStorage

- `bank_session`: sesión del administrador educativo.
- `bank_clients`: arreglo de clientes.

Los datos ficticios se crean solamente cuando `bank_clients` no existe. Para volver al estado inicial durante una demostración, elimine esa clave desde las herramientas de almacenamiento del navegador.

## Alcance

El proyecto cubre únicamente Login → Dashboard → CRUD de clientes → LocalStorage. No incluye transacciones, tarjetas, préstamos, backend, base de datos, APIs ni frameworks.

## Comprobaciones recomendadas

1. Intente ingresar con credenciales erróneas y después con `admin` / `1234`.
2. Recargue la página y confirme que la sesión persiste.
3. Cree un cliente, consúltelo, edítelo y elimínelo tras aceptar la confirmación.
4. Pruebe identificación, correo, saldo y campos obligatorios inválidos.
5. Intente repetir una identificación o correo existentes.
6. Revise la interfaz en escritorio y en una ventana móvil.

## Capturas sugeridas para portafolio

- Pantalla de inicio de sesión con el aviso de autenticación simulada.
- Dashboard con el contador y directorio de clientes.
- Modal de creación o consulta y confirmación de eliminación.
