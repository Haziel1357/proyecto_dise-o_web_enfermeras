# Modelo de Base de Datos — Módulo de Usuarios

## a) Introducción

El módulo de usuarios se implementa sobre:

| Aspecto | Detalle |
| --- | --- |
| Motor de base de datos | **MongoDB** |
| ODM | **Mongoose** |
| Nombre de la base de datos | **`enfermeria`** (definida en la cadena de conexión `MONGO_URI` del archivo `.env`) |
| Colección | **`usuarios`** (Mongoose pluraliza el modelo `Usuario` según su convención) |
| Archivo de definición del esquema | `src/models/usuario.js` |
| Conexión | `src/config/database.js` mediante `mongoose.connect(process.env.MONGO_URI)` |

La colección `usuarios` almacena a las enfermeras y encargados del sistema, incluyendo los datos de identificación, credenciales de acceso (contraseña cifrada), rol, estado de la cuenta y la información necesaria para el flujo de activación por correo electrónico.

> Las credenciales de conexión (usuario y contraseña de MongoDB) no se incluyen en este documento por seguridad.

---

## b) Diagrama del modelo

```mermaid
erDiagram
    USUARIO {
        ObjectId _id PK
        string nombre
        string apellido
        string telefono
        string correo UK
        string password
        string rol
        boolean estado
        boolean correoConfirmado
        string tokenConfirmacion
        date tokenConfirmacionExpira
        date createdAt
        date updatedAt
    }
```

---

## c) Diccionario de datos

| Campo | Tipo | Obligatorio | Único | Valor por defecto | Validación | Descripción |
| --- | --- | --- | --- | --- | --- | --- |
| `_id` | ObjectId | Sí (auto) | Sí (PK) | Generado por MongoDB | — | Identificador único del documento. |
| `nombre` | String | Sí | No | — | `minlength: 3`, `trim` | Nombre de la enfermera/encargado. |
| `apellido` | String | Sí | No | — | `minlength: 3`, `trim` | Apellido de la enfermera/encargado. |
| `telefono` | String | Sí | No | — | `match: /^[0-9]{10}$/`, `trim` | Teléfono de contacto de 10 dígitos numéricos. |
| `correo` | String | Sí | **Sí (UK)** | — | `match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/`, `lowercase`, `trim` | Correo electrónico; se normaliza a minúsculas. |
| `password` | String | Sí | No | — | `minlength: 8`, `select: false` | Contraseña; se guarda hasheada con bcrypt (nunca en texto plano). |
| `rol` | String | No | No | `"Enfermero"` | `enum: ["Encargado", "Enfermero"]` | Rol del usuario dentro del sistema. |
| `estado` | Boolean | No | No | `true` | — | Indica si la cuenta está habilitada (activa) o deshabilitada. |
| `correoConfirmado` | Boolean | No | No | `false` | — | Indica si el correo fue confirmado (cuenta activada). |
| `tokenConfirmacion` | String | No | No | — | `select: false` | Hash SHA-256 del token de confirmación enviado por correo. |
| `tokenConfirmacionExpira` | Date | No | No | — | `select: false` | Fecha y hora de expiración del token de confirmación. |
| `createdAt` | Date | Sí (auto) | No | Generado por Mongoose | `timestamps: true` | Fecha de creación del documento. |
| `updatedAt` | Date | Sí (auto) | No | Generado por Mongoose | `timestamps: true` | Fecha de la última actualización del documento. |

---

## d) Reglas de validación y restricciones

- **`minlength: 3`** en `nombre` y `apellido`: el nombre y el apellido deben tener al menos 3 caracteres.
- **`match: /^[0-9]{10}$/`** en `telefono`: el teléfono debe contener exactamente 10 dígitos numéricos.
- **`match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/`** en `correo`: el correo debe tener un formato de dirección electrónica válido (texto, arroba, dominio y extensión).
- **`enum: ["Encargado", "Enfermero"]`** en `rol`: solo se admiten esos dos valores (sensible a mayúsculas/minúsculas).
- **`lowercase: true`** en `correo`: el correo se convierte automáticamente a minúsculas antes de guardarse.
- **`trim: true`** en `nombre`, `apellido`, `telefono` y `correo`: se eliminan los espacios en blanco al inicio y al final.
- **`required: true`** en `nombre`, `apellido`, `telefono`, `correo` y `password`.
- **`minlength: 8`** en `password`: la contraseña debe tener al menos 8 caracteres (validado antes del hash).

Además, a nivel de controlador (`registrarUsuario`) se valida que todos los campos sean strings no vacíos y que `password` coincida con `confirmPassword`.

---

## e) Índices

| Índice | Campos | Tipo | Origen |
| --- | --- | --- | --- |
| Índice de clave primaria | `_id` | Único (implícito) | Generado automáticamente por MongoDB. |
| Índice único de correo | `correo` | Único | Definido con `unique: true` en el esquema. |

No existen otros índices declarados explícitamente en el esquema; Mongoose crea el índice único de `correo` al iniciar la aplicación (comportamiento por defecto de `autoIndex`).

---

## f) Seguridad del modelo

El modelo implementa las siguientes medidas de seguridad, alineadas con los requerimientos del deber:

### 1. Contraseña cifrada con bcrypt (cost 12)

La contraseña nunca se almacena en texto plano. El hook `pre("save")` intercepta el guardado y, si el campo `password` fue modificado, lo reemplaza por su hash bcrypt con un factor de costo de 12:

```js
usuarioSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    this.password = await bcrypt.hash(this.password, 12);
});
```

### 2. Campos sensibles ocultos en las consultas (`select: false`)

Los campos `password`, `tokenConfirmacion` y `tokenConfirmacionExpira` están marcados con `select: false`, por lo que **no se devuelven por defecto** en las consultas ni en las respuestas de la API. Solo se obtienen de forma explícita (por ejemplo, `Usuario.findOne(...).select("+password")` en el inicio de sesión).

### 3. Método `compararPassword`

El método de instancia `compararPassword(password)` compara la contraseña ingresada con el hash almacenado usando `bcrypt.compare`, evitando comparaciones directas de texto plano:

```js
usuarioSchema.methods.compararPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};
```

### 4. Flujo de activación de la cuenta

1. Al registrarse, el usuario se crea con **`correoConfirmado: false`**.
2. El controlador genera un token aleatorio (`crypto.randomBytes(32).toString("hex")`), guarda únicamente su **hash SHA-256** en `tokenConfirmacion` y fija una expiración de **30 minutos** en `tokenConfirmacionExpira`.
3. Se envía por correo un enlace con el token en claro (`/confirm/:token`) para que el usuario confirme su cuenta.
4. En `confirmarCuenta`, se calcula el hash del token recibido y se busca un usuario cuyo `tokenConfirmacion` coincida, cuya expiración sea mayor a la fecha actual (`$gt: new Date()`) y que aún tenga `correoConfirmado: false`.
5. Si la validación es correcta, se marca `correoConfirmado: true` y se **invalida el token** eliminándolo con `$unset` (`tokenConfirmacion` y `tokenConfirmacionExpira`), de modo que el enlace no puede reutilizarse.
6. Mientras `correoConfirmado` sea `false`, el inicio de sesión se **bloquea** con un error `403` ("Debes confirmar tu correo antes de iniciar sesión").
7. Adicionalmente, el login verifica `estado`; si la cuenta está deshabilitada (`estado: false`), responde con `403` ("Usuario inactivo").

---

## g) Diagrama de estados de la cuenta

```mermaid
stateDiagram-v2
    [*] --> PendienteActivacion: Registro (correoConfirmado = false, estado = true)
    PendienteActivacion --> Activa: Confirma correo (correoConfirmado = true)
    Activa --> Inactiva: Administrador deshabilita (estado = false)
    Inactiva --> Activa: Administrador habilita (estado = true)
    Activa --> [*]
    note right of PendienteActivacion
        Login bloqueado (403):
        correo no confirmado
    end note
```

> **Nota sobre las transiciones:** en el backend actual **no existe ningún endpoint ni función que modifique el campo `estado`**. El código solo lo *lee* (en `iniciarSesion`, en `authMiddleware` y en `obtenerPerfil`). Por lo tanto, las transiciones `Activa ⇄ Inactiva` (habilitar/deshabilitar la cuenta) corresponden a **funcionalidad prevista** y no están implementadas todavía. La transición `PendienteActivación → Activa` (§f) sí está implementada en `confirmarCuenta`.

### Mapa de estados de la cuenta

| Estado | `correoConfirmado` | `estado` | Descripción |
| --- | --- | --- | --- |
| Pendiente de activación | `false` | `true` | Usuario recién registrado que aún no confirma su correo. El login está bloqueado (403). |
| Activo | `true` | `true` | Cuenta confirmada y habilitada. Puede iniciar sesión y usar rutas protegidas. |
| Inactivo | `true` o `false` | `false` | Cuenta deshabilitada. El login responde 403 "Usuario inactivo" y las rutas protegidas rechazan el token. *(Transición prevista, sin endpoint que la active.)* |

---

## h) Ejemplos de documentos JSON

> Datos **ficticios** de ejemplo. Los hashes de contraseña son ilustrativos (formato bcrypt de 60 caracteres) y **no** corresponden a ninguna contraseña real.

### h.1) Usuario pendiente de activación

`correoConfirmado = false`; conserva el `tokenConfirmacion` (hash SHA-256) y su fecha de expiración.

```json
{
  "_id": "675f1c2a9e4b8a3d1c7e0b21",
  "nombre": "Lucía",
  "apellido": "Ramírez",
  "telefono": "0991234567",
  "correo": "lucia.ramirez@example.com",
  "password": "$2b$12$Q7Zx3vT0kY9r1aB2cD3eFuV6wXyZ8aB1cD2eF3gH4iJ5kL6mN7oP8",
  "rol": "Enfermero",
  "estado": true,
  "correoConfirmado": false,
  "tokenConfirmacion": "3f786850e387550fdab836ed7e6dc881de23001b3a5a4b6c3d2e1f0a9b8c7d6e",
  "tokenConfirmacionExpira": "2026-12-05T14:30:00.000Z",
  "createdAt": "2026-12-05T14:00:00.000Z",
  "updatedAt": "2026-12-05T14:00:00.000Z"
}
```

### h.2) Usuario activo

`correoConfirmado = true`; **no** contiene `tokenConfirmacion` ni `tokenConfirmacionExpira`, porque se eliminan con `$unset` al confirmar la cuenta.

```json
{
  "_id": "675f1c2a9e4b8a3d1c7e0b22",
  "nombre": "Ana",
  "apellido": "Pérez",
  "telefono": "0987654321",
  "correo": "ana.perez@example.com",
  "password": "$2b$12$R8aW4wU1lZ0s2bC3dE4fGvW7xYzA9bC2dE3fG4hI5jK6lM7nO8pQ",
  "rol": "Enfermero",
  "estado": true,
  "correoConfirmado": true,
  "createdAt": "2026-12-10T09:00:00.000Z",
  "updatedAt": "2026-12-10T09:15:00.000Z"
}
```

---

## Campos que NO se almacenan

| Campo | Motivo |
| --- | --- |
| `confirmPassword` | No forma parte del esquema `usuarioSchema`. Se valida únicamente en el frontend y en el backend dentro de `registrarUsuario` (`authController.js:33`) para comprobar que coincide con `password`. **Nunca se persiste en MongoDB.** |

---

## Mapeo con los requerimientos de seguridad

| # | Requerimiento | Estado | Dónde se implementa |
| --- | --- | --- | --- |
| 1 | Hash de contraseñas | **Cumple** | `usuario.js:67-73` (hook `pre("save")` con `bcrypt.hash(password, 12)`). |
| 2 | No almacenar contraseñas en texto plano | **Cumple** | `usuario.js:32-37` (`select: false`) y hook de hash; el valor persistido es siempre el hash bcrypt. |
| 3 | Validación de datos en frontend y backend | **Parcial** | Backend: `authController.js` (campos obligatorios, coincidencia de contraseñas) + validaciones del esquema (regex, `minlength`, `enum`). El frontend no se revisa desde este repositorio, por lo que la parte de frontend no puede verificarse aquí. |
| 4 | Correos únicos | **Cumple** | `usuario.js:27` (`unique: true`), verificación previa en `authController.js:41` y captura del error `11000` en `authController.js:98`. |
| 5 | Tokens seguros (aleatorios) | **Cumple** | `authController.js:50` (`crypto.randomBytes(32).toString("hex")`) y almacenamiento del **hash SHA-256** (`authController.js:52-55`). |
| 6 | Expiración de tokens | **Cumple** | `authController.js:57-59` (30 minutos) y verificación `tokenConfirmacionExpira > now` en `authController.js:201-203`. JWT de sesión con `expiresIn` en `generarToken.js:10`. |
| 7 | Rutas protegidas | **Cumple** | `authRoutes.js:150,170-179` (`verificarToken` + `autorizarRoles("Encargado")`); lógica en `authMiddleware.js`. |
| 8 | Uso de variables de entorno | **Cumple** | `JWT_SECRET` / `JWT_EXPIRES_IN` en `generarToken.js:7,10`; `MONGO_URI` en `config/database.js`; `FRONTEND_URL` en `authController.js:74`. |
| 9 | No exponer datos confidenciales | **Cumple** | `password`, `tokenConfirmacion` y `tokenConfirmacionExpira` con `select: false` (`usuario.js:36,54,58`); las respuestas del controlador devuelven solo campos públicos. |

---

## i) Código fuente del modelo

```js
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const usuarioSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
            minlength: 3
        },
        apellido: {
            type: String,
            required: true,
            trim: true,
            minlength: 3
        },
        telefono: {
            type: String,
            required: true,
            trim: true,
            match: /^[0-9]{10}$/
        },
        correo: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },
        rol: {
            type: String,
            enum: ["Encargado", "Enfermero"],
            default: "Enfermero"
        },
        estado: {
            type: Boolean,
            default: true
        },

        correoConfirmado: {
            type: Boolean,
            default: false
        },
        tokenConfirmacion: {
            type: String,
            select: false
        },
        tokenConfirmacionExpira: {
            type: Date,
            select: false
        }
    },
    {
        timestamps: true
    }
);

// Esto que estpa aquí es cuando ya guardo el usuario
usuarioSchema.pre("save", async function () {
    if (!this.isModified("password")){
        return;
    };

    this.password = await bcrypt.hash(this.password, 12);
});

usuarioSchema.methods.compararPassword = async function (password) {
    return await bcrypt.compare(password, this.password);
} 

const Usuario = mongoose.model("Usuario", usuarioSchema);

export default Usuario;
```
