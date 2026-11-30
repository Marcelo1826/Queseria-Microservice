"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ProductosModelo {
  id: number;
  nombre: string;
  tipo: string;
  precio: number;
  stock: number;
  proovedor: string;
}

export default function QuesosPage() {
  const [quesos, setQuesos] = useState<ProductosModelo[]>([]);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function obtenerQuesos() {
      try {
        const response = await fetch("/api/v1/producto");
        if (!response.ok) throw new Error("No se pudo obtener el catálogo");

        const data: ProductosModelo[] = await response.json();
        setQuesos(data);
      } catch (err: any) {
        setError(err.message || "Error al conectar con la API");
      } finally {
        setCargando(false);
      }
    }

    obtenerQuesos();
  }, []);

  if (cargando) return <p style={{ padding: "2rem" }}>Cargando quesos...</p>;
  if (error) return <p style={{ padding: "2rem", color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}>
        Catálogo de Quesos
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        {quesos.map((q) => (
          <div
            key={q.id}
            style={{
              backgroundColor: "#ffffff",
              color: "#111111",
              borderRadius: "10px",
              padding: "1.2rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <strong style={{ fontSize: "1.05rem" }}>{q.nombre}</strong>
                <span
                  style={{
                    fontSize: "0.75rem",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    border: "1px solid #d1d5db",
                    color: "#4b5563",
                    backgroundColor: "#f9fafb",
                  }}
                >
                  {q.tipo}
                </span>
              </div>

              <p
                style={{
                  fontSize: "0.85rem",
                  color: "#6b7280",
                  marginBottom: "1rem",
                }}
              >
                Proveedor: {q.proovedor}
              </p>
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "0.9rem",
                }}
              >
                <span style={{ color: "#1d4ed8", fontWeight: "bold" }}>
                  ${q.precio?.toLocaleString("es-CL")}
                </span>
                <span style={{ color: "#15803d", fontSize: "0.85rem" }}>
                  Stock: {q.stock}
                </span>
              </div>

              <Link
                href={`/quesos/${q.id}`}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "0.5rem",
                  backgroundColor: "#111827",
                  color: "#ffffff",
                  borderRadius: "6px",
                  textDecoration: "none",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                }}
              >
                Ver más detalles
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}