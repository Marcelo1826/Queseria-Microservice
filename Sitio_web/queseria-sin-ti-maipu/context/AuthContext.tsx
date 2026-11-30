"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface UserSession {
  token: string;
  nombreUsuario: string;
  roles: string[];
}

interface AuthContextType {
  user: UserSession | null;
  loginSession: (token: string, fallbackUsername?: string) => void;
  logout: () => void;
  hasRole: (role: string) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Decodifica el payload del Token JWT generado por Spring Boot
function parseJwt(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Recupera la sesión desde localStorage al recargar la página
  useEffect(() => {
    const savedSession = localStorage.getItem("queseria_session");
    if (savedSession) {
      setUser(JSON.parse(savedSession));
    }
    setLoading(false);
  }, []);

  const loginSession = (token: string, fallbackUsername = "") => {
    const payload = parseJwt(token);
    const nombreUsuario = (payload?.sub as string) || fallbackUsername;

    let roles: string[] = [];
    if (Array.isArray(payload?.roles)) {
      roles = payload.roles.map((r: unknown) =>
        typeof r === "string" ? r : (r as { authority?: string })?.authority || ""
      );
    } else if (typeof payload?.roles === "string") {
      roles = [payload.roles];
    }

    const sessionData: UserSession = { token, nombreUsuario, roles };
    setUser(sessionData);
    localStorage.setItem("queseria_session", JSON.stringify(sessionData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("queseria_session");
    router.push("/login");
  };

  const hasRole = (role: string) => {
    if (!user) return false;
    return user.roles.some(
      (r) =>
        r.toUpperCase() === role.toUpperCase() ||
        r.toUpperCase() === `ROLE_${role.toUpperCase()}`
    );
  };

  return (
    <AuthContext.Provider value={{ user, loginSession, logout, hasRole, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
};