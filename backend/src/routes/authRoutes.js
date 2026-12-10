
import express from "express";
import {
    registrarUsuario,
    iniciarSesion,
    confirmarCuenta,
    obtenerPerfil
} from "../controllers/authController.js";

import verificarToken from "../middleware/authMiddleware.js";
import autorizarRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Autenticación
 *     description: Registro, inicio de sesión y confirmación de cuentas.
 *   - name: Usuarios
 *     description: Operaciones relacionadas con los usuarios.
 *   - name: Administración
 *     description: Operaciones administrativas.
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrar un usuario
 *     tags: [Autenticación]
 *     description: Registra un usuario y envía un correo de confirmación.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - apellido
 *               - telefono
 *               - correo
 *               - password
 *               - confirmPassword
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: Haziel
 *               apellido:
 *                 type: string
 *                 example: Moncayo
 *               telefono:
 *                 type: string
 *                 example: "0998829492"
 *               correo:
 *                 type: string
 *                 example: ejemplo@gmail.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *               confirmPassword:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       201:
 *         description: Usuario registrado correctamente.
 *       400:
 *         description: Datos incorrectos o contraseñas diferentes.
 *       409:
 *         description: El correo ya está registrado.
 *       503:
 *         description: No se pudo enviar el correo de confirmación.
 */
router.post("/register", registrarUsuario);


/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *     description: Autentica al usuario y genera un token JWT.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - correo
 *               - password
 *             properties:
 *               correo:
 *                 type: string
 *                 example: ejemplo@gmail.com
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso.
 *       400:
 *         description: Datos incompletos.
 *       401:
 *         description: Credenciales incorrectas o cuenta no autorizada.
 */
router.post("/login", iniciarSesion);


/**
 * @swagger
 * /api/auth/confirm/{token}:
 *   post:
 *     summary: Confirmar correo electrónico
 *     tags: [Autenticación]
 *     description: Valida el token recibido por correo y confirma la cuenta.
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de confirmación enviado al correo.
 *     responses:
 *       200:
 *         description: Correo confirmado correctamente.
 *       400:
 *         description: Token inválido, expirado o ya utilizado.
 */
router.post("/confirm/:token", confirmarCuenta);


/**
 * @swagger
 * /api/auth/perfil:
 *   get:
 *     summary: Obtener perfil del usuario
 *     tags: [Usuarios]
 *     description: Obtiene los datos del usuario autenticado.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil obtenido correctamente.
 *       401:
 *         description: Token inválido, expirado o usuario no autorizado.
 */
router.get("/perfil", verificarToken, obtenerPerfil);


/**
 * @swagger
 * /api/auth/admin:
 *   get:
 *     summary: Acceder al área de administración
 *     tags: [Administración]
 *     description: Permite acceder únicamente a usuarios con rol Encargado.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Acceso autorizado.
 *       401:
 *         description: Usuario no autenticado.
 *       403:
 *         description: El usuario no tiene permisos suficientes.
 */
router.get(
    "/admin",
    verificarToken,
    autorizarRoles("Encargado"),
    (req, res) => {
        res.json({
            mensaje: "Bienvenido al área de administración"
        });
    }
);

export default router;
