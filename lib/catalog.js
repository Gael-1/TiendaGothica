// Categorías de la tienda. Las de ropa usan tallas; las demás, existencias únicas.
export const categories = {
  oversize: "Oversize",
  clasica: "Clásica",
  hoodie: "Hoodie",
  figuras: "Figuras",
  accesorios: "Accesorios",
  otros: "Más artículos",
};
// Grupos para la navegación rápida del catálogo.
export const groups = {
  ropa: { label: "Ropa", categories: ["oversize", "clasica", "hoodie"] },
  figuras: { label: "Figuras", categories: ["figuras"] },
  accesorios: { label: "Accesorios", categories: ["accesorios"] },
  otros: { label: "Más", categories: ["otros"] },
};
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
export const ONE_SIZE = "Única";
export const hasSizes = (category) => groups.ropa.categories.includes(category);
// Talla que se muestra al cliente ("" para artículos sin talla).
export const sizeLabel = (size) => (size === ONE_SIZE ? "" : size);
export function filterProducts(
  products,
  {
    search = "",
    category = "",
    group = "",
    size = "",
    available = false,
    sort = "name",
  } = {},
) {
  const term = search.trim().toLocaleLowerCase("es");
  return products
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (!group || groups[group]?.categories.includes(p.category)) &&
        (!term ||
          (p.name + " " + p.description + " " + (categories[p.category] || ""))
            .toLocaleLowerCase("es")
            .includes(term)) &&
        (!size || (p.stock[size] || 0) > 0) &&
        (!available || Object.values(p.stock).some((n) => n > 0)),
    )
    .sort((a, b) =>
      sort === "price-asc"
        ? a.price - b.price
        : sort === "price-desc"
          ? b.price - a.price
          : a.name.localeCompare(b.name, "es"),
    );
}
export function cartLimit(product, size) {
  return Math.min(99, Math.max(0, product.stock?.[size] ?? 0));
}
