"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import ImagePicker from "./ImagePicker";
import { request, money, statuses } from "../lib/client";
import {
  categories,
  groups,
  hasSizes,
  sizesFor,
  lineSuggestions,
  ONE_SIZE,
  sizeLabel,
} from "../lib/catalog";

const actionLabels = {
  confirmed: "Confirmar pedido",
  shipped: "Marcar enviado",
  completed: "Marcar completado",
  cancelled: "Cancelar pedido",
};
function ChangePassword() {
  const [busy, setBusy] = useState(false),
    [msg, setMsg] = useState(""),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setError("");
    setMsg("");
    if (f.get("password") !== f.get("confirm"))
      return setError("Las contraseñas nuevas no coinciden.");
    setBusy(true);
    try {
      await request({
        action: "changePassword",
        current: f.get("current"),
        password: f.get("password"),
      });
      form.reset();
      setMsg("Contraseña actualizada. Cerramos tus otras sesiones.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel">
      <summary>Cambiar contraseña</summary>
      <form onSubmit={submit}>
        <label>
          Contraseña actual
          <input
            name="current"
            type="password"
            autoComplete="current-password"
            required
            maxLength="200"
          />
        </label>
        <label>
          Nueva contraseña (mínimo 10 caracteres)
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength="10"
            maxLength="200"
            required
          />
        </label>
        <label>
          Repite la nueva contraseña
          <input
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength="10"
            maxLength="200"
            required
          />
        </label>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        {msg && (
          <p className="success" role="status">
            {msg}
          </p>
        )}
        <button className="button" disabled={busy}>
          {busy ? "Guardando…" : "Guardar contraseña"}
        </button>
      </form>
    </details>
  );
}

function ResetCode() {
  const [busy, setBusy] = useState(false),
    [result, setResult] = useState(null),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(
        await request({ action: "createReset", email: f.get("email") }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="panel">
      <summary>Código de recuperación para un cliente</summary>
      <form onSubmit={submit}>
        <p className="muted small">
          Úsalo cuando un cliente olvide su contraseña. Verifica primero que te
          escribe desde el teléfono de sus pedidos. El código vale 30 minutos y
          reemplaza al anterior.
        </p>
        <label>
          Correo de la cuenta
          <input name="email" type="email" required maxLength="200" />
        </label>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <button className="button" disabled={busy}>
          Generar código
        </button>
        {result && (
          <div className="success" role="status">
            <p>
              Código para {result.name}:{" "}
              <strong className="code">{result.code}</strong>
            </p>
            <p className="muted small">
              Envíaselo por WhatsApp junto con el enlace /recuperar. No se
              volverá a mostrar.
            </p>
          </div>
        )}
      </form>
    </details>
  );
}

export default function Account({ admin = false }) {
  const [me, setMe] = useState(null),
    [orders, setOrders] = useState([]),
    [products, setProducts] = useState([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [editing, setEditing] = useState(null),
    [formCategory, setFormCategory] = useState("oversize"),
    [formVersion, setFormVersion] = useState(0);
  const load = useCallback(async () => {
    const r = await fetch("/api/shop?kind=me");
    if (!r.ok) throw Error("No se pudo cargar la cuenta.");
    const m = await r.json();
    setMe(m);
    if (m.role !== "guest") {
      const o = await fetch("/api/shop?kind=orders");
      if (!o.ok) throw Error("No se pudieron cargar los pedidos.");
      setOrders(await o.json());
      if (admin && m.role === "admin") {
        const p = await fetch("/api/shop?kind=admin");
        if (!p.ok) throw Error("No se pudieron cargar los productos.");
        setProducts(await p.json());
      }
    } else {
      setOrders([]);
      setProducts([]);
    }
  }, [admin]);
  useEffect(() => {
    Promise.resolve()
      .then(load)
      .catch((e) => setError(e.message));
  }, [load]);
  async function act(body) {
    setBusy(true);
    setError("");
    try {
      await request(body);
      await load();
      window.dispatchEvent(new Event("outcast-session"));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const category = f.get("category");
    const stock = hasSizes(category)
      ? Object.fromEntries(
          sizesFor(category).map((s) => [s, Number(f.get("talla-" + s))]),
        )
      : { [ONE_SIZE]: Number(f.get("unico")) };
    setBusy(true);
    setError("");
    try {
      let image = editing?.image || "";
      const file = f.get("photo");
      if (file instanceof File && file.size) {
        const upload = new FormData();
        upload.set("image", file);
        const response = await fetch("/api/images", {
          method: "POST",
          body: upload,
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "Error subiendo la imagen.");
        image = result.url;
      }
      if (
        await act({
          action: "saveProduct",
          id: editing?.id,
          name: f.get("name"),
          description: f.get("description"),
          price: Number(f.get("price")),
          category,
          line: f.get("line"),
          image,
          active: f.get("active") === "on",
          stock,
        })
      ) {
        setEditing(null);
        setFormCategory("oversize");
        form.reset();
        setFormVersion((v) => v + 1);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const allowed = admin ? me?.role === "admin" : me?.role === "customer";
  return (
    <section className="shell section">
      <p className="eyebrow">{admin ? "Administración" : "Área de cliente"}</p>
      <h1>{admin ? "Tu tienda, en orden." : "Mi cuenta"}</h1>
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      {!me ? (
        <p>Cargando…</p>
      ) : !admin && me.role === "admin" ? (
        <div className="panel">
          <p>Tu sesión es de administrador.</p>
          <Link className="button" href="/admin">
            Ir a administración
          </Link>
        </div>
      ) : !allowed ? (
        <div className="panel narrow">
          <h2>Inicia sesión para continuar</h2>
          <Link
            className="button"
            href={admin ? "/login?role=admin" : "/login"}
          >
            Iniciar sesión
          </Link>
        </div>
      ) : (
        <>
          <div className="account-bar">
            <p>
              {me.name || "Administrador"}
              {me.email && <span className="muted"> · {me.email}</span>}
            </p>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => act({ action: "logout" })}
            >
              Cerrar sesión
            </button>
          </div>
          <div className="account-tools">
            {admin ? <ResetCode /> : <ChangePassword />}
          </div>
          {admin && (
            <div className="admin-grid">
              <form
                key={(editing?.id || "new") + formVersion}
                className="panel"
                onSubmit={save}
              >
                <h2>{editing ? "Editar artículo" : "Nuevo artículo"}</h2>
                <label>
                  Nombre
                  <input
                    name="name"
                    required
                    maxLength="150"
                    defaultValue={editing?.name}
                  />
                </label>
                <label>
                  Descripción
                  <textarea
                    name="description"
                    maxLength="2000"
                    defaultValue={editing?.description}
                  />
                </label>
                <label>
                  Precio MXN
                  <input
                    name="price"
                    type="number"
                    min="0.01"
                    max="100000"
                    step="0.01"
                    required
                    defaultValue={editing?.price}
                  />
                </label>
                <label>
                  Categoría
                  <select
                    name="category"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    {Object.values(groups).map((g) => (
                      <optgroup key={g.label} label={g.label}>
                        {g.categories.map((c) => (
                          <option key={c} value={c}>
                            {categories[c]}
                            {hasSizes(c) ? " (con tallas)" : ""}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <label>
                  Colección o franquicia (opcional)
                  <input
                    name="line"
                    list="colecciones"
                    maxLength="60"
                    placeholder="Anime, Club Misterio, Marca original…"
                    defaultValue={editing?.line || ""}
                  />
                  <datalist id="colecciones">
                    {[
                      ...new Set([
                        ...lineSuggestions,
                        ...products.map((p) => p.line).filter(Boolean),
                      ]),
                    ].map((l) => (
                      <option key={l} value={l} />
                    ))}
                  </datalist>
                </label>
                <ImagePicker current={editing?.image || ""} />
                {hasSizes(formCategory) ? (
                  <fieldset>
                    <legend>Existencias por talla</legend>
                    <div className="sizes">
                      {sizesFor(formCategory).map((s) => (
                        <label key={s}>
                          {s}
                          <input
                            name={"talla-" + s}
                            type="number"
                            min="0"
                            max="10000"
                            required
                            defaultValue={editing?.stock[s] || 0}
                          />
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ) : (
                  <label>
                    Piezas disponibles
                    <input
                      name="unico"
                      type="number"
                      min="0"
                      max="10000"
                      required
                      defaultValue={editing?.stock[ONE_SIZE] || 0}
                    />
                  </label>
                )}
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={editing ? editing.active : true}
                  />
                  Visible en catálogo
                </label>
                <button className="button" disabled={busy}>
                  {busy ? "Guardando…" : "Guardar artículo"}
                </button>
                {editing && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      setEditing(null);
                      setFormCategory("oversize");
                    }}
                  >
                    Cancelar edición
                  </button>
                )}
              </form>
              <div className="panel">
                <h2>Productos ({products.length})</h2>
                <p className="muted">
                  No se publican artículos de ejemplo. Agrega tus productos y
                  fotografías reales.
                </p>
                {products.map((p) => (
                  <div className="admin-row" key={p.id}>
                    <strong>{p.name}</strong>
                    <p>
                      {categories[p.category]}
                      {p.line && ` · ${p.line}`} · {money(p.price)} ·{" "}
                      {p.active ? "Visible" : "Oculto"}
                    </p>
                    <p>
                      {Object.entries(p.stock)
                        .map(([s, n]) =>
                          sizeLabel(s) ? `${s}: ${n}` : `${n} piezas`,
                        )
                        .join(" / ")}
                    </p>
                    <button
                      className="text-button"
                      onClick={() => {
                        setEditing(p);
                        setFormCategory(p.category);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Editar<span className="sr-only"> {p.name}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          <h2 className="section-title">Pedidos ({orders.length})</h2>
          {!orders.length ? (
            <p className="muted">
              Todavía no hay pedidos.{" "}
              {!admin && <Link href="/productos">Explorar catálogo ↗</Link>}
            </p>
          ) : (
            orders.map((o) => (
              <article className="panel order" key={o.id}>
                <div className="section-heading">
                  <h3>#{o.id.slice(0, 8)}</h3>
                  <span className={"status status-" + o.status}>
                    {statuses[o.status]}
                  </span>
                </div>
                <p>
                  {new Date(o.created).toLocaleString("es-MX")} ·{" "}
                  {money(o.total)} MXN
                </p>
                {admin && (
                  <p>
                    {o.name} · {o.phone} ·{" "}
                    {o.delivery === "pickup" ? "Recoger" : "Envío"}
                  </p>
                )}
                <ul>
                  {o.items.map((i) => (
                    <li key={i.id + i.size}>
                      {i.quantity} × {i.name}
                      {sizeLabel(i.size) && ` / ${i.size}`} / {money(i.price)}{" "}
                      c/u
                    </li>
                  ))}
                </ul>
                {admin && (
                  <div className="actions order-actions">
                    {(
                      {
                        pending: ["confirmed", "cancelled"],
                        confirmed: ["shipped", "cancelled"],
                        shipped: ["completed"],
                        completed: [],
                        cancelled: [],
                      }[o.status] || []
                    ).map((status) => (
                      <button
                        key={status}
                        className={
                          status === "cancelled"
                            ? "text-button danger"
                            : "button small"
                        }
                        disabled={busy}
                        onClick={() =>
                          (status !== "cancelled" ||
                            window.confirm(
                              `¿Cancelar el pedido #${o.id.slice(0, 8)}? No se puede deshacer.`,
                            )) &&
                          act({ action: "status", id: o.id, status })
                        }
                      >
                        {actionLabels[status]}
                      </button>
                    ))}
                  </div>
                )}
              </article>
            ))
          )}
          {admin && (
            <p className="muted">
              Confirmar descuenta existencias de forma atómica. Cancelar un
              pedido confirmado las devuelve. Los pedidos pendientes no reservan
              stock. Confirma el pago y la entrega con el cliente antes de
              avanzar el estado.
            </p>
          )}
        </>
      )}
    </section>
  );
}
