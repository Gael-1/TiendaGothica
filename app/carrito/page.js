"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "../../context/CartContext";
import { request, money } from "../../lib/client";
import { WHATSAPP_LABEL } from "../../lib/store";
import { Stepper } from "../../components/ProductSelection";
import { sizeLabel } from "../../lib/catalog";

export default function Page() {
  const { cart, ready, removeFromCart, updateQuantity, totalPrice, clearCart } =
    useCart();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [me, setMe] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    fetch("/api/shop?kind=me")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setMe)
      .catch(() => setMe({ role: "guest" }));
  }, []);

  async function checkout(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setOrder(null);
    try {
      const f = new FormData(e.currentTarget);
      const o = await request({
        action: "order",
        name: f.get("name"),
        phone: f.get("phone"),
        delivery: f.get("delivery"),
        items: cart.map(({ id, size, quantity }) => ({ id, size, quantity })),
      });
      setOrder(o);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready)
    return (
      <section className="shell section" aria-busy="true">
        <p className="muted">Cargando bolsa…</p>
      </section>
    );

  const count = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <section className="shell section">
      <p className="eyebrow">Tu selección</p>
      <h1>La bolsa</h1>
      {!cart.length ? (
        <div className="empty">
          <p>Tu bolsa está vacía.</p>
          <Link className="button" href="/productos">
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="checkout-grid">
          <div>
            <ul
              className="cart-list"
              aria-label={`${count} artículos en la bolsa`}
            >
              {cart.map((i) => (
                <li className="cart-row" key={i.id + i.size}>
                  <Link className="cart-thumb" href={`/productos/${i.id}`}>
                    {i.image ? (
                      <Image src={i.image} alt="" width={96} height={144} />
                    ) : (
                      <span aria-hidden="true">✦</span>
                    )}
                  </Link>
                  <div className="cart-info">
                    <h2>
                      <Link href={`/productos/${i.id}`}>{i.name}</Link>
                    </h2>
                    <p className="muted small">
                      {sizeLabel(i.size) && `Talla ${i.size} · `}
                      {money(i.price)} c/u
                    </p>
                    <div className="cart-controls">
                      <Stepper
                        label={`Cantidad de ${i.name}${sizeLabel(i.size) ? " talla " + i.size : ""}`}
                        value={i.quantity}
                        onChange={(n) => {
                          updateQuantity(i.id, i.size, n);
                          setOrder(null);
                        }}
                      />
                      <button
                        className="text-button"
                        onClick={() => {
                          removeFromCart(i.id, i.size);
                          setOrder(null);
                        }}
                      >
                        Quitar<span className="sr-only"> {i.name}</span>
                      </button>
                    </div>
                  </div>
                  <p className="cart-line-total">
                    {money(i.price * i.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            {confirmClear ? (
              <p className="inline-confirm">
                ¿Vaciar toda la bolsa?{" "}
                <button
                  className="text-button danger"
                  onClick={() => {
                    clearCart();
                    setOrder(null);
                    setConfirmClear(false);
                  }}
                >
                  Sí, vaciar
                </button>{" "}
                <button
                  className="text-button"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancelar
                </button>
              </p>
            ) : (
              <button
                className="text-button"
                onClick={() => setConfirmClear(true)}
              >
                Vaciar bolsa
              </button>
            )}
          </div>
          <form
            className="panel checkout"
            onSubmit={checkout}
            onChange={() => setOrder(null)}
          >
            <h2>Resumen</h2>
            <dl className="summary">
              <div>
                <dt>Subtotal ({count})</dt>
                <dd>{money(totalPrice)}</dd>
              </div>
              <div>
                <dt>Envío</dt>
                <dd>Por cotizar</dd>
              </div>
            </dl>
            {me?.role === "guest" && (
              <p className="muted small">
                <Link href="/login?next=/carrito">Inicia sesión</Link> para
                guardar este pedido en tu historial, o continúa como invitado.
              </p>
            )}
            {me?.role === "customer" && (
              <p className="muted small">
                Sesión iniciada como {me.name}. El pedido aparecerá en tu
                cuenta.
              </p>
            )}
            <label>
              Nombre
              <input name="name" required maxLength="100" autoComplete="name" />
            </label>
            <label>
              Teléfono (10 dígitos)
              <input
                name="phone"
                type="tel"
                inputMode="tel"
                required
                pattern="[+0-9 \(\)\-]{10,25}"
                title="Escribe al menos 10 dígitos"
                autoComplete="tel"
              />
            </label>
            <label>
              Entrega
              <select name="delivery">
                <option value="pickup">Recoger (coordinamos punto)</option>
                <option value="shipping">
                  Envío a domicilio (por cotizar)
                </option>
              </select>
            </label>
            <button className="button full" disabled={busy}>
              {busy ? "Verificando…" : "Preparar pedido"}
            </button>
            <p className="muted small">
              Verificamos precios y existencias. Tu pedido queda pendiente hasta
              confirmarlo contigo por WhatsApp. Nunca te pediremos datos de
              tarjeta en este sitio. Consulta el{" "}
              <Link href="/privacidad">aviso de privacidad</Link>.
            </p>
            {error && (
              <p className="notice" role="alert">
                {error}
              </p>
            )}
            {order && (
              <div className="success" role="status">
                <p>
                  Folio <strong>#{order.id.slice(0, 8)}</strong> listo. Último
                  paso: abre WhatsApp y envía el mensaje.
                </p>
                <a
                  className="button full"
                  href={order.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir WhatsApp y enviar ↗
                </a>
                <p className="muted small">
                  Si no se abre, escríbenos al {WHATSAPP_LABEL} con tu folio.
                </p>
              </div>
            )}
          </form>
        </div>
      )}
    </section>
  );
}
