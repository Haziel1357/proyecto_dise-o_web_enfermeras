import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
  Activity,
  AlertCircle,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogOut,
  Pill,
  Plus,
  RefreshCw,
  UserRound,
  Users,
} from "lucide-react";
import useAuth from "../hooks/useAuth";
import { obtenerPacientes } from "../services/dashboardService";

const ESTADOS_PACIENTE = {
  estable: "bg-teal-50 text-teal-700",
  observacion: "bg-amber-50 text-amber-700",
  critico: "bg-red-50 text-red-600",
};

const claseEstado = (estado) => {
  const clave = String(estado ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return ESTADOS_PACIENTE[clave] || "bg-slate-100 text-slate-600";
};

// Muestra "08:00" tanto si llega "08:00" como una fecha ISO
const formatearHora = (hora) => {
  if (/^\d{2}:\d{2}/.test(hora)) return hora.slice(0, 5);
  const fecha = new Date(hora);
  return Number.isNaN(fecha.getTime())
    ? hora
    : fecha.toLocaleTimeString("es-EC", { hour: "2-digit", minute: "2-digit", hour12: false });
};

const estaPendiente = (actividad) => actividad.estado !== "completada";
const ordenarPorHora = (a, b) => String(a.hora).localeCompare(String(b.hora));

const saludo = () => {
  const hora = new Date().getHours();
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
};

const fechaHoy = new Intl.DateTimeFormat("es-EC", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

// Tarjeta de resumen
const Resumen = ({ icono: Icono, titulo, valor, detalle, color }) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5 flex items-center gap-4 shadow-[0_10px_30px_rgba(20,80,100,0.04)]">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
      <Icono size={23} />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-slate-400 font-medium">{titulo}</p>
      <p className="text-2xl font-bold text-[#17365D] leading-tight">{valor}</p>
      {detalle && <p className="text-xs text-slate-400 truncate">{detalle}</p>}
    </div>
  </div>
);

// Una actividad (recordatorio) dentro de la tarjeta del paciente
const FilaActividad = ({ actividad, esProxima }) => {
  const completada = !estaPendiente(actividad);
  const Icono = actividad.tipo === "control" ? Activity : Pill;

  return (
    <li
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl ${esProxima ? "bg-[#F0FAF9] border border-teal-200" : "border border-transparent"
        }`}
    >
      <span className={`w-12 text-sm font-bold shrink-0 ${completada ? "text-slate-300" : "text-[#17365D]"}`}>
        {formatearHora(actividad.hora)}
      </span>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${completada ? "bg-slate-50 text-slate-300" : "bg-blue-50 text-blue-600"}`}>
        <Icono size={16} />
      </div>
      <span className={`flex-1 min-w-0 text-sm truncate ${completada ? "text-slate-400 line-through" : "text-[#17365D] font-medium"}`}>
        {actividad.descripcion}
      </span>
      {completada && <CheckCircle2 size={18} className="text-teal-500 shrink-0" aria-label="Completada" />}
      {esProxima && (
        <span className="text-[10px] font-semibold text-[#0F9F9A] bg-white border border-teal-200 rounded-full px-2 py-0.5 shrink-0">
          Próxima
        </span>
      )}
    </li>
  );
};

// Tarjeta de un paciente con sus recordatorios
const TarjetaPaciente = ({ paciente, proxima }) => {
  const actividades = [...paciente.actividades].sort(ordenarPorHora);
  const pendientes = actividades.filter(estaPendiente).length;

  return (
    <article className="bg-white rounded-[24px] border border-slate-100 p-6 shadow-[0_10px_30px_rgba(20,80,100,0.04)]">
      <header className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#E7F8F6] text-[#14B8A6] flex items-center justify-center shrink-0">
          <UserRound size={24} />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-[#17365D] truncate">{paciente.nombre}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
            {paciente.habitacion && (
              <>
                <BedDouble size={14} className="shrink-0" />
                <span className="shrink-0">{paciente.habitacion}</span>
              </>
            )}
            {paciente.habitacion && paciente.diagnostico && <span>·</span>}
            {paciente.diagnostico && <span className="truncate">{paciente.diagnostico}</span>}
          </p>
        </div>

        {paciente.estado && (
          <span className={`text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${claseEstado(paciente.estado)}`}>
            {paciente.estado}
          </span>
        )}
      </header>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-500">Actividades y recordatorios</p>
          <p className="text-xs text-slate-400">
            {pendientes === 0 ? "Todo al día" : `${pendientes} pendiente${pendientes === 1 ? "" : "s"}`}
          </p>
        </div>

        {actividades.length === 0 ? (
          <p className="text-sm text-slate-400 py-4 text-center">Sin actividades programadas.</p>
        ) : (
          <ul className="space-y-1">
            {actividades.map((actividad) => (
              <FilaActividad
                key={actividad.id}
                actividad={actividad}
                esProxima={proxima?.pacienteId === paciente.id && proxima?.id === actividad.id}
              />
            ))}
          </ul>
        )}
      </div>
    </article>
  );
};

const EsqueletoTarjeta = () => (
  <div className="bg-white rounded-[24px] border border-slate-100 p-6 space-y-4" aria-busy="true" aria-label="Cargando">
    <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
    <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
    <div className="h-10 rounded-xl bg-slate-100 animate-pulse" />
  </div>
);

function Dashboard() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    obtenerPacientes()
      .then((lista) => {
        if (activo) setPacientes(lista);
      })
      .catch((err) => {
        if (!activo) return;
        if (err.response?.status === 404) return; // el módulo de pacientes aún no existe
        console.error(err);
        setError(
          err.name === "ZodError"
            ? "El servidor devolvió datos con un formato inesperado."
            : err.response?.data?.mensaje || "No se pudo cargar la información del panel."
        );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [recarga]);

  const reintentar = () => {
    setCargando(true);
    setError("");
    setRecarga((n) => n + 1);
  };

  // Total de pendientes y la próxima actividad entre todos los pacientes
  const { totalPendientes, proxima } = useMemo(() => {
    const pendientes = pacientes
      .flatMap((p) =>
        p.actividades.filter(estaPendiente).map((a) => ({ ...a, pacienteId: p.id, paciente: p.nombre }))
      )
      .sort(ordenarPorHora);
    return { totalPendientes: pendientes.length, proxima: pendientes[0] ?? null };
  }, [pacientes]);

  const nombreCompleto =
    `${usuario?.nombre ?? ""} ${usuario?.apellido ?? ""}`.trim() || "Profesional de enfermería";
  const primerNombre = usuario?.nombre?.split(" ")[0] || "";
  const iniciales = `${usuario?.nombre?.[0] ?? ""}${usuario?.apellido?.[0] ?? ""}`.toUpperCase();

  const cerrarSesion = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-h-screen w-full bg-[#F4F9FC] font-sans flex">

      {/* BARRA LATERAL */}
      <aside className="w-20 md:w-64 h-screen sticky top-0 bg-white border-r border-slate-100 flex flex-col items-center md:items-start p-4 md:p-6">

        <div className="flex items-center gap-3 mb-16">
          <div className="w-11 h-11 rounded-xl bg-[#14B8A6] flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Plus size={30} strokeWidth={4} className="text-white" />
          </div>
          <span className="hidden md:block text-2xl font-bold tracking-tight text-[#17365D]">
            MediFlow
          </span>
        </div>

        <nav className="w-full">
          <div className="flex items-center justify-center md:justify-start gap-3 p-3 rounded-xl bg-[#E7F8F6] text-[#0F9F9A]">
            <LayoutDashboard size={21} />
            <span className="hidden md:block text-sm font-semibold">Inicio</span>
          </div>
        </nav>

        <button
          type="button"
          onClick={cerrarSesion}
          className="mt-auto w-full flex items-center justify-center md:justify-start gap-3 p-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-red-500 transition-colors"
          aria-label="Cerrar sesión"
        >
          <LogOut size={21} />
          <span className="hidden md:block text-sm font-semibold">Cerrar sesión</span>
        </button>
      </aside>

      {/* CONTENIDO */}
      <section className="flex-1 min-w-0 p-6 md:p-10">

        {/* ENCABEZADO */}
        <header className="flex justify-between items-center mb-8 gap-4">
          <div className="min-w-0">
            <p className="text-sm text-slate-400 first-letter:uppercase">{fechaHoy}</p>
            <h1 className="text-2xl md:text-3xl font-bold text-[#17365D] mt-1 truncate">
              {saludo()}{primerNombre && `, ${primerNombre}`}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-[#17365D]">{nombreCompleto}</p>
              <p className="text-xs text-slate-400">Personal de enfermería</p>
            </div>
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#14B8A6] to-[#0D9FAD] text-white font-bold flex items-center justify-center shadow-lg shadow-teal-500/20">
              {iniciales || <UserRound size={22} />}
            </div>
          </div>
        </header>

        {/* ERROR */}
        {error && (
          <div role="alert" className="mb-6 flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-600">
            <AlertCircle size={20} className="shrink-0" />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={reintentar} className="inline-flex items-center gap-2 font-semibold hover:underline">
              <RefreshCw size={16} />
              Reintentar
            </button>
          </div>
        )}

        {/* RESUMEN */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Resumen
            icono={Users}
            titulo="Pacientes asignados"
            valor={cargando ? "…" : pacientes.length}
            color="bg-teal-50 text-teal-600"
          />
          <Resumen
            icono={CalendarClock}
            titulo="Actividades pendientes"
            valor={cargando ? "…" : totalPendientes}
            color="bg-blue-50 text-blue-600"
          />
          <Resumen
            icono={Clock}
            titulo="Próxima actividad"
            valor={cargando ? "…" : proxima ? formatearHora(proxima.hora) : "—"}
            detalle={!cargando && proxima ? `${proxima.paciente} · ${proxima.descripcion}` : undefined}
            color="bg-orange-50 text-orange-500"
          />
        </div>

        {/* PACIENTES ASIGNADOS */}
        <div className="mb-4">
          <h2 className="text-lg font-bold text-[#17365D]">Mis pacientes</h2>
          <p className="text-xs text-slate-400 mt-0.5">Con sus actividades y recordatorios del día</p>
        </div>

        {cargando ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <EsqueletoTarjeta />
            <EsqueletoTarjeta />
          </div>
        ) : pacientes.length === 0 ? (
          !error && <p className="text-sm text-slate-400 text-center py-16">No tienes pacientes asignados.</p>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {pacientes.map((paciente) => (
              <TarjetaPaciente key={paciente.id} paciente={paciente} proxima={proxima} />
            ))}
          </div>
        )}

        <footer className="mt-10 text-xs text-slate-400">
          MediFlow · Gestión médica inteligente
        </footer>
      </section>
    </main>
  );
}

export default Dashboard;
