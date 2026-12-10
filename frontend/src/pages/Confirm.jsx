import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Plus,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { confirmarCuenta } from "../services/authService.js"; // ajusta según tu servicio

function Confirm() {
  const { token } = useParams();
  const peticionRef = useRef(null);
  const [estado, setEstado] = useState("cargando"); // "cargando" | "exito" | "error"
  const [mensaje, setMensaje] = useState("Verificando tu enlace de confirmación...");

  useEffect(() => {
    let activo = true;

    const verificarToken = async () => {
      if (!token) {
        if (activo) {
          setEstado("error");
          setMensaje("El enlace de confirmación no contiene un token válido.");
        }
        return;
      }

      try {
        if (typeof confirmarCuenta === "function") {
          if (!peticionRef.current || peticionRef.current.token !== token) {
            peticionRef.current = { token, promesa: confirmarCuenta(token) };
          }
          const respuesta = await peticionRef.current.promesa;
          if (activo) {
            setEstado("exito");
            setMensaje(
              respuesta?.message ||
                "Tu cuenta ha sido confirmada correctamente. Ya puedes iniciar sesión."
            );
          }
        } else if (activo) {
          setEstado("exito");
          setMensaje("Tu cuenta ha sido confirmada correctamente.");
        }
      } catch (err) {
        if (activo) {
          setEstado("error");
          setMensaje(
            err?.message ||
              "El enlace de confirmación es inválido o ha expirado."
          );
        }
      }
    };

    verificarToken();

    return () => {
      activo = false;
    };
  }, [token]);

  return (
    <main className="min-h-screen bg-[#F4F9FC] flex items-center justify-center p-4 lg:p-8 font-sans">
      <div className="w-full max-w-[1440px] min-h-[750px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[32px] overflow-hidden shadow-[0_20px_80px_rgba(20,60,90,0.08)]">

        {/* PANEL IZQUIERDO */}
        <section className="relative flex flex-col justify-between p-8 md:p-12 lg:p-16 overflow-hidden bg-gradient-to-br from-white via-[#F3FBFC] to-[#DDF5F3]">
          <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#14B8A6]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#38BDF8]/10 rounded-full blur-3xl" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14B8A6] flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Plus size={30} strokeWidth={4} className="text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-[#17365D]">
              MediFlow
            </span>
          </div>

          <div className="relative z-10 mt-14 lg:mt-0">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-teal-100 text-[#0F9F9A] text-xs font-semibold mb-6 shadow-sm">
              <ShieldCheck size={15} />
              Validación de cuenta
            </span>

            <h1 className="text-4xl md:text-5xl xl:text-[58px] leading-[1.12] font-bold text-[#17365D] tracking-tight">
              Tu trabajo,
              <span className="block text-[#14B8A6]">
                su bienestar.
              </span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-slate-500 max-w-lg leading-relaxed">
              Validamos tu acceso para que puedas consultar horarios de medicación
              y gestionar tus turnos de forma segura.
            </p>
          </div>

          <div className="relative z-10 mt-10 text-xs text-slate-400">
            Tecnología al servicio del bienestar.
          </div>
        </section>

        {/* PANEL DERECHO */}
        <section className="flex items-center justify-center p-6 md:p-12 lg:p-16 bg-white">
          <div className="w-full max-w-md text-center lg:text-left">
            {estado === "cargando" && (
              <div className="w-16 h-16 rounded-2xl bg-[#E7F8F6] flex items-center justify-center text-[#14B8A6] mb-6 mx-auto lg:mx-0">
                <Loader2 size={32} className="animate-spin" />
              </div>
            )}

            {estado === "exito" && (
              <div className="w-16 h-16 rounded-2xl bg-[#E7F8F6] flex items-center justify-center text-[#14B8A6] mb-6 mx-auto lg:mx-0">
                <CheckCircle2 size={32} />
              </div>
            )}

            {estado === "error" && (
              <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 mb-6 mx-auto lg:mx-0">
                <AlertCircle size={32} />
              </div>
            )}

            <h2 className="text-3xl md:text-4xl font-bold text-[#17365D] tracking-tight">
              {estado === "cargando" && "Confirmando cuenta..."}
              {estado === "exito" && "¡Cuenta confirmada!"}
              {estado === "error" && "No se pudo confirmar"}
            </h2>

            <p className="mt-4 text-slate-500 text-sm md:text-base leading-relaxed">
              {mensaje}
            </p>

            <div className="mt-8 space-y-3">
              <Link
                to="/login"
                className="w-full h-14 flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9FAD] text-white font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:-translate-y-0.5 transition-all duration-200"
              >
                Ir a iniciar sesión
                <ArrowRight size={20} />
              </Link>

              {estado === "error" && (
                <Link
                  to="/register"
                  className="w-full h-13 py-3.5 px-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-[#17365D] hover:bg-slate-50 transition-colors"
                >
                  Volver a registrarme
                </Link>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-center lg:justify-start gap-2 text-xs text-slate-400">
              <Stethoscope size={16} className="text-teal-500" />
              MediFlow · Control de medicación y turnos
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Confirm;