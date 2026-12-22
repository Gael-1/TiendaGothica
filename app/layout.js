import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/fredoka/500.css";
import "@fontsource/fredoka/600.css";
import "./globals.css";
import Link from "next/link";
import { CartProvider } from "../context/CartContext";
import Navbar from "../components/Navbar";
import { WHATSAPP_URL, WHATSAPP_LABEL } from "../lib/store";

export const metadata = {
  title: "Outcast | Ropa, coleccionables, joyería y más",
  description:
    "Ropa streetwear gótica y anime para mujer, hombre y niños, coleccionables, joyería y accesorios. Explora la tienda y confirma tu pedido por WhatsApp.",
};

export const viewport = {
  themeColor: "#141216",
  colorScheme: "light",
};

export default function Layout({ children }) {
  return (
    <html lang="es">
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <CartProvider>
          <Navbar />
          <main id="contenido" tabIndex={-1}>
            {children}
          </main>
          <footer className="footer">
            <div className="shell footer-grid">
              <div>
                <p className="footer-brand">Outcast</p>
                <p className="muted">De todo un poco, a tu manera.</p>
              </div>
              <nav aria-label="Departamentos">
                <p className="footer-title">Departamentos</p>
                <Link href="/ropa">Ropa</Link>
                <Link href="/mujer">Mujer</Link>
                <Link href="/ninos">Niños</Link>
                <Link href="/coleccionables">Coleccionables</Link>
                <Link href="/joyeria">Joyería</Link>
              </nav>
              <nav aria-label="Ayuda">
                <p className="footer-title">Ayuda</p>
                <Link href="/cuenta">Mi cuenta y pedidos</Link>
                <Link href="/nosotros">Cómo comprar</Link>
                <Link href="/politicas/envios">Envíos y entregas</Link>
                <Link href="/politicas/cambios">Cambios y devoluciones</Link>
                <Link href="/privacidad">Aviso de privacidad</Link>
              </nav>
              <div>
                <p className="footer-title">Contacto</p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp {WHATSAPP_LABEL} ↗
                </a>
                <p className="muted small">
                  Pedidos sujetos a confirmación. Envío por cotizar.
                </p>
              </div>
            </div>
            <div className="shell footer-bottom">
              <span>© {new Date().getFullYear()} Outcast</span>
              <Link href="/login?role=admin">Administración</Link>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
