import { useRef, useState } from "react";

import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

export const STEPS = ["datos", "pago", "resumen"];
export const EMPTY_FORM = { name: "", email: "", phone: "", address: "", method: "card" };

// Campos que se revisan en cada paso. El paso valida solo lo suyo: pedirle al primer paso
// que valide el medio de pago sería marcar en rojo algo que la persona todavía no eligió.
const FIELDS_BY_STEP = {
  datos: ["name", "email", "phone", "address"],
  pago: ["payment"],
};

// El hook del checkout por pasos. createOrder se INYECTA en lugar de importarse: así la
// prueba decide cuándo y cómo responde el servidor, sin red ni temporizadores reales.
export function useCheckout({ lines, catalog, createOrder }) {
  const [step, setStep] = useState("datos");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);

  // El cerrojo del doble envío. No puede ser `submitting`: cambiar un estado de React no
  // se ve hasta el siguiente dibujado, así que dos clics en el mismo instante leerían
  // los dos `submitting === false` y enviarían dos pedidos. Un ref se actualiza al
  // momento, en la misma vuelta del bucle de eventos.
  const sending = useRef(false);

  // El formulario vive en UN solo sitio y los pasos solo cambian `step`. Por eso lo
  // escrito sobrevive a ir y venir: nunca se vacía al navegar.
  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  // El pedido tal como lo vería el servidor, armado con lo que hay ahora mismo.
  const buildOrder = () => ({
    customer: {
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
    },
    lines: lines.map((line) => ({ productId: line.productId, qty: line.qty, price: line.price })),
    payment: { method: form.method },
  });

  const next = () => {
    const fields = FIELDS_BY_STEP[step];
    if (!fields) return false; // desde "resumen" no se avanza

    // Se valida el pedido entero y se mira solo lo que le toca a este paso.
    const found = validateOrder(buildOrder(), catalog).filter((e) => fields.includes(e.field));

    if (found.length > 0) {
      setErrors(Object.fromEntries(found.map((e) => [e.field, e.code])));
      return false;
    }

    setErrors({});
    setStep(STEPS[STEPS.indexOf(step) + 1]);
    return true;
  };

  const back = () => {
    const index = STEPS.indexOf(step);
    if (index <= 0) return; // desde "datos" no se baja
    setErrors({});
    setStep(STEPS[index - 1]);
  };

  const submit = async () => {
    if (step !== "resumen") return null;
    if (sending.current) return null; // ya hay un envío en vuelo

    sending.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const payload = buildOrder();
      // El total que se manda es provisional: lo definitivo lo decide el servidor.
      const created = await createOrder({ ...payload, total: orderTotal(payload.lines, catalog).total });
      setOrder(created);
      setStep("confirmado");
      return created;
    } catch (err) {
      // Se queda en "resumen" para que la persona pueda reintentar.
      setError(err);
      return null;
    } finally {
      sending.current = false;
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep("datos");
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitting(false);
    setOrder(null);
    setError(null);
    sending.current = false;
  };

  return { step, form, errors, submitting, order, error, setField, next, back, submit, reset };
}
