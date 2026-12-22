import Link from "next/link";
import { WHATSAPP_URL } from "../../lib/store";

export const metadata = { title: "La marca | Outcast" };

export default function Page() {
  return (
    <section className="shell section narrow policy">
      <p className="eyebrow">La marca</p>
      <h1>Outcast</h1>
      <p className="lead">
        Ropa, figuras y accesorios con inspiración urbana, gótica y anime, para
        quien prefiere vivir a su manera.
      </p>
      <h2>Cómo comprar</h2>
      <ol>
        <li>
          Elige tus artículos (y talla, si es ropa) y agrégalos a la bolsa.
        </li>
        <li>Completa tu nombre y teléfono; la tienda genera un folio.</li>
        <li>Abre WhatsApp y envía el mensaje con tu pedido.</li>
        <li>Confirmamos contigo disponibilidad, envío y forma de pago.</li>
      </ol>
      <p>
        El subtotal de la bolsa no incluye envío. Consulta{" "}
        <Link href="/politicas/envios">envíos y entregas</Link> y{" "}
        <Link href="/politicas/cambios">cambios y devoluciones</Link>.
      </p>
      <h2>Tus datos</h2>
      <p>
        Usamos tu nombre, teléfono y artículos elegidos solo para gestionar tu
        pedido. Nunca te pediremos datos de tarjeta. Más detalles en el{" "}
        <Link href="/privacidad">aviso de privacidad</Link>.
      </p>
      <a
        className="button"
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Contactar por WhatsApp ↗
      </a>
    </section>
  );
}
