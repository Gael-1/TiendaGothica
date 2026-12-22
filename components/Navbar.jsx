"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { groups, sectionPath } from "../lib/catalog";

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

// Buscador: muestra en la caja la búsqueda actual de la URL.
function SearchForm() {
  const router = useRouter();
  const params = useSearchParams();
  const current = params.get("q") || "";
  const currentType = params.get("tipo") || "";
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = String(f.get("q") || "").trim();
    const tipo = String(f.get("tipo") || "");
    const query = new URLSearchParams();
    if (q) query.set("q", q);
    if (tipo) query.set("tipo", tipo);
    router.push("/productos" + (query.size ? "?" + query : ""));
  }
  return (
    <form
      role="search"
      className="header-search"
      onSubmit={submit}
      key={current + "|" + currentType}
    >
      <label className="sr-only" htmlFor="tipo-global">
        Departamento
      </label>
      <select
        id="tipo-global"
        name="tipo"
        defaultValue={Object.hasOwn(groups, currentType) ? currentType : ""}
      >
        <option value="">Todo</option>
        {Object.entries(groups).map(([k, g]) => (
          <option key={k} value={k}>
            {g.label}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="q-global">
        Buscar en Outcast
      </label>
      <input
        id="q-global"
        name="q"
        type="search"
        maxLength="100"
        placeholder="Buscar en Outcast…"
        autoComplete="off"
        defaultValue={current}
      />
      <button type="submit" aria-label="Buscar">
        <SearchIcon />
      </button>
    </form>
  );
}

export default function Navbar() {
  const { totalItems, ready } = useCart();
  const [me, setMe] = useState({ role: "guest" });
  const pathname = usePathname();

  useEffect(() => {
    let active = true;
    const refresh = () =>
      fetch("/api/shop?kind=me")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((m) => active && setMe(m))
        .catch(() => active && setMe({ role: "guest" }));
    refresh();
    window.addEventListener("outcast-session", refresh);
    return () => {
      active = false;
      window.removeEventListener("outcast-session", refresh);
    };
  }, [pathname]);

  const firstName = (me.name || "").split(" ")[0];
  const account =
    me.role === "admin"
      ? ["/admin", "Hola, Admin", "Panel"]
      : me.role === "customer"
        ? ["/cuenta", `Hola, ${firstName || "cliente"}`, "Mi cuenta"]
        : ["/login", "Hola, identifícate", "Mi cuenta"];
  const isCurrent = (href) =>
    pathname === href || pathname.startsWith(href + "/") ? "page" : undefined;

  return (
    <header className="site-header">
      <div className="shell header-main">
        <Link className="wordmark" href="/" aria-label="Outcast, inicio">
          <Image src="/Logo.png" alt="" width={38} height={38} priority />
          <span>Outcast</span>
        </Link>
        <Suspense fallback={<div className="header-search" />}>
          <SearchForm />
        </Suspense>
        <div className="header-actions">
          <Link className="account-link" href={account[0]}>
            <small>{account[1]}</small>
            <strong>{account[2]}</strong>
          </Link>
          <Link
            className="bag-link"
            href="/carrito"
            aria-label={`Bolsa, ${totalItems} ${totalItems === 1 ? "artículo" : "artículos"}`}
          >
            <BagIcon />
            <span className="bag-count" aria-hidden="true">
              {ready ? totalItems : "·"}
            </span>
            <strong className="bag-label" aria-hidden="true">
              Bolsa
            </strong>
          </Link>
        </div>
      </div>
      <nav className="departments" aria-label="Departamentos">
        <div className="shell departments-row">
          <Link
            href="/productos"
            aria-current={pathname === "/productos" ? "page" : undefined}
          >
            Todo
          </Link>
          {Object.entries(groups).map(([k, g]) => (
            <Link
              key={k}
              href={sectionPath[k]}
              aria-current={isCurrent(sectionPath[k])}
            >
              {g.label}
            </Link>
          ))}
          <Link className="departments-help" href="/nosotros">
            Cómo comprar
          </Link>
        </div>
      </nav>
    </header>
  );
}
