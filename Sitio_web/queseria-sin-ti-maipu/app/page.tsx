"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface ProductosModelo {
  id: number;
  nombre: string;
  precio: number;
}

export default function HomePage() {
  const [destacados, setDestacados] = useState<ProductosModelo[]>([]);

  useEffect(() => {
    fetch("/api/v1/producto")
      .then((res) => res.json())
      .then((data) => setDestacados(data.slice(0, 3)))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div>
      {/* Sección Principal (Hero) */}
      <section
        className="py-5 text-center border-bottom border-secondary"
        style={{
          background:
            "radial-gradient(circle at top, rgba(255, 193, 7, 0.15) 0%, rgba(18, 18, 18, 1) 75%)",
        }}
      >
        <div className="container py-4">
          <span className="badge rounded-pill bg-warning text-dark fw-semibold px-3 py-2 mb-3">
            Quesería Artesanal
          </span>
          <h1 className="display-4 fw-bold text-white mb-3">
            🧀 Quesería <span className="text-warning">Sin Ti</span> Maipú
          </h1>
          <p
            className="lead text-secondary mx-auto mb-4"
            style={{ maxWidth: "520px" }}
          >
            Los mejores quesos directo a tu mesa, seleccionados con calidad y
            frescura.
          </p>
          <Link
            href="/quesos"
            className="btn btn-warning btn-lg fw-bold px-4 shadow-sm"
          >
            Ver Catálogo Completo
          </Link>
        </div>
      </section>

      {/* Sección Destacados */}
      <section className="container py-5">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-white mb-1">Productos Destacados</h2>
          <p className="text-secondary small">
            Nuestras recomendaciones para ti
          </p>
        </div>

        <div className="row justify-content-center g-4">
          {destacados.map((q) => (
            <div key={q.id} className="col-12 col-sm-6 col-md-4 col-lg-3">
              <div className="card bg-black text-light border-secondary h-100 shadow rounded-4">
                <div className="card-body d-flex flex-column justify-content-between p-4">
                  <div>
                    <span className="badge bg-dark text-warning border border-warning mb-2">
                      Destacado
                    </span>
                    <h5 className="fw-bold text-white mt-1 mb-3">{q.nombre}</h5>
                  </div>

                  <div>
                    <p className="fs-4 fw-bold text-warning mb-3 pt-2 border-top border-secondary">
                      ${q.precio?.toLocaleString("es-CL")}
                    </p>
                    <Link
                      href={`/quesos/${q.id}`}
                      className="btn btn-outline-warning w-100 btn-sm fw-semibold"
                    >
                      Ver más →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}