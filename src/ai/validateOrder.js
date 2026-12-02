const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^9\d{8}$/;

export const PAYMENT_METHODS = ["card", "yape"];

export function validateOrder(order, catalog) {
  const errors = [];
  const customer = order?.customer ?? {};

  if (typeof customer.name !== "string" || customer.name.trim().length < 3) {
    errors.push({ field: "name", code: "nombre" });
  }
  if (typeof customer.email !== "string" || !EMAIL.test(customer.email.trim())) {
    errors.push({ field: "email", code: "email" });
  }
  if (typeof customer.phone !== "string" || !PHONE.test(customer.phone.trim())) {
    errors.push({ field: "phone", code: "telefono" });
  }
  if (typeof customer.address !== "string" || customer.address.trim().length < 5) {
    errors.push({ field: "address", code: "direccion" });
  }

  // Arreglo 3: faltaba por completo la validación de las LÍNEAS. El original pasaba del
  // cliente al medio de pago, así que un pedido vacío, con un producto inventado o con una
  // cantidad imposible se daba por bueno. Va antes del pago para respetar el orden del formulario.
  const lines = Array.isArray(order?.lines) ? order.lines : [];
  if (lines.length === 0) {
    errors.push({ field: "lines", code: "vacio" });
  } else {
    lines.forEach((line, index) => {
      const field = `lines[${index}]`;
      const product = catalog.find((p) => p.id === line?.productId);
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

  if (!PAYMENT_METHODS.includes(order?.payment?.method)) {
    errors.push({ field: "payment", code: "pago" });
  }
  return errors;
}
