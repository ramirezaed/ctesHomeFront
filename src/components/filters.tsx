const PROVINCES = [
  "Buenos Aires", "Ciudad Autónoma de Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes",
  "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones", "Neuquén", "Río Negro",
  "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán",
];

const SELECTS: { name: string; label: string; options: [string, string][] }[] = [
  { name: "operacion", label: "Operación", options: [["", "Todas"], ["alquiler", "Alquiler"], ["venta", "Venta"]] },
  {
    name: "tipo_propiedad",
    label: "Tipo",
    options: [["", "Todos"], ["casa", "Casa"], ["departamento", "Departamento"], ["duplex", "Dúplex"], ["otro", "Otro"]],
  },
  {
    name: "habitaciones",
    label: "Dormitorios",
    options: [["", "Todos"], ["monoambiente", "Monoambiente"], ["1", "1"], ["2", "2"], ["3+", "3 o más"]],
  },
];

const CHECKS: [string, string][] = [
  ["acepta_mascotas", "Acepta mascotas"],
  ["acepta_ninos", "Acepta niños"],
  ["acepta_estudiantes", "Acepta estudiantes"],
  ["incluir_no_especificado", "Incluir los que no lo aclaran"],
];

interface Props {
  values: URLSearchParams;
  showContacted: boolean;
  onApply: (params: URLSearchParams) => void;
}

export function Filters({ values, showContacted, onApply }: Props) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [name, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) params.set(name, value.trim());
    }
    // La moneda solo filtra junto a un precio máximo.
    if (!params.has("precio_max")) params.delete("moneda");
    onApply(params);
  };
  const checks = showContacted ? [...CHECKS, ["incluir_contactadas", "Mostrar contactadas"] as const] : CHECKS;

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      {SELECTS.map(({ name, label, options }) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <select name={name} defaultValue={values.get(name) ?? ""} className="field mt-1">
            {options.map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
        </label>
      ))}
      <label className="block text-sm font-medium">
        Provincia
        <input name="provincia" list="provinces" defaultValue={values.get("provincia") ?? ""} className="field mt-1" />
        <datalist id="provinces">
          {PROVINCES.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </label>
      <fieldset className="text-sm font-medium">
        <legend>Precio máximo</legend>
        <div className="mt-1 flex gap-2">
          <select name="moneda" defaultValue={values.get("moneda") ?? "ARS"} aria-label="Moneda" className="field w-24">
            <option value="ARS">$</option>
            <option value="USD">US$</option>
          </select>
          <input
            name="precio_max" type="number" min="1" step="any" aria-label="Precio máximo"
            defaultValue={values.get("precio_max") ?? ""} className="field"
          />
        </div>
      </fieldset>
      <div className="space-y-1">
        {checks.map(([name, label]) => (
          <label key={name} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={name} value="true" defaultChecked={values.get(name) === "true"} />
            {label}
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary flex-1">Buscar</button>
        <button type="button" className="btn btn-secondary" onClick={() => onApply(new URLSearchParams())}>
          Limpiar
        </button>
      </div>
    </form>
  );
}
