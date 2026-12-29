import { api, type Session } from "./api";
import type { ContactedEntry, Page, SearchResult } from "./types";

export interface RegisterInput {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
}

export const authService = {
  login: async (email: string, password: string) =>
    (await api.post<Session>("/auth/login", { email, password })).data,
  register: async (input: RegisterInput) => (await api.post<Session>("/auth/register", input)).data,
  logout: async () => void (await api.post("/auth/logout")),
};

export const propertyService = {
  search: async (params: URLSearchParams, signal: AbortSignal) =>
    (await api.get<Page<SearchResult>>("/properties", { params, signal })).data,
};

export const contactedService = {
  list: async (page: number, signal: AbortSignal) =>
    (await api.get<Page<ContactedEntry>>("/contacted", { params: { page, limit: 12 }, signal })).data,
  mark: async (id: string) => void (await api.post(`/contacted/${id}`)),
  unmark: async (id: string) => void (await api.delete(`/contacted/${id}`)),
  clear: async () => void (await api.delete("/contacted")),
};
