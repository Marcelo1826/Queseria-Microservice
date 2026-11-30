
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout, hasRole, loading } = useAuth();
  const pathname = usePathname();

  const esAdmin = hasRole("ADMINISTRADOR");
  const esVendedor = hasRole("VENDEDOR");

  const esPaginaAuth =
    pathname === "/login" || pathname === "/register";

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-black border-bottom border-secondary shadow-sm">
      <div className="container">

        <Link
          href={esPaginaAuth ? "/" : esAdmin ? "/admin" : "/"}
          className="navbar-brand fw-bold text-warning"
        >
          Quesería Sin Ti Maipú
        </Link>

        {!esPaginaAuth && !loading && (
          <>
            <div className="navbar-nav me-auto">

              {esAdmin ? (
                <Link
                  href="/admin"
                  className="nav-link text-warning fw-bold"
                >
                  Panel de Administración
                </Link>
              ) : (
                <>
                  <Link
                    href="/quesos"
                    className="nav-link text-light"
                  >
                    Catálogo de Quesos
                  </Link>

                  {!esVendedor && (
                    <>
                      <Link
                        href="/contacto"
                        className="nav-link text-light"
                      >
                        Contacto
                      </Link>

                      <Link
                        href="/carrito"
                        className="nav-link text-light"
                      >
                        Carrito
                      </Link>
                    </>
                  )}
                </>
              )}

            </div>

            <div className="d-flex align-items-center gap-2">

              {!user ? (
                <>
                  <Link
                    href="/login"
                    className="btn btn-outline-warning btn-sm"
                  >
                    Iniciar Sesión
                  </Link>

                  <Link
                    href="/register"
                    className="btn btn-warning btn-sm fw-bold"
                  >
                    Registrarse
                  </Link>
                </>
              ) : (
                <>
                  <span className="text-warning small me-2">
                    Hola, <strong>{user.nombreUsuario}</strong>
                  </span>

                  {esAdmin && (
                    <span className="badge bg-warning text-dark me-2">
                      Administrador
                    </span>
                  )}

                  {esVendedor && (
                    <span className="badge bg-info text-dark me-2">
                      Vendedor
                    </span>
                  )}

                  <button
                    onClick={logout}
                    className="btn btn-outline-danger btn-sm"
                  >
                    Cerrar Sesión
                  </button>
                </>
              )}

            </div>
          </>
        )}

      </div>
    </nav>
  );
}
