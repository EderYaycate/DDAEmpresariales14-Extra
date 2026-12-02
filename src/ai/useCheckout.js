import { useRef, useState } from "react";
import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

export const STEPS = ["datos", "pago", "resumen"];
const FIELDS_BY_STEP = { datos: ["name", "email", "phone", "address"], pago: ["payment"], resumen: [] };
const EMPTY_FORM = { name: "", email: "", phone: "", address: "", method: "card" };

export function useCheckout({ lines, catalog, createOrder }) {
  const [step, setStep] = useState("datos");
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const sending = useRef(false);

  // Arreglo 5: aquí había un useEffect con el comentario «cada paso arranca limpio» que
  // vaciaba el formulario cada vez que cambiaba `step`. Es justo lo contrario de lo que se
  // necesita: el formulario vive en un solo estado y cambiar de paso no debe tocarlo, para
  // que lo escrito siga ahí al volver con Atrás. Los errores se limpian en next() y back().

  const toOrder = () => ({
    customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
    lines: lines.map((l) => ({ productId: l.productId, qty: l.qty, price: l.price })),
    payment: { method: form.method },
  });

  const setField = (name, value) => setForm((current) => ({ ...current, [name]: value }));

  const next = () => {
    if (step === "resumen" || step === "confirmado") return false;
    const found = validateOrder(toOrder(), catalog).filter((e) => FIELDS_BY_STEP[step].includes(e.field));
    if (found.length > 0) {
      setErrors(Object.fromEntries(found.map((e) => [e.field, e.code])));
      return false;
    }
    setErrors({});
    setStep(STEPS[STEPS.indexOf(step) + 1]);
    return true;
  };

  const back = () => {
    const i = STEPS.indexOf(step);
    if (i <= 0) return;
    setError(null);
    setStep(STEPS[i - 1]);
  };

  const submit = async () => {
    // Arreglo 6: el original se guardaba con `submitting`, que es estado de React y no
    // cambia hasta el siguiente dibujado. Dos clics en el mismo instante leían los dos
    // submitting === false y enviaban dos pedidos. El ref se actualiza al momento.
    if (step !== "resumen" || sending.current) return null;
    sending.current = true;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createOrder({ ...toOrder(), total: orderTotal(lines, catalog).total });
      setOrder(created);
      setStep("confirmado");
      return created;
    } catch (err) {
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
    setOrder(null);
    setError(null);
    sending.current = false;
  };

  return { step, form, errors, submitting, order, error, setField, next, back, submit, reset };
}
