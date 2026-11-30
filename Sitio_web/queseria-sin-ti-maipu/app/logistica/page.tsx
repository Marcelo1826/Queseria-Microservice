
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LogisticaPage() {
  const { user, hasRole, loading } = useAuth();
  const router = useRouter();

  const [seccion, setSeccion] = useState("Inicio");
  const [accion, setAccion] = useState("");

  const esVendedor = hasRole("VENDEDOR");

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (!esVendedor) {
        router.replace(
          hasRole("ADMINISTRADOR") ? "/admin" : "/"
        );
      }
    }
  }, [user, loading, esVendedor, hasRole, router]);

  if (loading) {
    return <p className="text-white p-4">Cargando...</p>;
  }

  if (!user || !esVendedor) {
    return null;
  }

  const modulos = [
    {
      nombre: "Envíos",
      icono: "🚚",
      descripcion: "Gestiona los despachos y entregas de pedidos.",
      acciones: [
        "Consultar envíos",
        "Actualizar estado de envío",
        "Consultar entregas pendientes",
      ],
    },
    {
      nombre: "Stock",
      icono: "📦",
      descripcion: "Controla la disponibilidad de productos.",
      acciones: [
        "Consultar stock",
        "Actualizar stock",
        "Consultar productos con bajo stock",
      ],
    },
  ];

  const moduloActual = modulos.find(
    (modulo) => modulo.nombre === seccion
  );

  const cambiarSeccion = (nombre: string) => {
    setSeccion(nombre);
    setAccion("");
  };

  return (
    <div
      className="container-fluid bg-dark text-white"
      style={{ minHeight: "90vh" }}
    >
      <div className="row">

        <aside
          className="col-md-3 col-lg-2 bg-black p-4 border-end border-secondary"
          style={{ minHeight: "90vh" }}
        >
          <h4 className="text-warning mb-4">
            Logística
          </h4>

          <div className="d-grid gap-3">

            <button
              className={`btn text-start ${
                seccion === "Inicio"
                  ? "btn-warning"
                  : "btn-outline-warning"
              }`}
              onClick={() => cambiarSeccion("Inicio")}
            >
              🏠 Inicio
            </button>

            {modulos.map((modulo) => (
              <button
                key={modulo.nombre}
                className={`btn text-start ${
                  seccion === modulo.nombre
                    ? "btn-warning"
                    : "btn-outline-warning"
                }`}
                onClick={() =>
                  cambiarSeccion(modulo.nombre)
                }
              >
                {modulo.icono} {modulo.nombre}
              </button>
            ))}

          </div>
        </aside>

        <main className="col-md-9 col-lg-10 p-4">

          <h2 className="text-warning fw-bold">
            Panel de Logística
          </h2>

          <p className="text-light">
            Bienvenido, {user.nombreUsuario}.
            Gestiona los envíos y el stock de la quesería.
          </p>

          <hr className="border-secondary" />

          {seccion === "Inicio" ? (
            <div className="row g-4">

              {modulos.map((modulo) => (
                <div
                  className="col-md-6"
                  key={modulo.nombre}
                >
                  <div className="card bg-black text-white border-secondary p-4 h-100">

                    <h1>{modulo.icono}</h1>

                    <h4 className="text-warning">
                      {modulo.nombre}
                    </h4>

                    <p>{modulo.descripcion}</p>

                    <button
                      className="btn btn-warning fw-bold mt-auto"
                      onClick={() =>
                        cambiarSeccion(modulo.nombre)
                      }
                    >
                      Gestionar {modulo.nombre}
                    </button>

                  </div>
                </div>
              ))}

            </div>
          ) : (
            <div className="card bg-black text-white border-secondary p-4">

              <h3 className="text-warning">
                {moduloActual?.icono} {seccion}
              </h3>

              <p>{moduloActual?.descripcion}</p>

              <div className="d-flex flex-wrap gap-3 mt-3">

                {moduloActual?.acciones.map((opcion) => (
                  <button
                    key={opcion}
                    className="btn btn-outline-warning"
                    onClick={() => setAccion(opcion)}
                  >
                    {opcion}
                  </button>
                ))}

              </div>

              {accion && (
                <div className="alert alert-warning mt-4">
                  <strong>{accion}</strong>
                  <p className="mb-0">
                    Esta funcionalidad se encuentra
                    pendiente de integración con el backend.
                  </p>
                </div>
              )}

            </div>
          )}

        </main>
      </div>
    </div>
  );
}
