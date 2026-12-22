"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";

const links = [
  ["/productos", "Catálogo"],
  ["/mujer", "Mujer"],
  ["/ninos", "Niños"],
  ["/coleccionables", "Coleccionables"],
  ["/nosotros", "La marca"],
];

function SearchIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState("");
  const { totalItems, ready } = useCart();
  const [role, setRole] = useState("guest");
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  // El menú móvil se cierra solo al cambiar de página.
  const menuOpen = open && openedAt === pathname;

  useEffect(() => {
    let active = true;
    const refresh = () =>
      fetch("/api/shop?kind=me")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((me) => active && setRole(me.role))
        .catch(() => active && setRole("guest"));
    refresh();
    window.addEventListener("outcast-session", refresh);
    return () => {
      active = false;
      window.removeEventListener("outcast-session", refresh);
    };
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen]);

  function submitSearch(e) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") || "").trim();
    setSearchOpen(false);
    router.push(q ? "/productos?q=" + encodeURIComponent(q) : "/productos");
  }

  const account =
    role === "admin"
      ? ["/admin", "Administración"]
      : role === "customer"
        ? ["/cuenta", "Mi cuenta"]
        : ["/login", "Entrar"];
  const all = [...links, account];
  const current = (href) =>
    pathname === href || (href !== "/" && pathname.startsWith(href + "/"))
      ? "page"
      : undefined;

  return (
    <header className="site-header">
      <nav className="shell nav" aria-label="Principal">
        <Link className="wordmark" href="/" aria-label="Outcast, inicio">
          <Image src="/Logo.png" alt="" width={40} height={40} priority />
          <span>Outcast</span>
        </Link>
        <div className="desktop-links">
          {all.map(([href, label]) => (
            <Link key={href} href={href} aria-current={current(href)}>
              {label}
            </Link>
          ))}
        </div>
        <div className="nav-actions">
          <button
            className="icon-button"
            aria-label="Buscar en la tienda"
            aria-expanded={searchOpen}
            aria-controls="buscador"
            onClick={() => {
              setSearchOpen(!searchOpen);
              setOpen(false);
            }}
          >
            <SearchIcon />
          </button>
          <Link
            className="bag-link"
            href="/carrito"
            aria-current={current("/carrito")}
            aria-label={`Bolsa, ${totalItems} ${totalItems === 1 ? "artículo" : "artículos"}`}
          >
            Bolsa
            <span className="bag-count" aria-hidden="true">
              {ready ? totalItems : "·"}
            </span>
          </Link>
          <button
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            onClick={() => {
              setOpen(!menuOpen);
              setOpenedAt(pathname);
              setSearchOpen(false);
            }}
          >
            {menuOpen ? "Cerrar" : "Menú"}
          </button>
        </div>
      </nav>
      {searchOpen && (
        <form
          id="buscador"
          role="search"
          className="header-search shell"
          onSubmit={submitSearch}
        >
          <label className="sr-only" htmlFor="q-global">
            Buscar en la tienda
          </label>
          <input
            id="q-global"
            name="q"
            type="search"
            maxLength="100"
            placeholder="Busca playeras, figuras, joyería…"
            autoFocus
            autoComplete="off"
          />
          <button className="button" type="submit">
            Buscar
          </button>
        </form>
      )}
      {menuOpen && (
        <div id="menu-movil" className="mobile-links shell">
          {all.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
