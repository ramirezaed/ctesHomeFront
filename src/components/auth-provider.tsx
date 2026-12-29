"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { refreshSession, setSession, subscribeSessionLost, type Session } from "@/lib/api";
import { authService, type RegisterInput } from "@/lib/services";
import type { User } from "@/lib/types";

interface AuthValue {
  status: "loading" | "authenticated" | "anonymous";
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  const open = useCallback((session: Session) => {
    setSession(session);
    setUser(session.user);
  }, []);

  useEffect(() => {
    subscribeSessionLost(() => setUser(null));
    refreshSession().then(
      (session) => setUser(session?.user ?? null),
      () => setUser(null), // sin conexión: se navega como anónimo y se reintenta al recargar
    );
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      status: user === undefined ? "loading" : user ? "authenticated" : "anonymous",
      user: user ?? null,
      login: async (email, password) => open(await authService.login(email, password)),
      register: async (input) => open(await authService.register(input)),
      logout: async () => {
        await authService.logout();
        setSession(null);
        setUser(null);
      },
    }),
    [user, open],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth requiere AuthProvider");
  return value;
}
