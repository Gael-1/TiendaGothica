import Policy, { Fill } from "../../components/Policy";
import { WHATSAPP_LABEL } from "../../lib/store";

export const metadata = { title: "Aviso de privacidad | Outcast" };

export default function Page() {
  return (
    <Policy
      eyebrow="Legal"
      title="Aviso de privacidad"
      updated={<Fill>fecha</Fill>}
    >
      <p className="notice">
        Plantilla de referencia. Completa los datos marcados y pide a un
        especialista que la revise antes de publicar la tienda.
      </p>
      <h2>Responsable</h2>
      <p>
        <Fill>nombre completo de la persona física o moral responsable</Fill>,
        con domicilio en{" "}
        <Fill>domicilio para oír y recibir notificaciones</Fill>, es responsable
        del tratamiento de tus datos personales conforme a la Ley Federal de
        Protección de Datos Personales en Posesión de los Particulares.
      </p>
      <h2>Datos que recabamos</h2>
      <ul>
        <li>
          Al hacer un pedido: nombre, teléfono, tipo de entrega y prendas
          elegidas.
        </li>
        <li>
          Si creas una cuenta: nombre, correo electrónico y contraseña (se
          guarda cifrada con un algoritmo de un solo sentido; nadie puede
          leerla).
        </li>
        <li>
          Para envíos a domicilio, la dirección que nos compartas por WhatsApp.
        </li>
      </ul>
      <p>
        No recabamos datos sensibles ni datos de tarjetas bancarias. La bolsa se
        guarda solo en tu navegador. Usamos una cookie de sesión técnica,
        necesaria para mantener tu sesión iniciada; no usamos cookies de
        publicidad ni de rastreo.
      </p>
      <h2>Para qué los usamos</h2>
      <ul>
        <li>Gestionar, confirmar y entregar tus pedidos.</li>
        <li>Contactarte por WhatsApp sobre tu pedido.</li>
        <li>Mantener tu cuenta e historial de pedidos.</li>
        <li>Atender cambios, devoluciones y aclaraciones.</li>
      </ul>
      <p>
        <Fill>
          si los usarás para promociones u otras finalidades secundarias,
          indícalo aquí y cómo negarte
        </Fill>
      </p>
      <h2>Con quién los compartimos</h2>
      <p>
        Solo con la paquetería que realice tu envío, en la medida necesaria para
        entregarlo, y con autoridades cuando la ley lo exija.{" "}
        <Fill>proveedor de alojamiento del sitio, si aplica</Fill>
      </p>
      <h2>Tus derechos (ARCO)</h2>
      <p>
        Puedes acceder, rectificar, cancelar u oponerte al tratamiento de tus
        datos, así como revocar tu consentimiento, escribiendo a{" "}
        <Fill>correo de contacto</Fill> o por WhatsApp al {WHATSAPP_LABEL}.
        Indica tu nombre, el derecho que deseas ejercer y un medio para
        responderte. Te responderemos en los plazos que marca la ley.
      </p>
      <h2>Cambios a este aviso</h2>
      <p>Publicaremos cualquier cambio en esta misma página.</p>
    </Policy>
  );
}
