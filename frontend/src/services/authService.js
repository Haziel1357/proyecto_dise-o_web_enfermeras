//Consumir login, registro y perfil

import api from "./api.js"

export const registrarUsuario = async (datos) => {
    const respuesta= await api.post("/auth/register", datos);
    return respuesta.data;
}

export const iniciarSesion= async (credenciales) => {
    const respuesta= await api.post("/auth/login", credenciales);
    return respuesta.data
}

export const obtenerPerfil= async()=>{
    const respuesta= await api.get("/auth/perfil");
    return respuesta.data
}

export const confirmarCuenta= async (token)=>{
    const respuesta= await api.post(`/auth/confirm/${token}`)
    return respuesta.data
}