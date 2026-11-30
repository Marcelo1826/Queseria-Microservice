
"use client";

import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const { loginSession } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:9090/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreUsuario,
          contrasena,
        }),
      });

      const respuestaTexto = await res.text();

      if (!res.ok) {
        setError(respuestaTexto || "Usuario o contraseña incorrectos");
        return;
      }

      // Guarda la sesión y obtiene los roles del JWT
      const session = loginSession(respuestaTexto, nombreUsuario);

      // Redirección según el rol
      if (session.roles.includes("ADMINISTRADOR")) {
        router.replace("/admin");
      } else if (session.roles.includes("VENDEDOR")) {
        router.replace("/logistica");
      } else {
        router.replace("/");
      }

    } catch {
      setError("No se pudo iniciar sesión. Verifica la conexión y la validez del token.");
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-5">
          <div className="card bg-black text-white border-secondary p-4">

            <h2 className="text-warning mb-4 text-center">
              Iniciar Sesión
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">
                  Nombre de usuario
                </label>

                <input
                  type="text"
                  className="form-control bg-dark text-white border-secondary"
                  value={nombreUsuario}
                  onChange={(e) => setNombreUsuario(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">
                  Contraseña
                </label>

                <input
                  type="password"
                  className="form-control bg-dark text-white border-secondary"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="text-danger small">{error}</p>
              )}

              <button
                type="submit"
                className="btn btn-warning w-100 fw-bold"
              >
                Ingresar
              </button>
            </form>

            <p className="text-secondary text-center mt-3 mb-0">
              ¿No tienes cuenta?{" "}
              <Link href="/register" className="text-warning">
                Regístrate aquí
              </Link>
            </p>

          </div>
        </div>
      </div>
    </div>
  );
}
