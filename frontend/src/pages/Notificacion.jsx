import { useState } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  MailCheck,
  Pill,
  Plus,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

function Notificacion() {
  const location = useLocation();
  const correo =
    location.state?.correo ||
    localStorage.getItem("correoPendienteConfirmacion") ||
    "tu correo registrado";

  const [reenviando, setReenviando] = useState(false);
  const [reenviadoOk, setReenviadoOk] = useState(false);

  const manejarReenvio = async () => {
    setReenviando(true);
    setReenviadoOk(false);

    // Conecta aquí tu endpoint de reenvío si lo tienes en authService.js
    await new Promise((resolve) => setTimeout(resolve, 700));

    setReenviando(false);
    setReenviadoOk(true);
  };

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
              Paso final de activación
            </span>

            <h1 className="text-4xl md:text-5xl xl:text-[58px] leading-[1.12] font-bold text-[#17365D] tracking-tight">
              Revisa tu
              <span className="block text-[#14B8A6]">
                bandeja de entrada.
              </span>
            </h1>

            <p className="mt-6 text-base md:text-lg text-slate-500 max-w-lg leading-relaxed">
              Te enviamos un enlace de confirmación para activar tu perfil y
              comenzar a administrar horarios de medicación.
            </p>

            <div className="relative mt-12 max-w-lg mx-auto lg:mx-0">
              <div className="relative bg-white/80 backdrop-blur-md border border-white rounded-[28px] p-6 shadow-[0_20px_60px_rgba(20,80,100,0.10)]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">
                      ESTADO DE CUENTA
                    </p>
                    <p className="text-lg font-bold text-[#17365D]">
                      Pendiente de verificación
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                    <Stethoscope size={22} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-[#F0FAF9] rounded-2xl">
                    <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center text-teal-600 mb-3">
                      <UserRound size={21} />
                    </div>
                    <p className="text-xs text-slate-500">Acceso</p>
                    <p className="text-base font-bold text-[#17365D]">Verificado</p>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-2xl">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-3">
                      <Pill size={21} />
                    </div>
                    <p className="text-xs text-slate-500">Agenda</p>
                    <p className="text-base font-bold text-[#17365D]">Medicamentos</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-white">
                  <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                    <CalendarCheck size={22} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-[#17365D]">
                      Revisa spam o correo no deseado
                    </p>
                    <p className="text-xs text-slate-400">
                      A veces los filtros institucionales retienen el mensaje
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-10 text-xs text-slate-400">
            Tecnología al servicio del bienestar.
          </div>
        </section>

        {/* PANEL DERECHO */}
        <section className="flex items-center justify-center p-6 md:p-12 lg:p-16 bg-white">
          <div className="w-full max-w-md text-center lg:text-left">
            <div className="w-16 h-16 rounded-2xl bg-[#E7F8F6] flex items-center justify-center text-[#14B8A6] mb-6 mx-auto lg:mx-0">
              <MailCheck size={32} />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-[#17365D] tracking-tight">
              Revisa tu correo electrónico
            </h2>

            <p className="mt-4 text-slate-500 text-sm md:text-base leading-relaxed">
              Enviamos un mensaje de confirmación a{" "}
              <span className="font-semibold text-[#17365D] break-all">
                {correo}
              </span>
              . Haz clic en el enlace del correo para activar tu cuenta.
            </p>

            <div className="mt-6 p-4 rounded-2xl bg-[#F4F9FC] border border-slate-200/80 text-left space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#17365D]">
                Recomendaciones rápidas
              </p>
              <p className="text-xs text-slate-500">
                1. Abre el correo con asunto de activación de MediFlow.
              </p>
              <p className="text-xs text-slate-500">
                2. Si no aparece en unos minutos, revisa tu carpeta de spam.
              </p>
            </div>

            {reenviadoOk && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-xs font-medium text-[#0F9F9A]"
              >
                <CheckCircle2 size={16} className="shrink-0" />
                Hemos reenviado el enlace de confirmación a tu correo.
              </div>
            )}

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={manejarReenvio}
                disabled={reenviando}
                className="w-full h-13 py-3.5 px-5 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9FAD] text-white font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-70"
              >
                <RefreshCw size={18} className={reenviando ? "animate-spin" : ""} />
                {reenviando ? "Reenviando correo..." : "Reenviar correo de confirmación"}
              </button>

              <Link
                to="/login"
                className="w-full h-13 py-3.5 px-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-[#17365D] hover:bg-slate-50 transition-colors"
              >
                <ArrowLeft size={18} />
                Volver a iniciar sesión
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400">
                © {new Date().getFullYear()} MediFlow. Todos los derechos reservados.
              </p>
            </div>
          </div>
        </section>

      </div>
    </main>
  );
}

export default Notificacion;