
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const modulos = [
  {
    nombre: "Productos",
    icono: "🧀",
    descripcion: "Administrar productos, precios y catálogo.",
    acciones: ["Agregar producto", "Editar producto", "Eliminar producto"],
  },
  {
    nombre: "Pedidos",
    icono: "📦",
    descripcion: "Consultar y administrar pedidos.",
    acciones: ["Ver pedidos", "Actualizar estado", "Eliminar pedido"],
  },
  {
    nombre: "Clientes",
    icono: "👥",
    descripcion: "Administrar información de clientes.",
    acciones: ["Ver clientes", "Agregar cliente", "Editar cliente"],
  },
  {
    nombre: "Inventario",
    icono: "📋",
    descripcion: "Controlar existencias y disponibilidad.",
    acciones: ["Consultar stock", "Actualizar stock"],
  },
  {
    nombre: "Usuarios",
    icono: "🔐",
    descripcion: "Gestionar usuarios, roles y permisos.",
    acciones: ["Ver usuarios", "Asignar roles"],
  },
  {
    nombre: "Pagos",
    icono: "💳",
    descripcion: "Consultar pagos y transacciones.",
    acciones: ["Ver pagos", "Consultar transacciones"],
  },
  {
    nombre: "Facturas",
    icono: "🧾",
    descripcion: "Administrar documentos de venta.",
    acciones: ["Ver facturas", "Generar factura"],
  },
  {
    nombre: "Reportes",
    icono: "📊",
    descripcion: "Consultar información general del negocio.",
    acciones: ["Reporte de ventas", "Reporte de inventario"],
  },
];

export default function AdminPage() {
  const { user, hasRole, loading } = useAuth();
  const router = useRouter();

  const [seccion, setSeccion] = useState("Inicio");
  const [accion, setAccion] = useState("");

  const esAdmin = hasRole("ADMINISTRADOR");

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (!esAdmin) {
        router.replace("/quesos");
      }
    }
  }, [user, loading, esAdmin, router]);

  if (loading) {
    return (
      <div className="container py-5 text-warning">
        Cargando sesión...
      </div>
    );
  }

  if (!user || !esAdmin) {
    return null;
  }

  const moduloActual = modulos.find(
    (modulo) => modulo.nombre === seccion
  );

  const cambiarSeccion = (nombre: string) => {
    setSeccion(nombre);
    setAccion("");
  };

  return (
    <div className="container-fluid text-white">
      <div className="row" style={{ minHeight: "90vh" }}>

        {/* MENÚ LATERAL */}
        <aside className="col-12 col-md-3 col-lg-2 bg-black border-end border-secondary p-3">

          <h5 className="text-warning fw-bold mb-4">
            Administración
          </h5>

          <div className="d-grid gap-2">

            <button
              onClick={() => cambiarSeccion("Inicio")}
              className={`btn text-start ${
                seccion === "Inicio"
                  ? "btn-warning"
                  : "btn-outline-light"
              }`}
            >
              🏠 Inicio
            </button>

            {modulos.map((modulo) => (
              <button
                key={modulo.nombre}
                onClick={() => cambiarSeccion(modulo.nombre)}
                className={`btn text-start ${
                  seccion === modulo.nombre
                    ? "btn-warning"
                    : "btn-outline-light"
                }`}
              >
                {modulo.icono} {modulo.nombre}
              </button>
            ))}

          </div>

          <hr className="border-secondary" />

          <small className="text-secondary">
            Sistema de gestión administrativa
          </small>

        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <main className="col-12 col-md-9 col-lg-10 bg-dark p-4">

          {seccion === "Inicio" ? (
            <>
              <h1 className="text-warning fw-bold">
                Panel de administrador
              </h1>

              <p className="text-light">
                Bienvenido, {user.nombreUsuario}.
                Administra las operaciones de tu quesería.
              </p>

              <hr className="border-secondary" />

              <div className="row g-4 mb-5">

                {[
                  ["8", "Módulos administrativos"],
                  ["Administrador", "Rol de usuario"],
                  ["Activa", "Estado de sesión"],
                ].map(([valor, titulo]) => (
                  <div className="col-md-4" key={titulo}>
                    <div className="card bg-black text-white border-secondary p-4 h-100">
                      <small className="text-secondary">
                        {titulo}
                      </small>
                      <h3 className="text-warning mt-2">
                        {valor}
                      </h3>
                    </div>
                  </div>
                ))}

              </div>

              <h3 className="mb-4">
                Módulos de gestión
              </h3>

              <div className="row g-4">

                {modulos.map((modulo) => (
                  <div
                    className="col-12 col-md-6 col-xl-3"
                    key={modulo.nombre}
                  >
                    <div className="card bg-black text-white border-secondary h-100 p-4">

                      <div className="fs-1 mb-3">
                        {modulo.icono}
                      </div>

                      <h5 className="text-warning fw-bold">
                        {modulo.nombre}
                      </h5>

                      <p className="text-secondary flex-grow-1">
                        {modulo.descripcion}
                      </p>

                      <button
                        className="btn btn-warning fw-bold w-100"
                        onClick={() =>
                          cambiarSeccion(modulo.nombre)
                        }
                      >
                        Administrar
                      </button>

                    </div>
                  </div>
                ))}

              </div>
            </>
          ) : (
            <>
              <button
                className="btn btn-outline-warning mb-4"
                onClick={() => cambiarSeccion("Inicio")}
              >
                ← Volver al panel
              </button>

              <h1 className="text-warning fw-bold">
                {moduloActual?.icono} Gestión de {seccion}
              </h1>

              <p className="text-light">
                {moduloActual?.descripcion}
              </p>

              <hr className="border-secondary" />

              <div className="card bg-black text-white border-secondary p-4">

                <h5 className="mb-4">
                  Opciones disponibles
                </h5>

                <div className="d-flex flex-wrap gap-3">

                  {moduloActual?.acciones.map((opcion) => (
                    <button
                      key={opcion}
                      className="btn btn-warning"
                      onClick={() => setAccion(opcion)}
                    >
                      {opcion}
                    </button>
                  ))}

                </div>

                {accion && (
                  <div className="alert alert-warning mt-4 mb-0">
                    <strong>{accion}</strong>
                    <p className="mb-0">
                      Esta funcionalidad se encuentra pendiente
                      de integración con el backend.
                    </p>
                  </div>
                )}

              </div>
            </>
          )}

          <footer className="text-secondary text-center mt-5 py-3 border-top border-secondary">
            Quesería Sin Ti Maipú | Panel de administración
          </footer>

        </main>
      </div>
    </div>
  );
}
