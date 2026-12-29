import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { User } from "./types";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  withCredentials: true, // envía la cookie HttpOnly del refresh token
  timeout: 20_000,
});

export interface Session {
  user: User;
  accessToken: string;
}

/** Marca no sensible: evita pedir /refresh a quien nunca inició sesión. */
const SESSION_HINT = "cteshome.session";

// El access token vive solo en memoria: no queda al alcance de un XSS en el almacenamiento.
let accessToken: string | null = null;
let onSessionLost: () => void = () => {};
let refreshing: Promise<Session | null> | null = null;

export function setSession(session: Session | null): void {
  accessToken = session?.accessToken ?? null;
  if (session) localStorage.setItem(SESSION_HINT, "1");
  else localStorage.removeItem(SESSION_HINT);
}

export function subscribeSessionLost(listener: () => void): void {
  onSessionLost = listener;
}

async function requestRefresh(): Promise<Session | null> {
  if (!localStorage.getItem(SESSION_HINT)) return null;
  try {
    const { data } = await api.post<Session>("/auth/refresh");
    setSession(data);
    return data;
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
    setSession(null);
    onSessionLost();
    return null;
  }
}

/**
 * El backend rota el refresh token y cierra todas las sesiones si se reutiliza uno,
 * así que nunca debe haber dos /refresh en paralelo, ni siquiera entre pestañas.
 */
async function lockedRefresh(): Promise<Session | null> {
  if (!navigator.locks) return requestRefresh();
  return await navigator.locks.request("cteshome.refresh", requestRefresh);
}

export function refreshSession(): Promise<Session | null> {
  refreshing ??= lockedRefresh().finally(() => (refreshing = null));
  return refreshing;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

type RetriableConfig = InternalAxiosRequestConfig & { retried?: boolean };

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetriableConfig | undefined;
  const expired = error.response?.status === 401 && config && !config.url?.startsWith("/auth/");
  if (!expired || config.retried) throw error;
  config.retried = true;
  if (!(await refreshSession())) throw error;
  return api(config);
});

interface ApiErrorBody {
  error?: { message?: string; details?: { path: string; message: string }[] };
}

export function errorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return "Ocurrió un error inesperado";
  if (!error.response) return "No se pudo conectar con el servidor";
  const { message, details } = error.response.data?.error ?? {};
  if (details?.length) return details.map((d) => `${d.path}: ${d.message}`).join(". ");
  return message ?? "Ocurrió un error inesperado";
}
