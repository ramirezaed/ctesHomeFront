import type { Property } from "@/lib/types";

const money = (value: number, currency: string) =>
  `${currency === "USD" ? "US$" : "$"} ${value.toLocaleString("es-AR")}`;

const rooms = (n: number | null) =>
  n === null ? null : n === 0 ? "Monoambiente" : n === 3 ? "3+ dormitorios" : `${n} dorm.`;

export function PropertyCard({ property: p, children }: { property: Property; children?: React.ReactNode }) {
  const tags = [
    rooms(p.habitaciones),
    p.acepta_mascotas === "si" && "Acepta mascotas",
    p.acepta_ninos === "si" && "Acepta niños",
    p.acepta_estudiantes === "si" && "Acepta estudiantes",
  ].filter((tag): tag is string => Boolean(tag));

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="aspect-4/3 bg-slate-100">
        {p.imagen_url && (
          // Fotos de dominios arbitrarios: next/image exigiría autorizar cada uno. Se manda el
          // Referer por defecto: algunos CDN (Remax) responden 403 sin él.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imagen_url} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
          {p.operacion} · {p.tipo_propiedad}
        </p>
        <p className="text-xl font-bold">
          {p.precio === null ? "Consultar precio" : money(p.precio, p.moneda)}
          {p.expensas !== null && (
            <span className="ml-2 text-sm font-normal text-slate-500">+ {money(p.expensas, "ARS")} expensas</span>
          )}
        </p>
        <h2 className="font-medium">{p.titulo}</h2>
        <p className="text-sm text-slate-600">{[p.barrio, p.ciudad, p.provincia].filter(Boolean).join(", ")}</p>
        <p className="line-clamp-2 text-sm text-slate-500">{p.descripcion_corta}</p>
        {tags.length > 0 && (
          <ul className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <li key={tag} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{tag}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <a href={p.url_original} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            Ver aviso
          </a>
          {children}
          <span className="ml-auto text-xs text-slate-400">{p.fuente}</span>
        </div>
      </div>
    </article>
  );
}
