"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { contactedService, propertyService } from "@/lib/services";
import type { SearchResult } from "@/lib/types";
import { useQuery } from "@/lib/use-query";
import { useAuth } from "./auth-provider";
import { Filters } from "./filters";
import { Pagination } from "./pagination";
import { PropertyCard } from "./property-card";

export function SearchView() {
  const router = useRouter();
  const params = useSearchParams();
  const { status } = useAuth();
  const query = params.toString();
  // Se espera a restaurar la sesión para no mostrar contactadas que después desaparecen.
  const { data, error, loading, reload } = useQuery(status === "loading" ? null : `${status}?${query}`, (signal) => {
    const request = new URLSearchParams(query);
    request.set("limit", "12");
    return propertyService.search(request, signal);
  });
  const [actionError, setActionError] = useState<string>();
  const [busyId, setBusyId] = useState<string>();

  const navigate = (next: URLSearchParams) => router.push(`/?${next}`);
  const goToPage = (page: number) => {
    const next = new URLSearchParams(query);
    next.set("page", String(page));
    navigate(next);
  };

  const toggleContacted = async ({ id, contactada }: SearchResult) => {
    setActionError(undefined);
    setBusyId(id);
    try {
      await (contactada ? contactedService.unmark(id) : contactedService.mark(id));
      reload();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-[17rem_1fr]">
      <aside>
        {/* La clave vuelve a montar el formulario cuando cambia la URL (atrás/adelante). */}
        <Filters key={query} values={params} showContacted={status === "authenticated"} onApply={navigate} />
      </aside>
      <section aria-busy={loading}>
        <h1 className="mb-3 text-lg font-semibold">
          {loading ? "Buscando…" : data ? `${data.total} propiedades` : "Propiedades"}
        </h1>
        {(error ?? actionError) && (
          <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error ?? actionError}</p>
        )}
        {!error && data?.items.length === 0 && !loading && <p>No hay propiedades con esos filtros.</p>}
        {!error && data && (
          <>
            <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-50" : ""}`}>
              {data.items.map((property) => (
                <PropertyCard key={property.id} property={property}>
                  {status === "authenticated" && (
                    <button
                      type="button" className="btn btn-secondary" disabled={busyId === property.id}
                      onClick={() => toggleContacted(property)}
                    >
                      {property.contactada ? "Desmarcar" : "Ya contacté"}
                    </button>
                  )}
                </PropertyCard>
              ))}
            </div>
            <Pagination page={data.page} limit={data.limit} total={data.total} onChange={goToPage} />
          </>
        )}
      </section>
    </div>
  );
}
