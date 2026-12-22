import Link from "next/link";
import { ProductRow } from "../components/Catalog";
import { groups, sectionInfo, sectionPath } from "../lib/catalog";
import { WHATSAPP_URL } from "../lib/store";

const tiles = [
  "ropa",
  "mujer",
  "ninos",
  "coleccionables",
  "joyeria",
  "accesorios",
];

export default function Home() {
  return (
    <div className="home">
      <section className="home-hero">
        <div className="shell">
          <p className="banner-brand">Outcast</p>
          <h1>
            De todo un poco, <em>a tu manera.</em>
          </h1>
          <p>
            Ropa para mujer, hombre y niños, coleccionables de anime, joyería y
            accesorios. Pide en línea y confirma por WhatsApp.
          </p>
          <div className="actions">
            <Link className="button" href="/productos">
              Ver todo el catálogo
            </Link>
            <a
              className="button ghost"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Atención por WhatsApp ↗
            </a>
          </div>
        </div>
      </section>

      <section className="shell tiles-section" aria-labelledby="departamentos">
        <h2 id="departamentos" className="sr-only">
          Departamentos
        </h2>
        <ul className="tiles">
          {tiles.map((k) => (
            <li key={k}>
              <Link className={"tile theme-" + k} href={sectionPath[k]}>
                <span className="tile-title">{groups[k].label}</span>
                <span className="tile-copy">{sectionInfo[k].tagline}</span>
                <span className="tile-cta">Explorar ›</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <ul className="shell trust-bar" aria-label="Cómo compras en Outcast">
        <li>
          <strong>Pagas hasta confirmar</strong>
          <span>Revisamos existencias contigo antes de cobrar.</span>
        </li>
        <li>
          <strong>Entrega en persona o envío</strong>
          <span>
            Cotizamos tu envío.{" "}
            <Link href="/politicas/envios">Ver detalles</Link>
          </span>
        </li>
        <li>
          <strong>Atención directa</strong>
          <span>Resolvemos dudas por WhatsApp.</span>
        </li>
      </ul>

      <ProductRow title="Destacados en Outcast" />
      <ProductRow section="coleccionables" title="Coleccionables y figuras" />
      <ProductRow section="ninos" title="Para los niños" />
      <ProductRow section="mujer" title="Mujer" />
      <ProductRow section="joyeria" title="Joyería" />
      <ProductRow section="ropa" title="Ropa oversize y hoodies" />
    </div>
  );
}
