"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface ProductosModelo {
  id: number;
  nombre: string;
  tipo: string;
  precio: number;
  stock: number;
  proovedor: string;
}

export default function DetalleQuesoPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [queso, setQueso] = useState<ProductosModelo | null>(null);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    async function obtenerQuesoPorId() {
      try {
        const response = await fetch(`/api/v1/producto/${id}`);
        if (response.ok) {
          const data = await response.json();
          setQueso(data);
        }
      } catch (err) {
        console.error("Error al obtener detalle del queso:", err);
      } finally {
        setCargando(false);
      }
    }

    if (id) obtenerQuesoPorId();
  }, [id]);

  const handleAgregarCarrito = () => {
    if (!queso) return;

    const carritoActual = JSON.parse(
      localStorage.getItem("queseria_carrito") || "[]"
    );

    const indiceExistente = carritoActual.findIndex(
      (item: any) => item.id === queso.id
    );

    if (indiceExistente > -1) {
      carritoActual[indiceExistente].cantidad += cantidad;
    } else {
      carritoActual.push({
        id: queso.id,
        nombre: queso.nombre,
        tipo: queso.tipo,
        precio: queso.precio,
        cantidad,
      });
    }

    localStorage.setItem("queseria_carrito", JSON.stringify(carritoActual));
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2500);
  };

  if (cargando) {
    return (
      <div className="container py-5 text-center text-warning">
        <div className="spinner-border" role="status" />
        <p className="mt-2">Cargando detalles...</p>
      </div>
    );
  }

  if (!queso) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning bg-black text-warning border-warning">
          Queso no encontrado.
        </div>
        <Link href="/quesos" className="btn btn-outline-warning btn-sm">
          ← Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <Link
          href="/quesos"
          className="text-warning text-decoration-none fw-semibold small"
        >
          ← Volver al catálogo de quesos
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="card bg-black text-light border-secondary shadow-lg rounded-4 overflow-hidden">
            <div className="row g-0">
              {/* Panel Visual Izquierdo */}
              <div
                className="col-md-5 d-flex flex-column justify-content-center align-items-center p-4 border-end border-secondary text-center"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255, 193, 7, 0.14) 0%, rgba(15, 15, 15, 1) 80%)",
                }}
              >
                <span style={{ fontSize: "5rem" }}>🧀</span>
                <span className="badge bg-dark text-warning border border-warning mt-3 px-3 py-2">
                  {queso.tipo}
                </span>
              </div>

              {/* Información y Compra Derecha */}
              <div className="col-md-7 p-4 p-md-5 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-secondary small">
                      Código #{queso.id}
                    </span>
                    <span
                      className={`badge ${
                        queso.stock > 0
                          ? "bg-success bg-opacity-25 text-success border border-success"
                          : "bg-danger bg-opacity-25 text-danger border border-danger"
                      }`}
                    >
                      {queso.stock > 0
                        ? `Stock disponible: ${queso.stock}`
                        : "Agotado"}
                    </span>
                  </div>

                  <h1 className="fw-bold text-white mb-2">{queso.nombre}</h1>
                  <p className="text-secondary mb-4">
                    Proveedor:{" "}
                    <strong className="text-light">{queso.proovedor}</strong>
                  </p>

                  <div className="py-3 border-top border-bottom border-secondary mb-4">
                    <span className="text-secondary small d-block">
                      Precio unitario
                    </span>
                    <span className="display-6 fw-bold text-warning">
                      ${queso.precio?.toLocaleString("es-CL")}
                    </span>
                  </div>
                </div>

                {/* Selector de Cantidad y Botón */}
                <div>
                  {queso.stock > 0 && (
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <label className="text-secondary small mb-0">
                        Cantidad:
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={queso.stock}
                        value={cantidad}
                        onChange={(e) =>
                          setCantidad(
                            Math.max(
                              1,
                              Math.min(queso.stock, Number(e.target.value))
                            )
                          )
                        }
                        className="form-control bg-dark text-white border-secondary text-center"
                        style={{ width: "80px" }}
                      />
                    </div>
                  )}

                  {agregado && (
                    <div className="alert alert-success py-2 small mb-3">
                      ✓ Producto agregado al carrito.{" "}
                      <button
                        type="button"
                        onClick={() => router.push("/carrito")}
                        className="btn btn-link btn-sm text-success fw-bold p-0 ms-1"
                      >
                        Ir al carrito
                      </button>
                    </div>
                  )}

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={handleAgregarCarrito}
                      disabled={queso.stock <= 0}
                      className="btn btn-warning fw-bold flex-grow-1 py-2"
                    >
                      {queso.stock > 0
                        ? "Agregar al Carrito"
                        : "Sin Stock Disponible"}
                    </button>
                    <Link
                      href="/quesos"
                      className="btn btn-outline-light py-2 px-3"
                    >
                      Seguir viendo
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}