"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api";
import { useAuth } from "./auth-provider";

const FIELDS = {
  nombre: { label: "Nombre", type: "text", autoComplete: "given-name" },
  apellido: { label: "Apellido", type: "text", autoComplete: "family-name" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  password: { label: "Contraseña", type: "password", autoComplete: "current-password" },
} as const;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { status, login, register } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const isRegister = mode === "register";
  const names = isRegister ? (["nombre", "apellido", "email", "password"] as const) : (["email", "password"] as const);

  useEffect(() => {
    if (status === "authenticated") router.replace("/");
  }, [status, router]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "");
    setError(undefined);
    setSending(true);
    try {
      if (isRegister) {
        await register({ nombre: value("nombre"), apellido: value("apellido"), email: value("email"), password: value("password") });
      } else {
        await login(value("email"), value("password"));
      }
    } catch (e) {
      setError(errorMessage(e));
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <h1 className="text-xl font-bold">{isRegister ? "Crear cuenta" : "Ingresar"}</h1>
      {names.map((name) => (
        <label key={name} className="block text-sm font-medium">
          {FIELDS[name].label}
          <input
            name={name} required type={FIELDS[name].type} className="field mt-1"
            autoComplete={isRegister && name === "password" ? "new-password" : FIELDS[name].autoComplete}
            minLength={isRegister && name === "password" ? 8 : undefined}
          />
        </label>
      ))}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button type="submit" className="btn btn-primary w-full" disabled={sending}>
        {sending ? "Enviando…" : isRegister ? "Registrarme" : "Ingresar"}
      </button>
      <p className="text-center text-sm text-slate-600">
        {isRegister ? "¿Ya tenés cuenta? " : "¿No tenés cuenta? "}
        <Link href={isRegister ? "/login" : "/registro"} className="font-medium text-teal-700 underline">
          {isRegister ? "Ingresá" : "Registrate"}
        </Link>
      </p>
    </form>
  );
}
