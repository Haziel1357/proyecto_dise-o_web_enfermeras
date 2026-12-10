//Configuración de axios y url del backend
import axios from "axios"
import useAuthStore from "../store/authStore.js"

const api= axios.create({
    baseURL: import.meta.env.VITE_API_URL
}); 

api.interceptors.request.use(
    (config) => {
        const token= useAuthStore.getState().token

        const esRutaPublica = 
            config.url === "/auth/login" ||
            config.url === "/auth/register" ||
            config.url?.startsWith("/auth/confirm/")
        
        const destino = new URL(api.getUri(config), window.location.origin)
        const origenAPI = new URL(api.defaults.baseURL, window.location.origin)

        if (token && !esRutaPublica && destino.origin === origenAPI.origin){
            config.headers.Authorization = `Bearer ${token}`
        }

        return config; 
    }, 
    (error)=>{
         return Promise.reject(error)
    }   
)

api.interceptors.response.use(
    (respuesta)=>{
        return respuesta;
    },
    (error)=>{
        const tokenActual= useAuthStore.getState().token; 
        const autorizacion= error.config?.headers?.Authorization
        
        if(error.response?.status === 401 && tokenActual && autorizacion === `Bearer ${tokenActual}`){
            useAuthStore.getState().cerrarSesion();
        }

        return Promise.reject(error);
    }

)



export default api; 
