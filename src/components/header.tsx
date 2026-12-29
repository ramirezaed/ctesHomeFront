"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { useAuth } from "./auth-provider";

export function Header() {
  const { status, user, logout } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string>();

  const handleLogout = async () => {
    setError(undefined);
    try {
      await logout();
      router.push("/");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="mr-auto text-lg font-bold text-teal-800">
          CtesHome
        </Link>
        {status === "authenticated" && (
          <>
            <span className="text-sm text-slate-600">Hola, {user?.nombre}</span>
            <Link href="/historial" className="btn btn-secondary">
              Contactadas
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Salir
            </button>
          </>
        )}
        {status === "anonymous" && (
          <>
            <Link href="/login" className="btn btn-secondary">
              Ingresar
            </Link>
            <Link href="/registro" className="btn btn-primary">
              Crear cuenta
            </Link>
          </>
        )}
      </nav>
      {error && <p role="alert" className="bg-red-50 px-4 py-2 text-center text-sm text-red-700">{error}</p>}
    </header>
  );
}
