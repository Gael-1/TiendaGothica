// Categorías de la tienda. La ropa usa tallas; lo demás, existencias únicas.
export const categories = {
  oversize: "Oversize",
  clasica: "Clásica",
  hoodie: "Hoodie",
  mujer: "Mujer",
  ninos: "Niños",
  figuras: "Figuras",
  coleccion: "Artículos de colección",
  joyeria: "Joyería",
  accesorios: "Accesorios",
  otros: "Más artículos",
};
// Secciones para la navegación rápida del catálogo.
export const groups = {
  ropa: { label: "Ropa", categories: ["oversize", "clasica", "hoodie"] },
  mujer: { label: "Mujer", categories: ["mujer"] },
  ninos: { label: "Niños", categories: ["ninos"] },
  coleccionables: {
    label: "Coleccionables",
    categories: ["figuras", "coleccion"],
  },
  joyeria: { label: "Joyería", categories: ["joyeria"] },
  accesorios: { label: "Accesorios", categories: ["accesorios"] },
  otros: { label: "Más", categories: ["otros"] },
};
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
export const kidSizes = ["2", "4", "6", "8", "10", "12", "14", "16"];
export const allSizes = [...sizes, ...kidSizes];
export const ONE_SIZE = "Única";
// Tallas que acepta cada categoría ([] = sin talla).
export function sizesFor(category) {
  if (category === "ninos") return kidSizes;
  if (["oversize", "clasica", "hoodie", "mujer"].includes(category))
    return sizes;
  return [];
}
export const hasSizes = (category) => sizesFor(category).length > 0;
// Sugerencias para el campo «Colección» (se puede escribir cualquier otra).
export const lineSuggestions = [
  "Anime",
  "Club Misterio",
  "Marca original",
  "Videojuegos",
  "Películas y series",
];
export const sizeLabel = (size) => (size === ONE_SIZE ? "" : size);
export function filterProducts(
  products,
  {
    search = "",
    category = "",
    group = "",
    line = "",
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
        (!line || p.line === line) &&
        (!term ||
          (
            p.name +
            " " +
            p.description +
            " " +
            (categories[p.category] || "") +
            " " +
            (p.line || "")
          )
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

// Presentación de cada sección: título, frase y tema visual (clase theme-<clave>).
export const sectionInfo = {
  ropa: {
    title: "Ropa",
    tagline: "Oversize, clásicas y hoodies con actitud gótica y anime.",
  },
  mujer: {
    title: "Mujer",
    tagline: "Prendas con carácter, cortes favorecedores y detalles oscuros.",
  },
  ninos: {
    title: "Niños",
    tagline: "Ropa cómoda y divertida para los más pequeños de la casa.",
  },
  coleccionables: {
    title: "Coleccionables",
    tagline:
      "Figuras y artículos de colección: anime, Club Misterio y marcas originales.",
  },
  joyeria: {
    title: "Joyería",
    tagline: "Collares, anillos y aretes para completar tu estilo.",
  },
  accesorios: {
    title: "Accesorios",
    tagline: "Gorras, bolsas, llaveros y más detalles.",
  },
  otros: {
    title: "Más artículos",
    tagline: "Hallazgos y novedades de todo un poco.",
  },
};
// Sección a la que pertenece una categoría (para el tema y la ruta de migas).
export function sectionOf(category) {
  return (
    Object.keys(groups).find((g) => groups[g].categories.includes(category)) ||
    "otros"
  );
}
export const sectionPath = {
  ropa: "/ropa",
  mujer: "/mujer",
  ninos: "/ninos",
  coleccionables: "/coleccionables",
  joyeria: "/joyeria",
  accesorios: "/productos?tipo=accesorios",
  otros: "/productos?tipo=otros",
};
