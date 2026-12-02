export function filterProducts(products, { query = "", category = "all", maxPrice = null } = {}) {
  const q = query.trim().toLowerCase();
  return products.filter((p) => {
    const byQuery = q === "" || p.name.toLowerCase().includes(q);
    const byCategory = category === "all" || category === "" || p.category === category;
    const byPrice = maxPrice === null || p.price <= maxPrice;
    // Arreglo 1: los filtros SIEMPRE se combinan con &&. El original usaba || cuando
    // había texto y categoría a la vez, así que "mouse" + "Teclados" devolvía los teclados.
    return byQuery && byCategory && byPrice;
  });
}
