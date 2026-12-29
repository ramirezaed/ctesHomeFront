"use client";

import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { contactedService } from "@/lib/services";
import { useQuery } from "@/lib/use-query";
import { useAuth } from "./auth-provider";
import { Pagination } from "./pagination";
import { PropertyCard } from "./property-card";

export function HistoryView() {
  const { status, user } = useAuth();
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const { data, error, loading, reload } = useQuery(
    status === "authenticated" ? `${user?.id}:${page}` : null,
    (signal) => contactedService.list(page, signal),
  );

  if (status === "anonymous") {
    return (
      <p>
        <Link href="/login" className="font-medium text-teal-700 underline">Ingresá</Link> para ver tu historial.
      </p>
    );
  }

  const run = async (action: () => Promise<void>) => {
    setActionError(undefined);
    setBusy(true);
    try {
      await action();
      reload();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const remove = (id: string) =>
    run(async () => {
      await contactedService.unmark(id);
      if (data?.items.length === 1 && page > 1) setPage(page - 1);
    });
  const clear = () => {
    if (!window.confirm("¿Vaciar todo el historial de propiedades contactadas?")) return;
    void run(async () => {
      await contactedService.clear();
      setPage(1);
    });
  };

  return (
    <section aria-busy={loading}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold">Propiedades contactadas</h1>
        {data && data.total > 0 && (
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={clear}>Vaciar historial</button>
        )}
      </div>
      {(error ?? actionError) && (
        <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error ?? actionError}</p>
      )}
      {!data && !error && <p>Cargando…</p>}
      {data?.total === 0 && <p>Todavía no marcaste ninguna propiedad.</p>}
      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map(({ property, contactedAt }) => (
              <PropertyCard key={property.id} property={property}>
                <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => remove(property.id)}>
                  Quitar
                </button>
                <span className="text-xs text-slate-500">{new Date(contactedAt).toLocaleDateString("es-AR")}</span>
              </PropertyCard>
            ))}
          </div>
          <Pagination page={data.page} limit={data.limit} total={data.total} onChange={setPage} />
        </>
      )}
    </section>
  );
}
