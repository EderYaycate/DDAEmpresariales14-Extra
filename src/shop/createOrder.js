import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

// La lógica del SERVIDOR al recibir un pedido (en el curso sería la vista de Django REST Framework).
//
//   payload  { customer, lines, payment, total? }   `total` es el que calculó el navegador: NO se usa
//   catalog  el catálogo del servidor
//
// El orden importa: primero validar, después calcular. Si se calculara antes, orderTotal
// lanzaría por un producto inexistente y el cliente recibiría un error de programa en
// lugar de la lista de lo que tiene que corregir.
let counter = 0;

export async function createOrder(payload, catalog) {
  // 1. Se revalida TODO, aunque el formulario ya lo haya revisado. Esta petición pudo no
  //    venir de la pantalla: curl, Postman o un script llegan a la misma función.
  const errors = validateOrder(payload, catalog);
  if (errors.length > 0) {
    throw Object.assign(new Error("Pedido inválido"), { errors });
  }

  // 2. El total se recalcula con el catálogo; payload.total ni se lee.
  const { subtotal, shipping, total } = orderTotal(payload.lines, catalog);

  // 3. Cada línea se reconstruye con el nombre y el precio del catálogo de ESTE momento,
  //    no con lo que traía el navegador. El pedido queda con los datos del servidor.
  const lines = payload.lines.map((line) => {
    const product = catalog.find((p) => p.id === line.productId);
    return {
      productId: product.id,
      name: product.name,
      qty: line.qty,
      unitPrice: product.price,
    };
  });

  counter += 1;
  const id = `PED-${String(counter).padStart(4, "0")}`;

  return {
    id,
    status: "creado",
    customer: payload.customer,
    payment: payload.payment,
    lines,
    subtotal,
    shipping,
    total,
  };
}
