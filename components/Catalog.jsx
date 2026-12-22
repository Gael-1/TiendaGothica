"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  categories,
  groups,
  sizes,
  kidSizes,
  allSizes,
  sizesFor,
  hasSizes,
  filterProducts,
  sectionInfo,
  sectionOf,
  sectionPath,
} from "../lib/catalog";
import { money } from "../lib/client";
import { WHATSAPP_URL } from "../lib/store";

// Un solo pedido del catálogo por visita, compartido por todas las filas.
let catalogRequest = null;
function loadCatalog() {
  if (!catalogRequest) {
    catalogRequest = fetch("/api/shop")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .catch((e) => {
        catalogRequest = null;
        throw e;
      });
    setTimeout(() => (catalogRequest = null), 30000);
  }
  return catalogRequest;
}

export function ProductCard({ p }) {
  const sized = hasSizes(p.category);
  const offered = sized ? sizesFor(p.category).filter((s) => s in p.stock) : [];
  const total = Object.values(p.stock).reduce((a, n) => a + n, 0);
  const soldOut = total === 0;
  const [pesos, cents] = money(p.price).replace("$", "").split(".");
  return (
    <article className={"card theme-" + sectionOf(p.category)}>
      <Link href={`/productos/${p.id}`} className="card-link">
        <div className="product-photo">
          {p.image ? (
            <Image
              src={p.image}
              alt=""
              width={600}
              height={900}
              sizes="(max-width: 760px) 50vw, 20vw"
            />
          ) : (
            <span>Foto próximamente</span>
          )}
          {soldOut && <span className="badge">Agotado</span>}
        </div>
        <div className="card-body">
          <p className="card-kicker">
            {categories[p.category]}
            {p.line && ` · ${p.line}`}
          </p>
          <h3>{p.name}</h3>
          <p className="price">
            <span className="sr-only">{money(p.price)} pesos</span>
            <span aria-hidden="true">
              <span className="currency">$</span>
              {pesos}
              <sup>{cents}</sup>
            </span>
          </p>
          {!soldOut && total <= 3 && (
            <p className="low-stock">¡Últimas {total}!</p>
          )}
          {sized && (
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
          )}
          <p className="card-delivery">Entrega o envío por WhatsApp</p>
        </div>
      </Link>
    </article>
  );
}

function SectionBanner({ section }) {
  const info = sectionInfo[section];
  if (!info) return null;
  return (
    <div className="section-banner">
      <div className="shell">
        <p className="banner-brand">Outcast</p>
        <h1>{info.title}</h1>
        <p>{info.tagline}</p>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }) {
  return (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      {children}
    </fieldset>
  );
}

function CatalogView({ category, initialSearch, initialGroup, lockGroup }) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [group, setGroup] = useState(initialGroup);
  const [chosenCategory, setCategory] = useState("");
  const [line, setLine] = useState("");
  const [size, setSize] = useState("");
  const [available, setAvailable] = useState(false);
  const [sort, setSort] = useState("name");
  const [showFilters, setShowFilters] = useState(false);
  const search = initialSearch;

  useEffect(() => {
    loadCatalog()
      .then(setProducts)
      .catch(() =>
        setError("No pudimos cargar el catálogo. Recarga la página."),
      );
  }, []);

  const scope = { category, group: category ? "" : group };
  const shown = filterProducts(products || [], {
    ...scope,
    search,
    line,
    category: category || chosenCategory,
    size,
    available,
    sort,
  });
  const inScope = filterProducts(products || [], { ...scope, search });
  const groupCategories = category
    ? []
    : group
      ? groups[group].categories
      : Object.keys(categories);
  const sizeOptions = category
    ? sizesFor(category)
    : !group
      ? allSizes
      : group === "ninos"
        ? kidSizes
        : ["ropa", "mujer"].includes(group)
          ? sizes
          : [];
  const lines = [...new Set(inScope.map((p) => p.line).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "es"),
  );
  const active = Boolean(chosenCategory || line || size || available);
  const theme = category ? sectionOf(category) : group || "todo";
  const here = category
    ? categories[category]
    : group
      ? groups[group].label
      : "Todo";
  const title = search ? `Resultados para “${search}”` : here;
  const clear = () => {
    setCategory("");
    setLine("");
    setSize("");
    setAvailable(false);
  };
  const countIn = (filter) => filterProducts(inScope, filter).length;

  return (
    <div className={"theme theme-" + theme}>
      {lockGroup && <SectionBanner section={group} />}
      <section className="shell section catalog">
        <nav className="breadcrumb" aria-label="Ruta">
          <Link href="/">Inicio</Link> <span aria-hidden="true">›</span>{" "}
          {(lockGroup || category) && (
            <>
              <Link href="/productos">Todo</Link>{" "}
              <span aria-hidden="true">›</span>{" "}
            </>
          )}
          <span aria-current="page">{here}</span>
        </nav>
        {!lockGroup && <h1 className="results-title">{title}</h1>}
        <div className="results-layout">
          <aside
            id="filtros"
            className={"filters-panel" + (showFilters ? " open" : "")}
            aria-label="Filtros"
          >
            {!lockGroup && !category && (
              <FilterGroup title="Departamento">
                {[
                  ["", "Todo"],
                  ...Object.entries(groups).map(([k, g]) => [k, g.label]),
                ].map(([key, label]) => (
                  <button
                    key={key || "todo"}
                    className="filter-option"
                    aria-pressed={group === key}
                    onClick={() => {
                      setGroup(key);
                      clear();
                    }}
                  >
                    {label}
                  </button>
                ))}
              </FilterGroup>
            )}
            {groupCategories.length > 1 && (
              <FilterGroup title="Categoría">
                {groupCategories.map((c) => {
                  const n = countIn({ category: c });
                  return n ? (
                    <button
                      key={c}
                      className="filter-option"
                      aria-pressed={chosenCategory === c}
                      onClick={() => setCategory(chosenCategory === c ? "" : c)}
                    >
                      {categories[c]} <span className="count">({n})</span>
                    </button>
                  ) : null;
                })}
              </FilterGroup>
            )}
            {lines.length > 0 && (
              <FilterGroup title="Colección">
                {lines.map((l) => (
                  <button
                    key={l}
                    className="filter-option"
                    aria-pressed={line === l}
                    onClick={() => setLine(line === l ? "" : l)}
                  >
                    {l} <span className="count">({countIn({ line: l })})</span>
                  </button>
                ))}
              </FilterGroup>
            )}
            {sizeOptions.length > 0 && (
              <FilterGroup title="Talla">
                <div className="size-chips">
                  {sizeOptions.map((s) => (
                    <button
                      key={s}
                      aria-pressed={size === s}
                      aria-label={
                        kidSizes.includes(s) ? `Talla ${s} niños` : `Talla ${s}`
                      }
                      onClick={() => setSize(size === s ? "" : s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </FilterGroup>
            )}
            <FilterGroup title="Disponibilidad">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                />
                Solo con existencias
              </label>
            </FilterGroup>
            {active && (
              <button className="text-button" onClick={clear}>
                Quitar filtros
              </button>
            )}
          </aside>
          <div className="results">
            <div className="results-bar">
              <p className="muted small" role="status">
                {products
                  ? `${shown.length} ${shown.length === 1 ? "resultado" : "resultados"}`
                  : "Cargando…"}
                {search && (
                  <>
                    {" · "}
                    <Link
                      href={group ? `/productos?tipo=${group}` : "/productos"}
                    >
                      Quitar búsqueda
                    </Link>
                  </>
                )}
              </p>
              <button
                className="filters-toggle"
                aria-expanded={showFilters}
                aria-controls="filtros"
                onClick={() => setShowFilters(!showFilters)}
              >
                Filtros{active ? " •" : ""}
              </button>
              <label className="sort">
                Ordenar por
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="name">Nombre</option>
                  <option value="price-asc">Menor precio</option>
                  <option value="price-desc">Mayor precio</option>
                </select>
              </label>
            </div>
            {error ? (
              <p className="notice" role="alert">
                {error}
              </p>
            ) : products === null ? (
              <div
                className="product-grid"
                aria-busy="true"
                aria-label="Cargando"
              >
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="card skeleton">
                    <div className="product-photo" />
                  </div>
                ))}
              </div>
            ) : !shown.length ? (
              <div className="empty">
                <h2>
                  {products.length ? "No encontramos artículos" : "Muy pronto"}
                </h2>
                <p className="muted">
                  {products.length
                    ? "Revisa la ortografía, usa palabras más generales o quita filtros."
                    : "Estamos preparando los artículos de esta sección."}
                </p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ¿Buscas algo en especial? Pregúntanos por WhatsApp ↗
                </a>
              </div>
            ) : (
              <div className="product-grid">
                {shown.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// Fila de productos para la página de inicio (se oculta si está vacía).
export function ProductRow({ section, title, limit = 10 }) {
  const [products, setProducts] = useState(null);
  useEffect(() => {
    loadCatalog()
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);
  if (products === null)
    return (
      <section className="shell row-section" aria-busy="true">
        <div className="product-row">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="card skeleton">
              <div className="product-photo" />
            </div>
          ))}
        </div>
      </section>
    );
  const shown = filterProducts(products, {
    group: section || "",
    available: true,
  }).slice(0, limit);
  if (!shown.length) return null;
  return (
    <section
      className={"shell row-section theme-" + (section || "todo")}
      aria-label={title}
    >
      <div className="row-heading">
        <h2>{title}</h2>
        <Link href={section ? sectionPath[section] : "/productos"}>
          Ver todo ›
        </Link>
      </div>
      <div className="product-row">
        {shown.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}

function CatalogFromUrl() {
  const params = useSearchParams();
  const q = (params.get("q") || "").slice(0, 100).trim();
  const g = params.get("tipo") || "";
  const initialGroup = Object.hasOwn(groups, g) ? g : "";
  // Una búsqueda nueva desde la barra superior reinicia el catálogo.
  return (
    <CatalogView
      key={q + "|" + initialGroup}
      initialSearch={q}
      initialGroup={initialGroup}
    />
  );
}

export default function Catalog({ category, section }) {
  if (section)
    return <CatalogView initialSearch="" initialGroup={section} lockGroup />;
  if (category)
    return <CatalogView category={category} initialSearch="" initialGroup="" />;
  return (
    <Suspense fallback={<section className="shell section" aria-busy="true" />}>
      <CatalogFromUrl />
    </Suspense>
  );
}
