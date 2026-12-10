import { z } from "zod";

const correo = z
  .string()
  .trim()
  .min(1, "Ingresa tu correo electrónico")
  .email("Ingresa un correo válido");

const texto = (campo, min, max) =>
  z
    .string()
    .trim()
    .min(1, `Ingresa ${campo}`)
    .min(min, `Debe tener al menos ${min} caracteres`)
    .max(max, `Máximo ${max} caracteres`);

export const loginSchema = z.object({
  correo,
  password: z.string().min(1, "Ingresa tu contraseña"),
});


export const registerSchema = z.object({
  nombre: texto("tus nombres", 3, 60),
  apellido: texto("tu apellido", 3, 60),
  celular: z
    .string()
    .trim()
    .min(1, "Ingresa tu número de celular")
    .regex(/^\d{10}$/, "El celular debe tener 10 dígitos (solo números)"),
  correo,
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "Incluye al menos una mayúscula")
    .regex(/[a-z]/, "Incluye al menos una minúscula")
    .regex(/\d/, "Incluye al menos un número"),
  confirmarPassword: z
      .string()
      .min(1, "Confirma tu contraseña"),
})
.refine(
      (data) => data.password === data.confirmarPassword,
      {
        message: "Las contraseñas no coinciden",
        path: ["confirmarPassword"],
      }
    )
    
export const erroresPorCampo = (error) => {
  const errores = {};
  for (const issue of error.issues) {
    const campo = issue.path[0];
    if (campo && !errores[campo]) errores[campo] = issue.message;
  }
  return errores;
};
