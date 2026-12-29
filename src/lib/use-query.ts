"use client";

import { useCallback, useEffect, useState } from "react";
import { errorMessage } from "./api";

interface State<T> {
  key: string;
  data?: T;
  error?: string;
}

/**
 * Ejecuta `load` cada vez que cambia `key` (null = todavía no) y descarta respuestas viejas.
 * Mientras recarga conserva los datos anteriores.
 */
export function useQuery<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T>>({ key: "" });
  const fullKey = key === null ? null : `${key}#${version}`;

  useEffect(() => {
    if (fullKey === null) return;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => !controller.signal.aborted && setState({ key: fullKey, data }),
      (error) => !controller.signal.aborted && setState({ key: fullKey, error: errorMessage(error) }),
    );
    return () => controller.abort();
    // `load` se recrea en cada render: `key` es quien define cuándo volver a pedir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const loading = state.key !== fullKey;
  return { data: state.data, error: loading ? undefined : state.error, loading, reload };
}
