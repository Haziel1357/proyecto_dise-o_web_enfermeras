# MediFlow — Sistema Web de Enfermería

Aplicación web para la gestión y autenticación del personal de enfermería. El proyecto está dividido en dos aplicaciones independientes:

- **Backend (`/backend`)**: API REST con Node.js + Express + MongoDB, autenticación con JWT, hashing de contraseñas, verificación de cuentas por correo electrónico y documentación interactiva con Swagger.
- **Frontend (`/frontend`)**: SPA con React + Vite + Tailwind CSS, rutas protegidas, formularios validados con Zod y manejo de sesión con Zustand.

---

## Tabla de contenido

1. [Características](#características)
2. [Stack tecnológico](#stack-tecnológico)
3. [Arquitectura](#arquitectura)
4. [Requisitos previos](#requisitos-previos)
5. [Instalación y ejecución del Backend](#instalación-y-ejecución-del-backend)
6. [Instalación y ejecución del Frontend](#instalación-y-ejecución-del-frontend)
7. [Variables de entorno](#variables-de-entorno)
8. [Scripts disponibles](#scripts-disponibles)
9. [Flujo de autenticación](#flujo-de-autenticación)
10. [Endpoints de la API](#endpoints-de-la-api)
11. [Documentación Swagger](#documentación-swagger)
12. [Estructura del proyecto](#estructura-del-proyecto)
13. [Modelo de datos](#modelo-de-datos)
14. [Seguridad implementada](#seguridad-implementada)
15. [Solución de problemas](#solución-de-problemas)
16. [Estado actual del proyecto](#estado-actual-del-proyecto)

---

## Características

- Registro de usuarios con validación de campos en frontend y backend.
- Confirmación de cuenta mediante enlace enviado por correo (token de un solo uso, expira en 30 minutos).
- Inicio de sesión con JWT (algoritmo HS256) y expiración configurable.
- Contraseñas cifradas con **bcrypt** (factor de costo 12). Nunca se almacenan en texto plano.
- Control de acceso por roles: `Encargado` y `Enfermero`.
- Rutas protegidas en el frontend y middleware de autorización en el backend.
- Panel (Dashboard) con resumen de pacientes y actividades.
- Documentación interactiva de la API con Swagger UI.
- Validación de formularios con **Zod**.
- Estilos con **Tailwind CSS v4** e iconos con **lucide-react** y **react-icons**.

---

## Stack tecnológico

### Backend

| Tecnología | Versión | Uso |
| --- | --- | --- |
| Node.js | ≥ 20 (probado en 24.x) | Entorno de ejecución |
| Express | ^5.3.0 | Framework HTTP / API REST |
| MongoDB + Mongoose | ^9.13.3 | Base de datos NoSQL y ODM |
| JSON Web Token | ^9.0.3 | Autenticación con tokens |
| bcrypt | ^6.0.0 | Hashing de contraseñas |
| Nodemailer | ^10.6.5 | Envío de correos de confirmación |
| Swagger (jsdoc + ui-express) | ^6.3.0 / ^5.0.1 | Documentación de la API |
| CORS | ^2.8.6 | Control de orígenes permitidos |
| dotenv | ^18.0.10 | Carga de variables de entorno |
| Nodemon | ^3.1.14 | Recarga automática en desarrollo |

### Frontend

| Tecnología | Versión | Uso |
| --- | --- | --- |
| React | ^19.3.1 | Librería de UI |
| Vite | ^8.4.2 | Bundler y servidor de desarrollo |
| Tailwind CSS | ^4.3.5 | Estilos utilitarios |
| React Router | ^8.5.4 | Enrutamiento SPA |
| Zustand | ^5.1.0 | Estado global (sesión) |
| Axios | ^1.22.0 | Cliente HTTP |
| Zod | ^4.6.7 | Validación de esquemas |
| lucide-react / react-icons | ^1.89.0 / ^5.7.0 | Iconografía |
| ESLint | ^10.16.0 | Linting |

---

## Arquitectura

```
┌─────────────────────┐         HTTP / JSON         ┌─────────────────────┐
│      FRONTEND       │  ───────────────────────▶   │       BACKEND       │
│  React + Vite       │   Axios (VITE_API_URL)      │  Express + JWT      │
│  localhost:5173     │  ◀───────────────────────   │  localhost:3000     │
└─────────────────────┘                             └──────────┬──────────┘
                                                               │ Mongoose
                                                               ▼
                                                    ┌─────────────────────┐
                                                    │      MongoDB        │
                                                    │  base: enfermeria   │
                                                    └─────────────────────┘
                                                               │
                                                    ┌──────────▼──────────┐
                                                    │  Gmail (Nodemailer) │
                                                    │ correos de confirma.│
                                                    └─────────────────────┘
```

- El frontend consume la API mediante Axios. La URL base se define en `VITE_API_URL`.
- El backend permite CORS desde `http://localhost:5173` (configurado en `backend/src/app.js`).
- La sesión se mantiene en el cliente con Zustand; el token se adjunta automáticamente en cada petición mediante un interceptor de Axios.

---

## Requisitos previos

Antes de instalar, asegúrate de tener:

1. **Node.js** versión 20 o superior (se recomienda LTS) y **npm**.
   ```bash
   node -v
   npm -v
   ```
2. **Git** para clonar el repositorio.
   ```bash
   git --version
   ```
3. Una instancia de **MongoDB**:
   - **Opción A — Local:** MongoDB Community Server corriendo en `mongodb://127.0.0.1:27017`.
   - **Opción B — Cloud (recomendada):** una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/atlas) y una cadena de conexión `mongodb+srv://...`.
4. Una cuenta de **Gmail** con **verificación en dos pasos** activada, para generar una **contraseña de aplicación** (usada por Nodemailer para enviar los correos de confirmación).

---

## Instalación y ejecución del Backend

### 1. Entrar a la carpeta del backend

```bash
cd backend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear el archivo de variables de entorno

Crea un archivo llamado `.env` dentro de `backend/` (puedes copiar la plantilla de la sección [Variables de entorno](#variables-de-entorno)).

```env
PORT=3000
MONGO_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/enfermeria
JWT_SECRET=una_clave_larga_y_aleatoria
JWT_EXPIRES_IN=1h
EMAIL_USER=tucorreo@gmail.com
EMAIL_APP_PASSWORD=xxxxxxxxxxxxxxxx
FRONTEND_URL=http://localhost:5173
```

> Importante: el archivo `.env` **nunca** debe subirse al repositorio (ya está incluido en `.gitignore`).

### 4. Generar una clave segura para `JWT_SECRET`

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copia el resultado y úsalo como valor de `JWT_SECRET`.

### 5. Configurar el envío de correos (Gmail)

1. Entra a tu cuenta de Google → **Seguridad**.
2. Activa la **verificación en dos pasos**.
3. Ve a **Contraseñas de aplicaciones** y genera una nueva para "Correo".
4. Usa ese código de 16 caracteres como `EMAIL_APP_PASSWORD`.
5. Usa tu dirección completa de Gmail como `EMAIL_USER`.

### 6. Ejecutar el servidor

Modo desarrollo (recarga automática con Nodemon):

```bash
npm run dev
```

Modo producción:

```bash
npm start
```

Si todo está correcto verás mensajes similares a:

```
MongoDB conectado correctamente
El servidor se encuentra ejecutándose en el http://localhost:3000
```

- API base: `http://localhost:3000`
- Documentación Swagger: `http://localhost:3000/api-docs`

---

## Instalación y ejecución del Frontend

### 1. Entrar a la carpeta del frontend

```bash
cd frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear el archivo de variables de entorno

Crea un archivo `.env` dentro de `frontend/`:

```env
VITE_API_URL=http://localhost:3000/api
```

> Muy importante: en Vite las variables deben empezar con el prefijo `VITE_` para ser expuestas al cliente.

### 4. Ejecutar el servidor de desarrollo

```bash
npm run dev
```

Vite levantará la aplicación (por defecto en `http://localhost:5173`).

### 5. Compilar para producción

```bash
npm run build
```

La salida se genera en `frontend/dist/`. Para previsualizarla localmente:

```bash
npm run preview
```

### 6. Ejecutar el linter

```bash
npm run lint
```

> Si cambias el puerto del frontend, recuerda actualizar el `origin` permitido en `backend/src/app.js` (CORS).

---

## Variables de entorno

### Backend — `backend/.env`

| Variable | Obligatoria | Descripción | Ejemplo |
| --- | --- | --- | --- |
| `PORT` | No | Puerto del servidor (por defecto `3000`). | `3000` |
| `MONGO_URI` | **Sí** | Cadena de conexión de MongoDB. La base de datos se llama `enfermeria`. | `mongodb+srv://.../enfermeria` |
| `JWT_SECRET` | **Sí** | Clave secreta para firmar los tokens JWT. | cadena aleatoria de 64 caracteres |
| `JWT_EXPIRES_IN` | No | Vigencia del token (por defecto `1h`). | `1h`, `2h`, `7d` |
| `EMAIL_USER` | **Sí** | Cuenta de Gmail que envía los correos. | `tucorreo@gmail.com` |
| `EMAIL_APP_PASSWORD` | **Sí** | Contraseña de aplicación de Gmail (16 caracteres). | `abcd efgh ijkl mnop` |
| `FRONTEND_URL` | **Sí** | URL del frontend usada para construir el enlace de confirmación. | `http://localhost:5173` |

### Frontend — `frontend/.env`

| Variable | Obligatoria | Descripción | Ejemplo |
| --- | --- | --- | --- |
| `VITE_API_URL` | **Sí** | URL base de la API (incluye `/api`). | `http://localhost:3000/api` |

---

## Scripts disponibles

### Backend (`backend/package.json`)

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor con Nodemon (recarga automática). |
| `npm start` | Inicia el servidor con Node en modo normal. |
| `npm test` | Placeholder (aún no hay pruebas configuradas). |

### Frontend (`frontend/package.json`)

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo de Vite con HMR. |
| `npm run build` | Genera el build de producción en `dist/`. |
| `npm run preview` | Sirve localmente el build de producción. |
| `npm run lint` | Analiza el código con ESLint. |

---

## Flujo de autenticación

1. **Registro** (`POST /api/auth/register`)
   - El usuario envía `nombre`, `apellido`, `telefono`, `correo`, `password` y `confirmPassword`.
   - El backend valida los datos, verifica que el correo no exista y cifra la contraseña con bcrypt.
   - Se crea el usuario con `correoConfirmado: false` y un token aleatorio (guardado como hash SHA-256) con expiración de **30 minutos**.
   - Se envía un correo con un enlace: `${FRONTEND_URL}/confirm/:token`.

2. **Confirmación** (`POST /api/auth/confirm/:token`)
   - El frontend captura el token de la URL y llama al endpoint.
   - Si el token es válido y no ha expirado, se marca la cuenta como confirmada y el token se invalida (un solo uso).

3. **Inicio de sesión** (`POST /api/auth/login`)
   - El usuario envía `correo` y `password`.
   - El backend valida credenciales, que la cuenta esté activa y el correo confirmado.
   - Devuelve un **JWT** que el frontend guarda en el store de Zustand.

4. **Rutas protegidas**
   - El frontend envía el token en el header `Authorization: Bearer <token>`.
   - El backend valida el token con el middleware `verificarToken` y, según el rol, con `autorizarRoles`.

> Mientras el correo no esté confirmado, el login responde con **403** e indica que se debe confirmar la cuenta.

---

## Endpoints de la API

Base URL: `http://localhost:3000/api`

| Método | Ruta | Autenticación | Descripción |
| --- | --- | --- | --- |
| `GET` | `/` | No | Verifica que la API está funcionando. *(fuera de `/api`)* |
| `POST` | `/auth/register` | No | Registra un usuario y envía el correo de confirmación. |
| `POST` | `/auth/login` | No | Autentica y devuelve un JWT. |
| `POST` | `/auth/confirm/:token` | No | Confirma la cuenta con el token recibido por correo. |
| `GET` | `/auth/perfil` | Bearer JWT | Devuelve el perfil del usuario autenticado. |
| `GET` | `/auth/admin` | Bearer JWT (rol `Encargado`) | Área restringida a encargados. |

### Ejemplo de cuerpo para registro

```json
{
  "nombre": "Haziel",
  "apellido": "Moncayo",
  "telefono": "0998829492",
  "correo": "ejemplo@gmail.com",
  "password": "12345678",
  "confirmPassword": "12345678"
}
```

### Ejemplo de cuerpo para login

```json
{
  "correo": "ejemplo@gmail.com",
  "password": "12345678"
}
```

### Ejemplo de respuesta exitosa de login

```json
{
  "mensaje": "Inicio de sesión correcto",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id": "675f1c2a9e4b8a3d1c7e0b22",
    "nombre": "Haziel",
    "apellido": "Moncayo",
    "correo": "ejemplo@gmail.com",
    "rol": "Enfermero"
  }
}
```

---

## Documentación Swagger

La API incluye documentación interactiva generada con `swagger-jsdoc`. Una vez iniciado el backend:

```
http://localhost:3000/api-docs
```

Desde ahí puedes probar los endpoints directamente. La configuración está en `backend/src/config/swagger.js` y los comentarios de cada endpoint en `backend/src/routes/*.js`.

> Nota: la ruta `apis: ["./src/routes/*.js"]` es relativa al directorio desde donde se ejecuta el backend, por lo que debes iniciar el servidor desde la carpeta `backend/`.

---

## Estructura del proyecto

```
proyecto_dise-o_web_enfermeras/
├── README.md
├── backend/
│   ├── .env                  # Variables de entorno (no se versiona)
│   ├── .gitignore
│   ├── package.json
│   ├── server.js             # Punto de entrada del servidor
│   └── src/
│       ├── app.js            # Configuración de Express (CORS, JSON, rutas, Swagger)
│       ├── config/
│       │   ├── database.js   # Conexión a MongoDB
│       │   ├── email.js      # Transportador de Nodemailer (Gmail)
│       │   └── swagger.js    # Configuración de Swagger
│       ├── controllers/
│       │   └── authController.js  # Registro, login, confirmación y perfil
│       ├── docs/
│       │   └── modelo-base-de-datos-usuarios.md
│       ├── middleware/
│       │   ├── authMiddleware.js  # Verificación de JWT
│       │   ├── roleMiddleware.js  # Autorización por rol
│       │   └── errorMiddleware.js # Manejo centralizado de errores
│       ├── models/
│       │   └── usuario.js    # Esquema Mongoose de usuario
│       ├── routes/
│       │   └── authRoutes.js # Rutas y documentación Swagger
│       └── utils/
│           ├── enviarCorreo.js  # Envío del correo de confirmación
│           └── generarToken.js  # Firma del JWT
└── frontend/
    ├── .env                  # Variables de entorno (no se versiona)
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx           # Definición de rutas
        ├── main.jsx          # Punto de entrada de React
        ├── index.css         # Estilos globales (Tailwind)
        ├── assets/
        ├── components/
        │   └── Campo.jsx     # Componente reutilizable de campo de formulario
        ├── hooks/
        │   └── useAuth.js    # Hook de autenticación
        ├── layout/
        │   └── Dashboard.jsx # Panel principal
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Confirm.jsx
        │   └── Notificacion.jsx
        ├── routes/
        │   └── ProtectedRoutes.jsx  # Protección de rutas
        ├── schemas/
        │   ├── authSchemas.js       # Validaciones Zod de autenticación
        │   └── dashboardSchemas.js  # Validaciones Zod del dashboard
        ├── services/
        │   ├── api.js              # Axios + interceptores
        │   ├── authService.js      # Llamadas de autenticación
        │   └── dashboardService.js # Llamadas del dashboard
        └── store/
            └── authStore.js        # Estado global de sesión (Zustand)
```

---

## Modelo de datos

Colección `usuarios` en la base de datos `enfermeria`:

| Campo | Tipo | Descripción |
| --- | --- | --- |
| `_id` | ObjectId | Identificador único (PK). |
| `nombre` | String | Obligatorio, mínimo 3 caracteres. |
| `apellido` | String | Obligatorio, mínimo 3 caracteres. |
| `telefono` | String | Obligatorio, exactamente 10 dígitos numéricos. |
| `correo` | String | Obligatorio, único, en minúsculas y con formato válido. |
| `password` | String | Obligatorio, mínimo 8 caracteres, cifrado con bcrypt (`select: false`). |
| `rol` | String | `Encargado` o `Enfermero` (por defecto `Enfermero`). |
| `estado` | Boolean | Indica si la cuenta está habilitada (por defecto `true`). |
| `correoConfirmado` | Boolean | Indica si el correo fue confirmado (por defecto `false`). |
| `tokenConfirmacion` | String | Hash SHA-256 del token de confirmación (`select: false`). |
| `tokenConfirmacionExpira` | Date | Expiración del token de confirmación (`select: false`). |
| `createdAt` / `updatedAt` | Date | Timestamps automáticos de Mongoose. |

> El documento completo del modelo está en `backend/src/docs/modelo-base-de-datos-usuarios.md`.

---

## Seguridad implementada

- **Hashing de contraseñas** con bcrypt (costo 12) mediante un hook `pre("save")`.
- **Campos sensibles ocultos** (`password`, `tokenConfirmacion`, `tokenConfirmacionExpira`) con `select: false`.
- **Tokens de confirmación** aleatorios (32 bytes) almacenados únicamente como hash SHA-256.
- **Expiración** de tokens de confirmación (30 minutos) y de sesión (`JWT_EXPIRES_IN`).
- **JWT firmado con HS256** usando una clave secreta del entorno.
- **Rutas protegidas** por token y por rol.
- **Validación** de datos en backend (esquema + controlador) y frontend (Zod).
- **Variables de entorno** para credenciales; los archivos `.env` están en `.gitignore`.

---

## Solución de problemas

| Problema | Causa probable | Solución |
| --- | --- | --- |
| `Error al intentar conectar con la base de datos` | `MONGO_URI` incorrecta o IP no permitida. | Verifica la cadena de conexión y, en Atlas, agrega tu IP en *Network Access*. |
| El registro responde `503` | Falló el envío del correo. | Revisa `EMAIL_USER` y `EMAIL_APP_PASSWORD`; confirma que la contraseña de aplicación de Gmail es correcta. |
| Login responde `403` "Debes confirmar tu correo" | La cuenta no fue confirmada. | Abre el enlace recibido por correo (válido por 30 min) o solicita un nuevo registro. |
| El frontend no conecta con la API | `VITE_API_URL` incorrecta o backend apagado. | Verifica `frontend/.env` y que el backend esté en `http://localhost:3000`. |
| Error de CORS en el navegador | El puerto del frontend no es `5173`. | Actualiza `origin` en `backend/src/app.js` o usa el puerto `5173`. |
| Swagger no carga las rutas | Backend iniciado desde otra carpeta. | Ejecuta `npm run dev` desde `backend/`. |
| El enlace de confirmación apunta a un host incorrecto | `FRONTEND_URL` mal configurada. | Ajusta `FRONTEND_URL` en `backend/.env`. |
| `npm install` falla por versión de Node | Node demasiado antiguo. | Usa Node.js 20 o superior. |

---

## Estado actual del proyecto

- **Módulo de autenticación:** implementado (registro, confirmación por correo, login, perfil y ruta de administración).
- **Módulo de pacientes:** el dashboard del frontend (`dashboardService.js`) consume `GET /pacientes`, pero ese endpoint **aún no está implementado** en el backend. Hasta que se agregue, el panel puede mostrar un estado vacío o un error controlado.
- **Pruebas automatizadas:** no configuradas todavía (`npm test` es un placeholder).

---

Desarrollado como parte del proyecto de diseño web para el personal de enfermería.
