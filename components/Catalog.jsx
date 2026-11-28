"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { categories, sizes, filterProducts } from "../lib/catalog";
import { money } from "../lib/client";
import { WHATSAPP_URL } from "../lib/store";

function Card({ p }) {
  const offered = sizes.filter((s) => s in p.stock);
  const soldOut = !offered.some((s) => p.stock[s] > 0);
  return (
    <article className="card">
      <Link href={`/productos/${p.id}`} className="card-link">
        <div className="product-photo">
          {p.image ? (
            <Image
              src={p.image}
              alt=""
              width={600}
              height={900}
              sizes="(max-width: 760px) 50vw, 25vw"
            />
          ) : (
            <span>Fotografía pendiente</span>
          )}
          {soldOut && <span className="badge">Agotado</span>}
        </div>
        <p className="eyebrow">{categories[p.category]}</p>
        <h3>{p.name}</h3>
        <p className="price">{money(p.price)}</p>
        <p className="card-sizes">
          <span className="sr-only">Tallas: </span>
          {offered.map((s) => (
            <span
              key={s}
              className={p.stock[s] > 0 ? "" : "out"}
              aria-label={p.stock[s] > 0 ? s : `${s} agotada`}
            >
              {s}
            </span>
          ))}
        </p>
      </Link>
    </article>
  );
}

export default function Catalog({ category, featured = false }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [chosenCategory, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [available, setAvailable] = useState(false);
  const [sort, setSort] = useState("name");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetch("/api/shop")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setProducts)
      .catch(() =>
        setError("No pudimos cargar el catálogo. Recarga la página."),
      );
  }, []);

  const shown = filterProducts(products || [], {
    search,
    category: category || chosenCategory,
    size,
    available,
    sort,
  });
  const active =
    Boolean(search || chosenCategory || size || available) || sort !== "name";
  const Heading = featured ? "h2" : "h1";
  const title = featured
    ? "La colección"
    : category
      ? categories[category]
      : "Catálogo";

  return (
    <section className="shell section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Outcast / Colección</p>
          <Heading>{title}</Heading>
        </div>
        {featured && (
          <Link className="text-link" href="/productos">
            Ver todo ↗
          </Link>
        )}
      </div>
      {!featured && (
        <div className="toolbar">
          <label className="search">
            <span className="sr-only">Buscar prendas</span>
            <input
              type="search"
              placeholder="Buscar prendas…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button
            className="filters-toggle"
            aria-expanded={showFilters}
            aria-controls="filtros"
            onClick={() => setShowFilters(!showFilters)}
          >
            Filtros{active ? " •" : ""}
          </button>
          <div
            id="filtros"
            className={"catalog-filters" + (showFilters ? " open" : "")}
          >
            {!category && (
              <label>
                Categoría
                <select
                  value={chosenCategory}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Todas</option>
                  {Object.entries(categories).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Talla
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                <option value="">Todas</option>
                {sizes.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Ordenar
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="name">Nombre</option>
                <option value="price-asc">Menor precio</option>
                <option value="price-desc">Mayor precio</option>
              </select>
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              Solo disponibles
            </label>
            {active && (
              <button
                className="text-button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setSize("");
                  setAvailable(false);
                  setSort("name");
                }}
              >
                Limpiar
              </button>
            )}
          </div>
        </div>
      )}
      {!featured && products && (
        <p className="muted small" role="status">
          {shown.length} {shown.length === 1 ? "prenda" : "prendas"}
        </p>
      )}
      {error ? (
        <p className="notice" role="alert">
          {error}
        </p>
      ) : products === null ? (
        <div className="product-grid" aria-busy="true" aria-label="Cargando">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card skeleton">
              <div className="product-photo" />
            </div>
          ))}
        </div>
      ) : !shown.length ? (
        <div className="empty">
          <h2>
            {products.length ? "Sin resultados" : "Colección en preparación"}
          </h2>
          <p className="muted">
            {products.length
              ? "Prueba con otro nombre o cambia los filtros."
              : "Pronto encontrarás aquí las prendas disponibles."}
          </p>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Consultar por WhatsApp ↗
          </a>
        </div>
      ) : (
        <div className="product-grid">
          {(featured ? shown.slice(0, 4) : shown).map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      )}
    </section>
  );
}
