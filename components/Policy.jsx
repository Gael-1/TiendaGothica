import Link from "next/link";

// Marca visible para datos que el negocio debe completar antes de lanzar.
export function Fill({ children }) {
  return <mark className="fill">[Completar: {children}]</mark>;
}

export default function Policy({ eyebrow, title, updated, children }) {
  return (
    <article className="shell section narrow policy">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="muted small">Última actualización: {updated}</p>
      {children}
      <nav className="policy-nav" aria-label="Otras políticas">
        <Link href="/politicas/envios">Envíos y entregas</Link>
        <Link href="/politicas/cambios">Cambios y devoluciones</Link>
        <Link href="/privacidad">Aviso de privacidad</Link>
      </nav>
    </article>
  );
}
