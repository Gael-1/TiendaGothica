import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import db, { product } from "../../../lib/db";
import { money } from "../../../lib/client";
import {
  categories,
  groups,
  hasSizes,
  sectionOf,
  sectionPath,
} from "../../../lib/catalog";
import ProductSelection from "../../../components/ProductSelection";
import { whatsappText } from "../../../lib/store";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = db
    .prepare("SELECT name,description FROM products WHERE id=? AND active=1")
    .get(id);
  return {
    title: p ? `${p.name} | Outcast` : "Artículo no disponible | Outcast",
    description:
      p?.description || "Encuentra tu siguiente favorito en Outcast.",
  };
}
export default async function Page({ params }) {
  const { id } = await params;
  const row = db
    .prepare("SELECT * FROM products WHERE id=? AND active=1")
    .get(id);
  if (!row) notFound();
  const p = product(row);
  const section = sectionOf(p.category);
  return (
    <div className={"theme theme-" + section}>
      <section className="shell section">
        <nav aria-label="Ruta" className="breadcrumb">
          <Link href="/">Inicio</Link> <span aria-hidden="true">›</span>{" "}
          <Link href={sectionPath[section]}>{groups[section].label}</Link>{" "}
          <span aria-hidden="true">›</span>{" "}
          <span aria-current="page">{p.name}</span>
        </nav>
        <div className="product-detail panel">
          <div className="product-photo">
            {p.image ? (
              <Image
                src={p.image}
                alt={p.name}
                sizes="(max-width: 760px) 100vw, 50vw"
                width={900}
                height={1350}
                priority
              />
            ) : (
              <span>Foto próximamente</span>
            )}
          </div>
          <div>
            <p className="card-kicker">
              {categories[p.category]}
              {p.line && ` · ${p.line}`}
            </p>
            <h1>{p.name}</h1>
            <p className="detail-price">
              {money(p.price)} <small>MXN</small>
            </p>
            <p className="product-description">
              {p.description ||
                "Consulta los detalles de este artículo por WhatsApp."}
            </p>
            <ProductSelection product={p} />
            <div className="purchase-info">
              <h2>Antes de pedir</h2>
              <p>
                El subtotal no incluye envío. Confirmamos disponibilidad, pago y
                entrega contigo por WhatsApp.
              </p>
              <p>
                {hasSizes(p.category)
                  ? "Las medidas dependen de cada prenda. Pregúntanos por el ancho y largo antes de elegir tu talla."
                  : "Pregúntanos por medidas, materiales o más fotos antes de pedir."}
              </p>
              <a
                href={whatsappText(
                  "Hola, tengo una duda sobre " +
                    p.name +
                    " (" +
                    p.id +
                    "). ¿Me puedes compartir sus medidas y detalles?",
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Consultar este artículo ↗
              </a>
              <p className="small">
                <Link href="/politicas/envios">Envíos</Link> ·{" "}
                <Link href="/politicas/cambios">Cambios y devoluciones</Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
