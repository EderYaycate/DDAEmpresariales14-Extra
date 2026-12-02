import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

let counter = 0;

export async function createOrder(payload, catalog) {
  // Arreglo 4: el original decía «el formulario del checkout ya validó los datos antes de
  // llegar aquí» y no validaba nada. Pero aquí se llega también con curl o con un script,
  // sin pasar por el formulario, así que el servidor revalida TODO por su cuenta.
  const errors = validateOrder(payload, catalog);
  if (errors.length > 0) {
    throw Object.assign(new Error("Pedido inválido"), { errors });
  }

  // Arreglo 4 (parte 2): el total se recalcula con el catálogo. El original copiaba
  // payload.total y ponía shipping en 0, de modo que el navegador decidía cuánto se cobraba.
  const { subtotal, shipping, total } = orderTotal(payload.lines, catalog);

  counter += 1;
  const lines = payload.lines.map((line) => {
    const product = catalog.find((p) => p.id === line.productId);
    // El unitPrice sale del catálogo, no de line.price.
    return { productId: product.id, name: product.name, qty: line.qty, unitPrice: product.price };
  });

  return {
    id: `PED-${String(counter).padStart(4, "0")}`,
    status: "creado",
    customer: { ...payload.customer },
    payment: { method: payload.payment?.method },
    lines,
    subtotal,
    shipping,
    total,
  };
}
