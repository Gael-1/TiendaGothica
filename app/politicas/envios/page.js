import Policy, { Fill } from "../../../components/Policy";
import { WHATSAPP_LABEL } from "../../../lib/store";

export const metadata = { title: "Envíos y entregas | Outcast" };

export default function Page() {
  return (
    <Policy
      eyebrow="Ayuda"
      title="Envíos y entregas"
      updated={<Fill>fecha</Fill>}
    >
      <h2>Cómo coordinamos tu entrega</h2>
      <p>
        Al preparar tu pedido eliges <strong>recoger</strong> o{" "}
        <strong>envío a domicilio</strong>. En ambos casos confirmamos contigo
        por WhatsApp ({WHATSAPP_LABEL}) la disponibilidad, el costo y la fecha
        antes de preparar tus prendas. Ningún pedido se envía sin tu
        confirmación.
      </p>
      <h2>Entrega en persona</h2>
      <p>
        Puntos de entrega: <Fill>puntos, días y horarios</Fill>. Sin costo
        adicional.
      </p>
      <h2>Envío a domicilio</h2>
      <ul>
        <li>
          Zonas: <Fill>ciudades o estados a los que envías</Fill>.
        </li>
        <li>
          Paquetería: <Fill>empresa(s) de envío</Fill>.
        </li>
        <li>
          Costo: se cotiza según destino y peso.{" "}
          <Fill>
            tarifa base o envío gratis a partir de cierto monto, si aplica
          </Fill>
          .
        </li>
        <li>
          Tiempo estimado: <Fill>días hábiles</Fill> después de confirmar el
          pago.
        </li>
      </ul>
      <p>
        Te compartimos la guía de rastreo por WhatsApp cuando el paquete sale.
        Revisa que tu dirección y teléfono sean correctos; un error puede
        generar costos de reenvío.
      </p>
      <h2>Pagos</h2>
      <p>
        Formas de pago aceptadas:{" "}
        <Fill>transferencia, efectivo en entrega, etc.</Fill>. Nunca te
        pediremos datos de tarjeta por WhatsApp ni en este sitio.
      </p>
    </Policy>
  );
}
