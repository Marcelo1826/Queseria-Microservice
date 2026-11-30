import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export const metadata: Metadata = {
  title: "Quesería Sin Ti Maipú",
  description: "Venta de quesos artesanales",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-bs-theme="dark">
      <body className="bg-dark text-light min-vh-100 d-flex flex-column">
        <AuthProvider>
          <Navbar />
          <main className="flex-grow-1">{children}</main>
          <footer className="bg-black text-center py-3 border-top border-secondary mt-auto text-secondary small">
            © {new Date().getFullYear()} Quesería Sin Ti Maipú - Todos los derechos reservados.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}