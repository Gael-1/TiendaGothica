import Policy, { Fill } from "../../../components/Policy";
import { WHATSAPP_LABEL } from "../../../lib/store";

export const metadata = { title: "Cambios y devoluciones | Outcast" };

export default function Page() {
  return (
    <Policy
      eyebrow="Ayuda"
      title="Cambios y devoluciones"
      updated={<Fill>fecha</Fill>}
    >
      <h2>Cambios de talla</h2>
      <p>
        Puedes solicitar un cambio de talla dentro de los{" "}
        <Fill>número de días</Fill> días naturales posteriores a recibir tu
        pedido, sujeto a existencias. La prenda debe estar sin uso, sin lavar y
        con sus etiquetas.
      </p>
      <h2>Prendas con defecto</h2>
      <p>
        Si tu prenda llega dañada o con un defecto de fabricación, escríbenos
        por WhatsApp ({WHATSAPP_LABEL}) dentro de <Fill>número de días</Fill>{" "}
        días con fotos y tu folio. La cambiamos o te devolvemos tu dinero, y
        cubrimos el envío.
      </p>
      <h2>Devoluciones</h2>
      <p>
        <Fill>
          indica si aceptas devoluciones por cambio de opinión, en qué plazo y
          cómo se reembolsa
        </Fill>
      </p>
      <h2>Costos de envío en cambios</h2>
      <p>
        <Fill>quién paga el envío de ida y vuelta en cambios de talla</Fill>
      </p>
      <h2>Cómo solicitarlo</h2>
      <ol>
        <li>Escríbenos por WhatsApp con tu folio de pedido.</li>
        <li>Cuéntanos el motivo y, si aplica, adjunta fotos.</li>
        <li>Te indicamos cómo entregar o enviar la prenda.</li>
      </ol>
      <p className="muted small">
        Esta política no limita los derechos que te otorga la Ley Federal de
        Protección al Consumidor.
      </p>
    </Policy>
  );
}
