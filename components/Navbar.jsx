"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";

const links = [
  ["/productos", "Catálogo"],
  ["/oversize", "Oversize"],
  ["/nosotros", "La marca"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState("");
  const { totalItems, ready } = useCart();
  const [role, setRole] = useState("guest");
  const pathname = usePathname();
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
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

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
          <Link
            className="bag-link"
            href="/carrito"
            aria-current={current("/carrito")}
            aria-label={`Bolsa, ${totalItems} ${totalItems === 1 ? "prenda" : "prendas"}`}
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
            }}
          >
            {menuOpen ? "Cerrar" : "Menú"}
          </button>
        </div>
      </nav>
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
