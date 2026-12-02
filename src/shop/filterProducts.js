// Filtra el catálogo del cliente. Función PURA: filter() ya devuelve un arreglo nuevo y conserva el orden.
//
//   query     texto que se busca en el nombre; sin distinguir mayúsculas y sin espacios en los bordes ("" no filtra)
//   category  nombre de una categoría; "all" (o "") no filtra
//   maxPrice  precio máximo en CÉNTIMOS, inclusive; null no filtra
//
// Los tres filtros se COMBINAN con &&: un producto aparece solo si cumple todos los que están activos.
// Cada condición es "no hay filtro O el producto lo cumple", así un filtro apagado no descarta nada.
export function filterProducts(products, { query = "", category = "all", maxPrice = null } = {}) {
  const term = String(query ?? "").trim().toLowerCase();

  return products.filter((product) => {
    const matchesQuery = term === "" || product.name.toLowerCase().includes(term);
    const matchesCategory = category === "all" || category === "" || product.category === category;
    const matchesPrice = maxPrice === null || product.price <= maxPrice;

    return matchesQuery && matchesCategory && matchesPrice;
  });
}
