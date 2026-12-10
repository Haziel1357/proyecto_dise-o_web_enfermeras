import { z } from "zod";

// CONTRATO con el backend: estos son los campos que el frontend espera.
// Si tu compañero usa otros nombres, se cambian aquí (un solo lugar).
const id = z.union([z.string(), z.number()]);

// Actividad / recordatorio de un paciente
export const actividadSchema = z.object({
  id,
  hora: z.string(),             // "08:00" o fecha ISO ("2026-12-09T08:00:00")
  descripcion: z.string(),      // ej. "Insulina rápida" / "Control de signos"
  tipo: z.string().nullish(),   // "medicacion" | "control"
  estado: z.string().nullish(), // "pendiente" | "completada"
});

// Paciente asignado al enfermero, con sus actividades
export const pacienteSchema = z.object({
  id,
  nombre: z.string(),
  habitacion: z.string().nullish(),
  diagnostico: z.string().nullish(),
  estado: z.string().nullish(), // "Estable" | "Observación" | "Crítico"
  actividades: z
    .array(actividadSchema)
    .nullish()
    .transform((lista) => lista ?? []),
});

export const listaPacientesSchema = z.array(pacienteSchema);
