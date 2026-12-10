
import api from "./api.js";
import { listaPacientesSchema } from "../schemas/dashboardSchemas.js";

// Acepta tanto [ ... ] como { pacientes: [ ... ] }
const comoLista = (datos) =>
  Array.isArray(datos) ? datos : Array.isArray(datos?.pacientes) ? datos.pacientes : [];

export const obtenerPacientes = async () => {
  const respuesta = await api.get("/pacientes");
  return listaPacientesSchema.parse(comoLista(respuesta.data));
};