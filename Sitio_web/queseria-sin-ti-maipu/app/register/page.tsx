"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [nombreUsuario, setNombreUsuario] = useState("");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setExito("");

    try {
      const res = await fetch("http://localhost:9090/auth/registrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreUsuario,
          correo,
          contrasena,
        }),
      });

      const mensaje = await res.text();

      if (!res.ok) {
        setError(mensaje || "No se pudo registrar el usuario");
        return;
      }

      setExito("Cuenta creada exitosamente. Redirigiendo al inicio de sesión...");
      setNombreUsuario("");
      setCorreo("");
      setContrasena("");

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch {
      setError("Error de conexión con el servidor");
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-5">
          <div className="card bg-black text-white border-secondary p-4">
            <h2 className="text-warning mb-4 text-center">Crear Cuenta</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Nombre de usuario</label>
                <input
                  type="text"
                  className="form-control bg-dark text-white border-secondary"
                  value={nombreUsuario}
                  onChange={(e) => setNombreUsuario(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control bg-dark text-white border-secondary"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="form-control bg-dark text-white border-secondary"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />
              </div>

              {error && <p className="text-danger small">{error}</p>}
              {exito && <p className="text-success small">{exito}</p>}

              <button type="submit" className="btn btn-warning w-100 fw-bold">
                Registrarse
              </button>
            </form>
            <p className="text-secondary text-center mt-3 mb-0">
              ¿Ya tienes cuenta?{" "}
              <Link href="/login" className="text-warning">
                Inicia sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}