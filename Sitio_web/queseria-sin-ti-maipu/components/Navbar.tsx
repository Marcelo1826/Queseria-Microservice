"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, hasRole, loading } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-black border-bottom border-secondary shadow-sm">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold text-warning">
          Quesería Sin Ti Maipú
        </Link>

        <div className="navbar-nav me-auto">
          <Link href="/quesos" className="nav-link text-light">
            Catálogo de Quesos
          </Link>
          <Link href="/contacto" className="nav-link text-light">
            Contacto
          </Link>
          <Link href="/carrito" className="nav-link text-light">
            Carrito
          </Link>
        </div>

        {/* Sección de Sesión y Roles */}
        {!loading && (
          <div className="d-flex align-items-center gap-2">
            {!user ? (
              <>
                <Link href="/login" className="btn btn-outline-warning btn-sm">
                  Iniciar Sesión
                </Link>
                <Link href="/register" className="btn btn-warning btn-sm fw-bold">
                  Registrarse
                </Link>
              </>
            ) : (
              <>
                <span className="text-warning small me-2">
                  Hola, <strong>{user.nombreUsuario}</strong>
                </span>
                {hasRole("ADMIN") && (
                  <Link href="/admin" className="btn btn-outline-info btn-sm">
                    Panel Admin
                  </Link>
                )}
                <button onClick={logout} className="btn btn-outline-danger btn-sm">
                  Cerrar Sesión
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}