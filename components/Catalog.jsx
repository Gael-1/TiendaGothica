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
} from "../lib/catalog";
import { money } from "../lib/client";
import { WHATSAPP_URL } from "../lib/store";

function Card({ p }) {
  const sized = hasSizes(p.category);
  const offered = sized ? sizesFor(p.category).filter((s) => s in p.stock) : [];
  const soldOut = !Object.values(p.stock).some((n) => n > 0);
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
        <p className="eyebrow">
          {categories[p.category]}
          {p.line && ` · ${p.line}`}
        </p>
        <h3>{p.name}</h3>
        <p className="price">{money(p.price)}</p>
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
      </Link>
    </article>
  );
}

function CatalogView({
  category,
  featured,
  initialSearch,
  initialGroup,
  lockGroup = false,
}) {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(initialSearch);
  const [group, setGroup] = useState(initialGroup);
  const [chosenCategory, setCategory] = useState("");
  const [line, setLine] = useState("");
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
    group: category ? "" : group,
    line,
    category: category || chosenCategory,
    size,
    available,
    sort,
  });
  const active =
    Boolean(search || chosenCategory || line || size || available) ||
    sort !== "name";
  const groupCategories = group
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
  // Colecciones disponibles en lo que se está viendo (Anime, Club Misterio…).
  const lines = [
    ...new Set(
      filterProducts(products || [], {
        category,
        group: category ? "" : group,
      })
        .map((p) => p.line)
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, "es"));
  const Heading = featured ? "h2" : "h1";
  const title = featured
    ? "La colección"
    : category
      ? categories[category]
      : group
        ? groups[group].label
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
      {!featured && !category && !lockGroup && (
        <div className="chips" role="group" aria-label="Tipo de artículo">
          {[
            ["", "Todo"],
            ...Object.entries(groups).map(([k, g]) => [k, g.label]),
          ].map(([key, label]) => (
            <button
              key={key || "todo"}
              aria-pressed={group === key}
              onClick={() => {
                setGroup(key);
                setCategory("");
                setSize("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {!featured && (
        <div className="toolbar">
          <label className="search">
            <span className="sr-only">Buscar</span>
            <input
              type="search"
              placeholder="Buscar ropa, figuras, joyería…"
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
            {!category && groupCategories.length > 1 && (
              <label>
                Categoría
                <select
                  value={chosenCategory}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Todas</option>
                  {groupCategories.map((key) => (
                    <option key={key} value={key}>
                      {categories[key]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {lines.length > 0 && (
              <label>
                Colección
                <select value={line} onChange={(e) => setLine(e.target.value)}>
                  <option value="">Todas</option>
                  {lines.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
            )}
            {sizeOptions.length > 0 && (
              <label>
                Talla
                <select value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="">Todas</option>
                  {sizeOptions.map((s) => (
                    <option key={s} value={s}>
                      {kidSizes.includes(s) ? `${s} (niños)` : s}
                    </option>
                  ))}
                </select>
              </label>
            )}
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
                  setLine("");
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
          {shown.length} {shown.length === 1 ? "artículo" : "artículos"}
          {search.trim() && ` para “${search.trim()}”`}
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
              : "Pronto encontrarás aquí los artículos disponibles."}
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

function CatalogFromUrl(props) {
  const params = useSearchParams();
  const q = (params.get("q") || "").slice(0, 100);
  const g = params.get("tipo") || "";
  const initialGroup = Object.hasOwn(groups, g) ? g : "";
  // Al buscar desde la lupa con otra búsqueda, se reinicia el catálogo.
  return (
    <CatalogView
      key={q + "|" + initialGroup}
      {...props}
      initialSearch={q}
      initialGroup={initialGroup}
    />
  );
}

export default function Catalog({ category, section, featured = false }) {
  if (section)
    return <CatalogView initialSearch="" initialGroup={section} lockGroup />;
  if (featured || category)
    return (
      <CatalogView
        category={category}
        featured={featured}
        initialSearch=""
        initialGroup=""
      />
    );
  return (
    <Suspense fallback={<section className="shell section" aria-busy="true" />}>
      <CatalogFromUrl />
    </Suspense>
  );
}
