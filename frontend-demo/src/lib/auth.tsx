"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, ApiError } from "./api";
import { getToken } from "./api/client";
import type { RoleName, SessionUser } from "./types";

interface AuthCtx {
  user: SessionUser | null;
  loading: boolean;
  login: (loginId: string, password: string, portal: "student" | "staff") => Promise<SessionUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export const HOME: Record<RoleName, string> = {
  STUDENT: "/student",
  DEPARTMENT_STAFF: "/staff",
  ADMIN: "/admin",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        setUser(await api.auth.me());
        break;
      } catch (e) {
        if (e instanceof ApiError && e.status === 503) continue;
        setUser(null);
        break;
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const login = useCallback(async (loginId: string, password: string, portal: "student" | "staff") => {
    const res = await api.auth.login(loginId, password, portal);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await api.auth.logout();
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading, login, logout, refresh }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
}
