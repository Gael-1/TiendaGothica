import Link from "next/link";
import Catalog from "../components/Catalog";
import { WHATSAPP_URL } from "../lib/store";

export default function Home() {
  return (
    <>
      <section className="hero shell">
        <p className="eyebrow">Gothic · Anime · Streetwear</p>
        <h1>
          Viste a tu <em>manera.</em>
        </h1>
        <p className="hero-copy">
          Siluetas amplias y una identidad propia. Prendas en negro para quien
          no sigue la corriente.
        </p>
        <div className="actions">
          <Link className="button" href="/productos">
            Explorar colección
          </Link>
          <a
            className="button ghost"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escríbenos por WhatsApp ↗
          </a>
        </div>
      </section>
      <div className="divider shell" aria-hidden="true">
        <span>✦</span>
      </div>
      <Catalog featured />
      <section className="shell section steps" aria-labelledby="como-comprar">
        <h2 id="como-comprar" className="sr-only">
          Cómo comprar
        </h2>
        <ol>
          <li>
            <span className="step-number">I</span>
            <h3>Elige</h3>
            <p className="muted">
              Revisa las tallas disponibles y agrega tus prendas a la bolsa.
            </p>
          </li>
          <li>
            <span className="step-number">II</span>
            <h3>Envía</h3>
            <p className="muted">
              Prepara tu pedido y mándanos el resumen por WhatsApp.
            </p>
          </li>
          <li>
            <span className="step-number">III</span>
            <h3>Confirma</h3>
            <p className="muted">
              Confirmamos existencias, envío y pago contigo antes de preparar tu
              pedido.
            </p>
          </li>
        </ol>
      </section>
    </>
  );
}
