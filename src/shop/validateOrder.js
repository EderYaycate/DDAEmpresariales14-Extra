export const PAYMENT_METHODS = ["card", "yape"];

// Valida un pedido COMPLETO y devuelve TODOS los errores, cada uno como { field, code }.
// Es la validación del SERVIDOR: el formulario puede repetirla para ayudar, pero esta es la que cuenta.
//
// Devolver todos los errores juntos, y no el primero, es lo que permite que el formulario
// marque de una vez cada campo en lugar de ir descubriéndolos de uno en uno.

// Un dato que no es texto (null, un número) cuenta como inválido en lugar de reventar: el
// pedido puede llegar por la API y no por el formulario, así que no se da por hecho su forma.
const text = (value) => (typeof value === "string" ? value.trim() : "");

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^9\d{8}$/;

export function validateOrder(order, catalog) {
  const errors = [];
  const customer = order?.customer ?? {};

  // --- datos del cliente, en el orden en que aparecen en el formulario
  if (text(customer.name).length < 3) errors.push({ field: "name", code: "nombre" });
  if (!EMAIL.test(text(customer.email))) errors.push({ field: "email", code: "email" });
  if (!PHONE.test(text(customer.phone))) errors.push({ field: "phone", code: "telefono" });
  if (text(customer.address).length < 5) errors.push({ field: "address", code: "direccion" });

  // --- líneas del pedido
  const lines = Array.isArray(order?.lines) ? order.lines : [];
  if (lines.length === 0) {
    errors.push({ field: "lines", code: "vacio" });
  } else {
    lines.forEach((line, index) => {
      const field = `lines[${index}]`;
      const product = catalog.find((p) => p.id === line?.productId);

      // Sin producto no se puede juzgar la cantidad contra un stock que no existe.
      if (!product) {
        errors.push({ field, code: "producto" });
        return;
      }
      if (!Number.isInteger(line?.qty) || line.qty < 1) {
        errors.push({ field, code: "cantidad" });
        return;
      }
      if (line.qty > product.stock) {
        errors.push({ field, code: "stock" });
      }
    });
  }

  // --- medio de pago
  if (!PAYMENT_METHODS.includes(order?.payment?.method)) {
    errors.push({ field: "payment", code: "pago" });
  }

  return errors;
}
