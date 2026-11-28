"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import { cartLimit, sizes } from "../lib/catalog";

export function Stepper({ value, min = 1, max = 99, onChange, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="Quitar una"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="Agregar una"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}

export default function ProductSelection({ product }) {
  const { cart, ready, addToCart } = useCart();
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const already =
    cart.find((i) => i.id === product.id && i.size === size)?.quantity || 0;
  const remaining = Math.max(0, cartLimit(product, size) - already);
  const offered = sizes.filter((s) => s in product.stock);
  const soldOut = !offered.some((s) => product.stock[s] > 0);

  if (soldOut)
    return (
      <p className="notice">
        Esta prenda está agotada por ahora. Escríbenos para saber cuándo vuelve.
      </p>
    );

  return (
    <div className="selection">
      <fieldset>
        <legend>Talla</legend>
        <div className="size-buttons">
          {offered.map((s) => (
            <button
              type="button"
              key={s}
              disabled={!product.stock[s]}
              aria-pressed={size === s}
              aria-label={product.stock[s] ? s : `${s}, agotada`}
              onClick={() => {
                setSize(s);
                setQuantity(1);
                setMessage("");
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="muted small" aria-live="polite">
        {!size
          ? "Selecciona una talla para continuar."
          : remaining
            ? product.stock[size] <= 3
              ? `Últimas ${product.stock[size]} piezas en ${size}.`
              : `Disponible en ${size}.`
            : "Ya tienes en tu bolsa todas las piezas disponibles de esta talla."}
      </p>
      <div className="buy-row">
        <Stepper
          label="Cantidad"
          value={quantity}
          max={Math.max(1, remaining)}
          onChange={setQuantity}
        />
        <button
          className="button"
          disabled={!ready || !size || remaining < 1 || quantity > remaining}
          onClick={() => {
            addToCart(product, size, quantity);
            setMessage(`Añadiste ${quantity} × ${product.name} (${size}).`);
            setQuantity(1);
          }}
        >
          Añadir a la bolsa
        </button>
      </div>
      <p role="status" className="added">
        {message}
        {message && (
          <>
            {" "}
            <Link href="/carrito">Ver bolsa ↗</Link>
          </>
        )}
      </p>
    </div>
  );
}
