export const PAYMENT_METHODS = ["card", "yape"];

// TODO (parte 2): validar un pedido COMPLETO y devolver TODOS los errores, cada uno como { field, code }.
// Es la validación del SERVIDOR: el formulario puede repetirla para ayudar, pero esta es la que cuenta.
//
//   order = { customer: { name, email, phone, address }, lines: [{ productId, qty, price }], payment: { method } }
//
//   field "name"        code "nombre"     el nombre, recortado, tiene al menos 3 letras
//   field "email"       code "email"      forma usuario@dominio.ext, sin espacios
//   field "phone"       code "telefono"   9 dígitos y empieza con 9
//   field "address"     code "direccion"  al menos 5 caracteres
//   field "lines"       code "vacio"      el pedido tiene al menos una línea
//   field "lines[i]"    code "producto"   el producto existe en el catálogo
//                       code "cantidad"   qty es un ENTERO mayor o igual que 1
//                       code "stock"      qty no pasa de las existencias del producto
//   field "payment"     code "pago"       el medio es uno de PAYMENT_METHODS
//
// Un pedido sin errores devuelve []. Un dato que no es texto (null, número) cuenta como inválido, no revienta.
// Pista: las pruebas están en src/test/validateOrder.test.js.
const asText = (value) => (typeof value === "string" ? value.trim() : "");

export function validateOrder(order, catalog) {
  const errors = [];
  const customer = order?.customer ?? {};
  const lines = Array.isArray(order?.lines) ? order.lines : [];

  if (asText(customer.name).length < 3) {
    errors.push({ field: "name", code: "nombre" });
  }

  const email = asText(customer.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: "email", code: "email" });
  }

  const phone = asText(customer.phone);
  if (!/^9\d{8}$/.test(phone)) {
    errors.push({ field: "phone", code: "telefono" });
  }

  if (asText(customer.address).length < 5) {
    errors.push({ field: "address", code: "direccion" });
  }

  if (lines.length === 0) {
    errors.push({ field: "lines", code: "vacio" });
  } else {
    lines.forEach((line, index) => {
      const product = catalog.find((item) => item.id === line?.productId);
      const field = `lines[${index}]`;

      if (!product) {
        errors.push({ field, code: "producto" });
        return;
      }

      const qty = line?.qty;
      if (!Number.isInteger(qty) || qty < 1) {
        errors.push({ field, code: "cantidad" });
        return;
      }

      if (qty > product.stock) {
        errors.push({ field, code: "stock" });
      }
    });
  }

  if (!PAYMENT_METHODS.includes(order?.payment?.method)) {
    errors.push({ field: "payment", code: "pago" });
  }

  return errors;
}
