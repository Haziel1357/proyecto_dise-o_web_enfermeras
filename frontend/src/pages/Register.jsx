import { useState } from "react";
import { Link } from "react-router";
import {
    ArrowRight,
    CalendarCheck,
    CheckCircle2,
    LockKeyhole,
    Mail,
    Phone,
    Pill,
    Plus,
    ShieldCheck,
    Stethoscope,
    User,
    UserRound,
} from "lucide-react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { registrarUsuario } from "../services/authService";
import Campo from "../components/Campo";
import { registerSchema, erroresPorCampo } from "../schemas/authSchemas";

const FORMULARIO_VACIO = {
    nombre: "",
    apellido: "",
    direccion: "",
    celular: "",
    correo: "",
    password: "",
    confirmarPassword: "",
};

export const Register = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
    const [errores, setErrores] = useState({}); // errores de zod por campo
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");     // error que devuelve el servidor
    const [cargando, setCargando] = useState(false);

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setFormulario((previo) => ({ ...previo, [name]: value }));
        // Quita el error del campo mientras el usuario corrige
        if (errores[name]) setErrores((previo) => ({ ...previo, [name]: undefined }));
    };

    const manejarRegistro = async (e) => {
        e.preventDefault();
        setMensaje("");
        setError("");

        // Validación con zod antes de llamar al backend
        const resultado = registerSchema.safeParse(formulario);
        if (!resultado.success) {
            setErrores(erroresPorCampo(resultado.error));
            return;
        }
        setErrores({});
        setCargando(true);

        try {
            // resultado.data ya viene limpio (con trim aplicado)
            const datosRegistro = { ...resultado.data };
            delete datosRegistro.confirmarPassword;
            const respuesta = await registrarUsuario(datosRegistro);
            setMensaje(respuesta.mensaje);
            setFormulario(FORMULARIO_VACIO);
        } catch (err) {
            setError(
                err.response?.data?.mensaje ||
                "No se pudo registrar el usuario. Intenta nuevamente."
            );
        } finally {
            setCargando(false);
        }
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
                            Registro de personal de enfermería
                        </span>

                        <h1 className="text-4xl md:text-5xl xl:text-[58px] leading-[1.12] font-bold text-[#17365D] tracking-tight">
                            Tu trabajo,
                            <span className="block text-[#14B8A6]">
                                su bienestar.
                            </span>
                        </h1>

                        <p className="mt-6 text-base md:text-lg text-slate-500 max-w-lg leading-relaxed">
                            Crea tu cuenta para organizar horarios de medicación, dosis pendientes
                            y seguimiento clínico con claridad.
                        </p>

                        <div className="relative mt-12 max-w-lg mx-auto lg:mx-0">
                            <div className="relative bg-white/80 backdrop-blur-md border border-white rounded-[28px] p-6 shadow-[0_20px_60px_rgba(20,80,100,0.10)]">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <p className="text-xs text-slate-400 font-medium">
                                            CONTROL DE MEDICACIÓN
                                        </p>
                                        <p className="text-lg font-bold text-[#17365D]">
                                            Horarios y dosis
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
                                        <p className="text-xs text-slate-500">Pacientes</p>
                                        <p className="text-xl font-bold text-[#17365D]">Turnos</p>
                                    </div>

                                    <div className="p-4 bg-blue-50 rounded-2xl">
                                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-3">
                                            <Pill size={21} />
                                        </div>
                                        <p className="text-xs text-slate-500">Fármacos</p>
                                        <p className="text-xl font-bold text-[#17365D]">Horarios</p>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-white">
                                    <div className="w-11 h-11 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                                        <CalendarCheck size={22} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-bold text-[#17365D]">
                                            Verificación por correo
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            Activación rápida y segura de tu cuenta
                                        </p>
                                    </div>
                                    <CheckCircle2 className="text-teal-500" size={22} />
                                </div>
                            </div>

                            <div className="absolute -right-4 -top-5 bg-white p-3 rounded-2xl shadow-lg hidden md:flex items-center gap-2">
                                <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                                    <Plus size={22} />
                                </div>
                                <span className="text-xs font-semibold text-[#17365D]">
                                    MediFlow
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 mt-10 text-xs text-slate-400">
                        Tecnología al servicio del bienestar.
                    </div>
                </section>

                {/* PANEL DERECHO */}
                <section className="flex items-center justify-center p-6 md:p-12 lg:p-16 bg-white">
                    <div className="w-full max-w-md">
                        <div className="mb-8">
                            <div className="w-14 h-14 rounded-2xl bg-[#E7F8F6] flex items-center justify-center text-[#14B8A6] mb-6">
                                <Stethoscope size={28} />
                            </div>

                            <h2 className="text-3xl md:text-4xl font-bold text-[#17365D] tracking-tight">
                                Crea tu cuenta
                            </h2>

                            <p className="mt-3 text-slate-500 text-sm md:text-base">
                                Completa tus datos para comenzar a gestionar horarios en MediFlow.
                            </p>
                        </div>

                        <form onSubmit={manejarRegistro} noValidate className="space-y-5">
                            <Campo
                                id="nombre"
                                label="Nombres"
                                icono={User}
                                type="text"
                                value={formulario.nombre}
                                onChange={manejarCambio}
                                placeholder="Ej. Valeria"
                                autoComplete="given-name"
                                error={errores.nombre}
                            />

                            <Campo
                                id="apellido"
                                label="Apellido"
                                icono={User}
                                type="text"
                                value={formulario.apellido}
                                onChange={manejarCambio}
                                placeholder="Ej. Rojas Mendoza"
                                autoComplete="family-name"
                                error={errores.apellido}
                            />

                            <Campo
                                id="celular"
                                label="Celular"
                                icono={Phone}
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                value={formulario.celular}
                                onChange={manejarCambio}
                                placeholder="Ej. 0999999999"
                                autoComplete="tel"
                                error={errores.celular}
                            />

                            <Campo
                                id="correo"
                                label="Correo electrónico"
                                icono={Mail}
                                type="email"
                                value={formulario.correo}
                                onChange={manejarCambio}
                                placeholder="ejemplo@hospital.com"
                                autoComplete="email"
                                error={errores.correo}
                            />

                            <Campo
                                id="password"
                                label="Contraseña"
                                icono={LockKeyhole}
                                type={showPassword ? "text" : "password"}
                                value={formulario.password}
                                onChange={manejarCambio}
                                placeholder="Mínimo 8 caracteres"
                                autoComplete="new-password"
                                error={errores.password}
                                derecha={
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#14B8A6] transition-colors"
                                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                    >
                                        {showPassword ? <MdVisibilityOff size={20} /> : <MdVisibility size={20} />}
                                    </button>
                                }
                            />

                            <Campo
                                id="confirmarPassword"
                                label="Confirmar contraseña"
                                icono={LockKeyhole}
                                type={showConfirmPassword ? "text" : "password"}
                                value={formulario.confirmarPassword}
                                onChange={manejarCambio}
                                placeholder="Repite tu contraseña"
                                autoComplete="new-password"
                                error={errores.confirmarPassword}
                                derecha={
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#14B8A6] transition-colors"
                                        aria-label={
                                            showConfirmPassword
                                                ? "Ocultar contraseña"
                                                : "Mostrar contraseña"
                                        }
                                    >
                                        {showConfirmPassword ? (
                                            <MdVisibilityOff size={20} />
                                        ) : (
                                            <MdVisibility size={20} />
                                        )}
                                    </button>
                                }
                            />

                            {mensaje && (
                                <p role="status" className="text-teal-700 text-sm">
                                    {mensaje}
                                </p>
                            )}
                            {error && (
                                <p role="alert" className="text-red-600 text-sm my-3">
                                    {error}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={cargando}
                                className="w-full h-14 flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9FAD] text-white font-semibold shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70"
                            >
                                {cargando ? "Creando cuenta..." : "Crear cuenta"}
                                <ArrowRight size={20} />
                            </button>
                        </form>

                        <p className="mt-6 text-center text-sm text-slate-500">
                            ¿Ya tienes una cuenta?{" "}
                            <Link to="/login" className="font-semibold text-[#0F9F9A] hover:underline">
                                Inicia sesión
                            </Link>
                        </p>

                        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                            <ShieldCheck size={16} className="text-teal-500" />
                            Registro protegido en MediFlow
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
};

export default Register;
