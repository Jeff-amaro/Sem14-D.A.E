import { orderTotal } from "./orderTotal.js";
import { validateOrder } from "./validateOrder.js";

let counter = 0;

export async function createOrder(payload, catalog) {
  const errors = validateOrder(payload, catalog);
  if (errors.length > 0) {
    throw Object.assign(new Error("Pedido inválido"), { errors });
  }

  const totals = orderTotal(payload.lines, catalog);
  const lines = payload.lines.map((line) => {
    const product = catalog.find((p) => p.id === line.productId);
    return { productId: product.id, name: product.name, qty: line.qty, unitPrice: product.price };
  });

  counter += 1;
  return {
    id: `PED-${String(counter).padStart(4, "0")}`,
    status: "creado",
    customer: payload.customer,
    payment: { method: payload.payment?.method },
    lines,
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    total: totals.total,
  };
}
