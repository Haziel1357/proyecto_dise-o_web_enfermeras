// Campo de formulario reutilizable: etiqueta + icono + input + mensaje de error
const Campo = ({ id, label, icono: Icono, error, derecha, ...input }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold text-[#17365D] mb-2">
      {label}
    </label>

    <div className="relative">
      <Icono
        size={19}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`w-full h-14 pl-12 ${derecha ? "pr-12" : "pr-4"} rounded-xl border bg-white text-sm text-[#17365D] placeholder:text-slate-400 outline-none transition-all focus:ring-4 ${
          error
            ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
            : "border-slate-200 focus:border-[#14B8A6] focus:ring-teal-500/10"
        }`}
        {...input}
      />

      {derecha}
    </div>

    {error && (
      <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-600">
        {error}
      </p>
    )}
  </div>
);

export default Campo;