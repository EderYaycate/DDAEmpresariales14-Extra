export const SHIPPING_COST = 1000; // S/ 10.00
export const FREE_SHIPPING_FROM = 20000; // envío gratis desde S/ 200.00, inclusive

// Calcula el total de un pedido. Todo en ENTEROS (céntimos).
//
//   lines    [{ productId, qty, price? }]   `price` es lo que vio el navegador: NO se usa
//   catalog  [{ id, price, ... }]           el precio que vale es el del catálogo
//
// El `price` de la línea se ignora a propósito: es un dato del cliente y el cliente se
// puede equivocar o mentir. El precio que cuenta se busca en el catálogo por su id.
export function orderTotal(lines, catalog) {
  let subtotal = 0;

  for (const line of lines) {
    const product = catalog.find((p) => p.id === line.productId);
    // Si se llegó aquí con un producto inexistente, la validación lo dejó pasar: es un
    // error de programa, no un pedido inválido, y por eso se lanza en vez de devolver 0.
    if (!product) throw new Error(`Producto desconocido: ${line.productId}`);

    subtotal += product.price * line.qty;
  }

  // Un carrito vacío no paga envío: no hay nada que enviar. El límite del envío gratis es
  // inclusive, así que la comparación es >= y no >: en S/ 200.00 exactos ya es gratis.
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_COST;

  return { subtotal, shipping, total: subtotal + shipping };
}
