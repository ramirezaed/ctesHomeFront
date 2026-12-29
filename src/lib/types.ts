export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
}

export type Tristate = "si" | "no" | "no_especificado";

export interface Property {
  id: string;
  titulo: string;
  descripcion_corta: string;
  operacion: "alquiler" | "venta";
  tipo_propiedad: "casa" | "departamento" | "duplex" | "otro";
  precio: number | null;
  moneda: "ARS" | "USD" | "NO_ESPECIFICADO";
  expensas: number | null;
  provincia: string;
  ciudad: string;
  barrio: string | null;
  habitaciones: number | null;
  acepta_mascotas: Tristate;
  acepta_ninos: Tristate;
  acepta_estudiantes: Tristate;
  url_original: string;
  imagen_url: string | null;
  fuente: string;
}

export interface Page<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export type SearchResult = Property & { contactada: boolean };

export interface ContactedEntry {
  contactedAt: string;
  property: Property;
}
