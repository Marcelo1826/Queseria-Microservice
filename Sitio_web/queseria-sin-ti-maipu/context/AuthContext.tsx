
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
  loginSession: (token: string, fallbackUsername?: string) => UserSession;
  logout: () => void;
  hasRole: (role: string) => boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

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

function crearSesion(token: string, fallbackUsername = ""): UserSession {
  const payload = parseJwt(token);

  if (
    !payload ||
    typeof payload.exp !== "number" ||
    payload.exp * 1000 <= Date.now()
  ) {
    throw new Error("Token inválido o expirado");
  }

  const nombreUsuario =
    typeof payload.sub === "string" ? payload.sub : fallbackUsername;

  let roles: string[] = [];

  if (Array.isArray(payload.roles)) {
    roles = payload.roles.map((r: unknown) =>
      typeof r === "string"
        ? r
        : (r as { authority?: string })?.authority || ""
    );
  } else if (typeof payload.roles === "string") {
    roles = [payload.roles];
  }

  roles = roles
    .map((r) => r.toUpperCase().replace(/^ROLE_/, ""))
    .filter(Boolean);

  return { token, nombreUsuario, roles };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem("queseria_session");

      if (savedSession) {
        const session = JSON.parse(savedSession);
        setUser(crearSesion(session.token, session.nombreUsuario));
      }
    } catch {
      localStorage.removeItem("queseria_session");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loginSession = (token: string, fallbackUsername = "") => {
    const sessionData = crearSesion(token.trim(), fallbackUsername);

    setUser(sessionData);

    localStorage.setItem(
      "queseria_session",
      JSON.stringify(sessionData)
    );

    return sessionData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("queseria_session");
    router.push("/login");
  };

  const hasRole = (role: string) => {
    if (!user) return false;

    return user.roles.includes(
      role.toUpperCase().replace(/^ROLE_/, "")
    );
  };

  return (
    <AuthContext.Provider
      value={{ user, loginSession, logout, hasRole, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }

  return context;
};
