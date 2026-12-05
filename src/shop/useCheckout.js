import { useCallback, useRef, useState } from "react";
import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

export const STEPS = ["datos", "pago", "resumen"];
export const EMPTY_FORM = { name: "", email: "", phone: "", address: "", method: "card" };

const CUSTOMER_FIELDS = ["name", "email", "phone", "address"];
const STEP_FIELDS = { datos: CUSTOMER_FIELDS, pago: ["payment"] };

export function useCheckout({ lines, catalog, createOrder }) {
  const [step, setStep] = useState("datos");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const inFlight = useRef(false);

  const setField = useCallback((name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  }, []);

  const next = useCallback(() => {
    if (step !== "datos" && step !== "pago") return false;

    const validation = validateOrder(
      { customer: form, lines, payment: { method: form.method } },
      catalog
    );
    const fields = STEP_FIELDS[step];
    const stepErrors = validation.filter((item) => fields.includes(item.field));

    if (stepErrors.length > 0) {
      setErrors(Object.fromEntries(stepErrors.map((item) => [item.field, item.code])));
      return false;
    }

    setErrors({});
    setStep(step === "datos" ? "pago" : "resumen");
    return true;
  }, [step, form, lines, catalog]);

  const back = useCallback(() => {
    setErrors({});
    setStep((current) => {
      if (current === "pago") return "datos";
      if (current === "resumen") return "pago";
      return current;
    });
  }, []);

  const submit = useCallback(async () => {
    if (step !== "resumen" || inFlight.current) return null;

    inFlight.current = true;
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
        },
        lines: lines.map(({ productId, qty, price }) => ({ productId, qty, price })),
        payment: { method: form.method },
        total: orderTotal(lines, catalog).total,
      };

      const created = await createOrder(payload);
      setOrder(created);
      setStep("confirmado");
      return created;
    } catch (failure) {
      setError(failure);
      return null;
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }, [step, form, lines, catalog, createOrder]);

  const reset = useCallback(() => {
    inFlight.current = false;
    setStep("datos");
    setForm({ ...EMPTY_FORM });
    setErrors({});
    setSubmitting(false);
    setOrder(null);
    setError(null);
  }, []);

  return { step, form, errors, submitting, order, error, setField, next, back, submit, reset };
}
