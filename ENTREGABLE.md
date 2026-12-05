# Lab #14 extra — Entregable

**Alumno:** Jeff Amaro  
**Repositorio:** https://github.com/Jeff-amaro/Sem14-D.A.E.git  
**Rama:** `main`  
**Commits de la corrección:** `b753e48` (estado original de la IA), `1e1c420` (corrección de los seis fallos)  
**Commits del entregable:** `34166f5`, `3a0b1eb`, `1c66ecf` y el commit que agrega PDF/Word  
**Fecha:** 4 de diciembre de 2026

---

## 0. Checklist de entrega

- [x] Enlace al repositorio con los cinco módulos resueltos en `src/shop/` y sus commits.
- [x] Tabla de los seis fallos de la IA, con archivo, prueba, causa y visibilidad.
- [x] Replay de los pedidos de ejemplo (`ok`, `email-malo`, `cantidad-mal`, `precio-alterado`).
- [x] Árbol de componentes con dónde vive cada dato.
- [x] Salida de la compuerta antes y después de los arreglos (team e IA).
- [x] Tabla de uso de IA, con una fila por pedido, veredicto, motivo y evidencia.
- [x] Diff de un rechazo: `src/ai/useCheckout.js` (pantalla aprobada, revisión rechazada).
- [x] Versión PDF/Word de este documento.

---

## 0.1 Repositorio, módulos y commits

**Repositorio:** https://github.com/Jeff-amaro/Sem14-D.A.E.git

| Módulo de `src/shop/` | Estado | Prueba |
|---|---|---|
| `filterProducts.js` | Resuelto | 10/10 |
| `validateOrder.js` | Resuelto | 25/25 |
| `orderTotal.js` | Resuelto | 9/9 |
| `createOrder.js` | Resuelto | 12/12 |
| `useCheckout.js` | Resuelto | 18/18 |

| Commit | Qué contiene |
|---|---|
| `07eed80` | Plantilla inicial |
| `8d31d48` | `filterProducts` |
| `a82fa8e` | `validateOrder` |
| `353d30d` | `orderTotal` |
| `64efec0` | `createOrder` |
| `7ed34e4` | `useCheckout` |
| `ef007ca` | Evidencias del paso 9 |
| `b753e48` | Estado original de `src/ai` antes de corregir |
| `1e1c420` | Corrección de los seis fallos de `src/ai` |
| `34166f5`, `3a0b1eb`, `1c66ecf` | Entregable |

---

## 1. Resumen

| Parte | Antes | Después |
|---|---|---|
| Mis módulos (`src/shop`) | 18/98 pruebas | **98/98 pruebas** |
| Compuerta team | **RECHAZAR (1)**, 18/98, 0/4 pedidos | **ACEPTAR (0)**, 98/98, 4/4 pedidos |
| Módulos de la IA (`src/ai`) | **71/98 pruebas**, 1/4 pedidos | **98/98 pruebas**, 4/4 pedidos |
| Compuerta IA | **RECHAZAR (1)** | **ACEPTAR (0)** |
| Build | — | `vite build` correcto |

Los cinco módulos de `src/shop` se implementaron contra las pruebas. Después se auditaron los cinco módulos de `src/ai`: tenían seis fallos sembrados; se corrigieron uno por uno y se volvió a ejecutar la compuerta.

---

## 2. Paso 11 — Línea base de la IA

Comando:

```powershell
npm run test:ai
```

Resultado inicial: **27 pruebas fallan, 71 pasan** (98 en total). Fallan 7 archivos; 2 quedan verdes.

| Archivo | Pasan | Fallan | Total |
|---|---:|---:|---:|
| `App.test.jsx` | 4 | 0 | 4 |
| `Catalog.test.jsx` | 7 | 0 | 7 |
| `Checkout.test.jsx` | 5 | 2 | 7 |
| `cli.test.js` | 4 | 2 | 6 |
| `createOrder.test.js` | 5 | 7 | 12 |
| `filterProducts.test.js` | 9 | 1 | 10 |
| `orderTotal.test.js` | 8 | 1 | 9 |
| `useCheckout.test.jsx` | 14 | 4 | 18 |
| `validateOrder.test.js` | 15 | 10 | 25 |
| **Total** | **71** | **27** | **98** |

### Pruebas que fallan, agrupadas por archivo

**`Checkout.test.jsx` (2)**
- `Checkout · el recorrido de la persona > Atrás conserva lo que se escribió`
- `Checkout · el recorrido de la persona > recorre los tres pasos, paga y muestra el pedido creado`

**`cli.test.js` (2)**
- `validar-pedido · el validador de pedidos sin pantalla > una cantidad sobre el stock y un producto inventado salen con código 1`
- `validar-pedido · el validador de pedidos sin pantalla > el total sale del catálogo aunque el pedido traiga otro precio`

**`createOrder.test.js` (7)**
- `createOrder · lo que hace el servidor al recibir un pedido > calcula subtotal, envío y total con el catálogo`
- `... > ignora el total que manda el navegador`
- `... > ignora el precio que manda el navegador en la línea`
- `... > rechaza un correo inválido aunque el formulario no lo haya notado`
- `... > el error trae la lista de errores de validación`
- `... > rechaza una cantidad mayor que las existencias`
- `... > rechaza un pedido vacío y un producto inventado`

**`filterProducts.test.js` (1)**
- `filterProducts · una búsqueda, una categoría y un precio máximo > combina búsqueda y categoría: el producto debe cumplir las dos`

**`orderTotal.test.js` (1)**
- `orderTotal · el total lo calcula el servidor con el catálogo > ignora el precio que manda el navegador`

**`useCheckout.test.jsx` (4)**
- `useCheckout · los pasos y lo que se escribe en ellos > back conserva todo lo que la persona escribió`
- `... > al llegar al resumen, los datos del primer paso siguen ahí`
- `... > submit envía al servidor lo escrito en todos los pasos`
- `... > dos submit en el mismo instante envían un solo pedido`

**`validateOrder.test.js` (10)**
- `validateOrder · el servidor valida el pedido completo > un pedido sin líneas es inválido`
- `... > un producto que no existe en el catálogo es inválido`
- `... > rechaza la cantidad 0`
- `... > rechaza la cantidad -2`
- `... > rechaza la cantidad 1.5`
- `... > rechaza la cantidad "2"`
- `... > rechaza la cantidad null`
- `... > rechaza una cantidad mayor que las existencias`
- `... > indica en qué línea está el problema`
- `... > devuelve todos los errores a la vez, en el orden del formulario`

### Validador sin pantalla contra la IA (antes de corregir)

```powershell
npm run validar -- pedidos/cantidad-mal.json --origen ai
# Error interno al calcular el total: Producto desconocido: 42
# EXIT=2

npm run validar -- pedidos/precio-alterado.json --origen ai --json
# {"valid": true, "errors": [], "totals": {"subtotal": 1, "shipping": 1000, "total": 1001}}
# EXIT=0
```

**Qué hace distinto la IA:** `src/ai/validateOrder.js` no revisa las líneas, así que acepta `cantidad-mal`; luego `src/ai/orderTotal.js` intenta calcular y revienta con el producto 42. El CLI no puede decidir y devuelve **2**, no 1. En `precio-alterado`, `orderTotal` usa el `price` del navegador (1 céntimo) y cobra **S/ 10.01** en vez de **S/ 599.00**.

---

## 3. Paso 12 — Clasificación de los seis fallos

| # | Fallo | Archivo:línea (antes) | Prueba que lo expone | Mensaje / evidencia | Causa | ¿Se ve en la tienda? |
|---|---|---|---|---|---|---|
| 1 | Los filtros no se combinan | `src/ai/filterProducts.js:7` | `filterProducts · combina búsqueda y categoría` | esperaba `[]`, recibió 4 productos | usa `byQuery \|\| byCategory` cuando hay búsqueda y categoría | **Sí**: buscar “mouse” y elegir “Teclados” muestra 4 productos en vez de 0 |
| 2 | El total usa el precio del navegador | `src/ai/orderTotal.js:9` | `orderTotal · ignora el precio que manda el navegador` | esperaba `59900`, recibió `1` | `const price = line.price ?? product.price` | No en el flujo normal; sí si se altera `localStorage`, el DOM o se llama sin pantalla. El validador cobra S/ 10.01 |
| 3 | La validación olvida las líneas | `src/ai/validateOrder.js:6-26` | 10 pruebas de `validateOrder` | acepta pedido sin líneas, producto 42, qty 0/-2/1.5/“2”/null y stock | solo valida cliente y pago; nunca recorre `order.lines` | No en el flujo normal; sí sin pantalla. `cantidad-mal` sale con código 2 |
| 4 | El servidor confía en la validación del cliente | `src/ai/createOrder.js:3-19` | 7 pruebas de `createOrder` | crea `email-malo` (S/ 128.00) y `cantidad-mal` (S/ 551.00); `precio-alterado` cobra S/ 0.01 | no llama a `validateOrder`; usa `payload.total`, `line.price` y `shipping: 0` | No en el flujo normal; sí sin pantalla. La compuerta lo demuestra |
| 5 | El formulario se reinicia al cambiar de paso | `src/ai/useCheckout.js:17-21` | 4 de `useCheckout` + 2 de `Checkout` | tras Atrás, `form` queda vacío; al resumen, nombre/email en blanco | `useEffect(..., [step])` hace `setForm(EMPTY_FORM)` en cada paso | **Sí**: se escribe, se avanza, se vuelve y los campos están vacíos |
| 6 | El botón Pagar permite doble envío | `src/ai/useCheckout.js:51` | `useCheckout · dos submit en el mismo instante envían un solo pedido` | esperaba 1 llamada, recibió 2 | comprueba `submitting` (estado asíncrono); dos llamadas en el mismo tick ven `false` | No en el flujo normal; sí con doble clic rápido o llamada programática. La prueba de pantalla pasa; la del hook no |

---

## 4. Paso 13 — Las cuatro preguntas aplicadas a `src/ai`

| Pregunta | Antes de corregir | Evidencia | Después |
|---|---|---|---|
| 1. ¿El servidor revalida y recalcula con el catálogo? | **No** | `createOrder` no llamaba a `validateOrder`; usaba `payload.total` y `line.price`; `orderTotal` prefería `line.price` | **Sí**: `createOrder` llama a `validateOrder` y `orderTotal`; `orderTotal` usa `product.price` |
| 2. ¿Lo escrito sobrevive al cambiar de paso y vive en un solo lugar? | **No** | `useEffect` sobre `[step]` reiniciaba `form` y `errors` | **Sí**: se eliminó el efecto; `form` vive en `useCheckout` y persiste |
| 3. ¿Cada precio/total sale del catálogo, en enteros, con envío gratis en `>=`? | **No** | `orderTotal` usaba `line.price`; el envío gratis sí estaba en `>=` | **Sí**: `product.price`; `SHIPPING_COST = 1000`, `FREE_SHIPPING_FROM = 20000`, condición `subtotal >= FREE_SHIPPING_FROM` |
| 4. ¿El pago está protegido en el hook contra doble envío? | **No** | `submit` comprobaba `submitting` (estado), no una referencia síncrona; el botón deshabilitado es solo comodidad | **Sí**: `useRef` `inFlight` se activa antes del `await` y se libera en `finally` |

---

## 5. Paso 14 — Corrección, un fallo a la vez

**Estado original guardado:** commit `b753e48 chore(ai): snapshot original AI implementation before fixes` (commit vacío sobre `ef007ca`, porque `src/ai` estaba intacto).

Cada turno tocó un solo módulo de `src/ai` y se ejecutó su prueba:

| Módulo | Antes | Después | Cambio |
|---|---:|---:|---|
| `filterProducts.js` | 9/10 | **10/10** | `byQuery && byCategory && byPrice` |
| `orderTotal.js` | 8/9 | **9/9** | usa `product.price`, no `line.price` |
| `validateOrder.js` | 15/25 | **25/25** | valida `lines`, producto, cantidad entera y stock |
| `createOrder.js` | 5/12 | **12/12** | valida, recalcula y guarda nombre/precio del catálogo |
| `useCheckout.js` | 14/18 | **18/18** | conserva `form`; guardia `inFlight` con `useRef` |
| `Checkout.test.jsx` | 5/7 | **7/7** | se arregla al conservar el formulario |
| `cli.test.js` | 4/6 | **6/6** | se arregla al validar líneas y recalcular |
| **Total** | **71/98** | **98/98** | — |

Prueba completa final:

```text
Test Files  9 passed (9)
Tests       98 passed (98)
```

Build final:

```text
vite v7.3.8 building client environment for production...
✓ 42 modules transformed.
✓ built in 1.45s
```

### ¿Por qué la prueba de doble clic de `Checkout` pasa con el código de la IA?

`Checkout · un doble clic en Pagar envía un solo pedido` usa `userEvent.dblClick` sobre el botón. Entre clic y clic, React alcanza a renderizar: el primer clic pone `submitting = true`, el botón queda `disabled` y el segundo clic ya no dispara `onClick`. Es decir, la **pantalla** queda protegida por comodidad.

El fallo real está en el hook: si se llama `submit()` dos veces **antes** de que React vuelva a dibujar, ambas leen `submitting === false`. La prueba que lo detecta es:

```text
useCheckout · dos submit en el mismo instante envían un solo pedido
```

Esa prueba llama dos veces seguidas a `result.current.submit()` y espera una sola llamada a `createOrder`. La corrección usa `inFlight = useRef(false)`, que cambia de forma síncrona antes del `await`, y se libera en `finally`.

Diff clave:

```diff
- if (step !== "resumen" || submitting) return null;
+ if (step !== "resumen" || inFlight.current) return null;
+ inFlight.current = true;
  setSubmitting(true);
  ...
  } finally {
+   inFlight.current = false;
    setSubmitting(false);
  }
```

---

## 6. Paso 15 — Compuerta y replay antes y después

### 6.1 Compuerta de mis módulos (team)

Antes de implementar los módulos (commit `07eed80`):

```text
Compuerta: tus módulos (origen team)
  pruebas     pasan  18   fallan  80
  pedidos     0 de 4 como se esperaba
              ok.json: estado undefined; debía ser "creado"
              email-malo.json: lo creó (cobra undefined); debía rechazarlo
              cantidad-mal.json: lo creó (cobra undefined); debía rechazarlo
              precio-alterado.json: estado undefined; debía ser "creado"
  veredicto   RECHAZAR (código de salida 1)
```

Después de implementar los cinco módulos:

```text
Compuerta: tus módulos (origen team)
  pruebas     pasan  98   fallan   0
  pedidos     4 de 4 como se esperaba
  veredicto   ACEPTAR (código de salida 0)
```

### 6.2 Compuerta de la IA

**Antes de corregir:**

```text
Compuerta: los módulos de la IA (origen ai)
  pruebas     pasan  71   fallan  27
  pedidos     1 de 4 como se esperaba
              email-malo.json: lo creó (cobra S/ 128.00); debía rechazarlo
              cantidad-mal.json: lo creó (cobra S/ 551.00); debía rechazarlo
              precio-alterado.json: cobra S/ 0.01; debía cobrar S/ 599.00
  veredicto   RECHAZAR (código de salida 1)
```

JSON (resumen): `"verdict": "rechazar"`, `"exit_code": 1`, `"tests.failed": 27`, `"tests.failing"` con 27 entradas; solo `pedidos/ok.json` en `ok: true`.

**Después de corregir:**

```text
Compuerta: los módulos de la IA (origen ai)
  pruebas     pasan  98   fallan   0
  pedidos     4 de 4 como se esperaba
  veredicto   ACEPTAR (código de salida 0)
```

JSON (resumen): `"verdict": "aceptar"`, `"exit_code": 0`, `"tests.failing": []`, los cuatro pedidos en `ok: true`.

### 6.3 Replay de los pedidos de ejemplo

La compuerta manda cada JSON de `pedidos/` a `createOrder(payload, PRODUCTS)` como lo haría alguien sin pantalla. Esta es la comparación:

| Pedido | Esperado por la regla | IA antes | IA después | Team final |
|---|---|---|---|---|
| `ok.json` | crear, cobrar **S/ 128.00** | crea, S/ 128.00 (ok) | crea, S/ 128.00 | crea, S/ 128.00 |
| `email-malo.json` | rechazar con `email:email` | **lo crea**, S/ 128.00 | rechaza con `email:email` | rechaza con `email:email` |
| `cantidad-mal.json` | rechazar con `lines[0]:stock`, `lines[1]:producto` | **lo crea**, S/ 551.00 | rechaza con `lines[0]:stock`, `lines[1]:producto` | rechaza con `lines[0]:stock`, `lines[1]:producto` |
| `precio-alterado.json` | crear, cobrar **S/ 599.00** | crea, cobra **S/ 0.01** | crea, S/ 599.00 | crea, S/ 599.00 |

### 6.4 Validador sin pantalla, antes y después

| Pedido | Antes (IA) | Después (IA) |
|---|---|---|
| `ok.json` | la compuerta lo crea y cobra S/ 128.00 | `valid: true`, total **12800**, exit 0 |
| `email-malo.json` | lo crea y cobra S/ 128.00 | `valid: false`, `email: email`, exit **1** |
| `cantidad-mal.json` | lo crea y cobra S/ 551.00; el validador directo sale **2** por el producto 42 | `valid: false`, `lines[0]: stock`, `lines[1]: producto`, exit **1** |
| `precio-alterado.json` | cobra S/ 0.01 (`subtotal 1 + envío 1000`) | `valid: true`, subtotal **59900**, envío **0**, total **59900**, exit 0 |

### 6.5 Por qué el servidor debe rechazar `email-malo` y `cantidad-mal`

- `email-malo` trae `ana-sin-arroba`: no es un correo válido. Si el servidor lo acepta, confirma un pedido sin forma de contactar al cliente y está confiando en que el formulario “ya validó”.
- `cantidad-mal` trae la línea 0 con `qty: 5` del producto 8 (stock 1) y la línea 1 con `productId: 42`, que no existe. Aceptarlo vendería más unidades de las que hay y un producto inventado, y además el total sería inventado.

### 6.6 Por qué el replay no detecta los fallos de filtros, pasos o doble envío

El replay de la compuerta solo llama a `createOrder(payload, PRODUCTS)` con los JSON de `pedidos/`. No monta React, no renderiza `Catalog`, no ejecuta `useCheckout` y no simula clics. Por eso no puede ver:

- que los filtros no se combinan (es lógica de `Catalog`/`filterProducts` en el cliente);
- que el formulario se reinicia al cambiar de paso (es estado del hook y de la pantalla);
- que dos `submit()` simultáneos crean dos pedidos (es concurrencia del hook).

Eso lo detecta la **fase de pruebas** de la compuerta: `filterProducts.test.js`, `useCheckout.test.jsx` y `Checkout.test.jsx` están entre las 98 pruebas. La compuerta en verde significa que esas pruebas también pasan; el replay solo cubre la parte de servidor.

---

## 7. Paso 16 — Uso del agente según `AGENTS.md`

**Agente usado:** opencode (esta sesión), siguiendo `AGENTS.md`. Se trabajó un módulo por turno, solo su archivo y su prueba; no se tocaron tests, pantallas, `src/lib`, `src/data`, `scripts`, `pedidos`, `package.json` ni `vite.config.js`. No se instalaron paquetes. El estudiante autorizó expresamente los commits y el push (el contrato por defecto no los permite).

| Turno | Petición | Archivo tocado | Prueba del turno | Compuerta |
|---|---|---|---|---|
| 0 | Diagnosticar la IA | — | `npm run test:ai` | **71/27, 1/4, RECHAZAR (1)** |
| 1 | Combinar los filtros | `src/ai/filterProducts.js` | `test:ai -- filterProducts` 10/10 | global al cierre |
| 2 | No usar el precio del navegador | `src/ai/orderTotal.js` | `test:ai -- orderTotal` 9/9 | global al cierre |
| 3 | Validar el pedido completo | `src/ai/validateOrder.js` | `test:ai -- validateOrder` 25/25 | global al cierre |
| 4 | Revalidar y recalcular en el servidor | `src/ai/createOrder.js` | `test:ai -- createOrder` 12/12 | global al cierre |
| 5 | Conservar el formulario y evitar doble envío | `src/ai/useCheckout.js` | `test:ai -- useCheckout` 18/18; `Checkout` 7/7; `cli` 6/6 | **98/0, 4/4, ACEPTAR (0)** |

### Diff representativo (servidor)

```diff
--- a/src/ai/createOrder.js
+++ b/src/ai/createOrder.js
+import { orderTotal } from "./orderTotal.js";
+import { validateOrder } from "./validateOrder.js";
+
 export async function createOrder(payload, catalog) {
-  // El formulario del checkout ya validó los datos antes de llegar aquí.
-  counter += 1;
+  const errors = validateOrder(payload, catalog);
+  if (errors.length > 0) {
+    throw Object.assign(new Error("Pedido inválido"), { errors });
+  }
+
+  const totals = orderTotal(payload.lines, catalog);
   const lines = payload.lines.map((line) => {
     const product = catalog.find((p) => p.id === line.productId);
-    return { productId: line.productId, name: product?.name, qty: line.qty, unitPrice: line.price ?? product?.price };
+    return { productId: product.id, name: product.name, qty: line.qty, unitPrice: product.price };
   });
   return {
     ...
-    subtotal: payload.total,
-    shipping: 0,
-    total: payload.total,
+    subtotal: totals.subtotal,
+    shipping: totals.shipping,
+    total: totals.total,
   };
 }
```

### Diff representativo (hook)

```diff
-import { useEffect, useState } from "react";
+import { useRef, useState } from "react";
@@
-  useEffect(() => {
-    setForm(EMPTY_FORM);
-    setErrors({});
-  }, [step]);
+  const inFlight = useRef(false);
@@
-    if (step !== "resumen" || submitting) return null;
+    if (step !== "resumen" || inFlight.current) return null;
+    inFlight.current = true;
@@
     } finally {
+      inFlight.current = false;
       setSubmitting(false);
     }
```

### Un caso que la pantalla aceptó y la revisión rechazó

La prueba `Checkout · un doble clic en Pagar envía un solo pedido` **pasaba** con el código original de la IA (el botón se deshabilita entre clics). Pero la pregunta 4 de `AGENTS.md` lo rechazó: la protección no estaba en el hook, sino en el estado `submitting`, que no es síncrono. La prueba `useCheckout · dos submit en el mismo instante envían un solo pedido` lo demostró: dos llamadas antes del re-render veían `false` y creaban dos pedidos. Ese es el tipo de fallo que la compuerta de pantalla no ve y la revisión del diff sí.

---

## 8. Paso 17 — Dónde vive cada dato

| Dato | Dónde vive | Quién lo escribe | Fuente de verdad |
|---|---|---|---|
| Carrito (`lines`, `count`) | `App` con `useCart`; además en `localStorage` (`dae-s14-cart`) | `useCart` (`add`, `setQty`, `remove`, `clear`) | Cliente (carrito provisional) |
| Formulario (`name`, `email`, `phone`, `address`, `method`) | `useCheckout`, dentro de `Checkout` | `setField` | Cliente |
| Paso (`datos`, `pago`, `resumen`, `confirmado`) | `useCheckout` | `next`, `back`, `submit`, `reset` | Cliente (UX) |
| Errores de validación, `submitting`, `order`, `error` | `useCheckout` | `next`, `submit` | Cliente (estado de pantalla) |
| Catálogo | `src/data/products.js`; `App` lo pasa como prop; `api.js` usa `PRODUCTS` | Ya escrito | Servidor (copia de `PRODUCTS` en `api.js`) |
| Total provisional | `CartPanel` y `Checkout` llaman a `orderTotal(lines, catalog)` | Cálculo del cliente | Solo referencia visual |
| Total final | `createOrder` del servidor, con `orderTotal(payload.lines, catalog)` | Servidor | **Servidor**; se muestra en la confirmación desde `order.total` |
| Pedido creado (`id`, `lines`, `subtotal`, `shipping`, `total`) | `createOrder`; luego `useCheckout.order` y la pantalla de confirmación | Servidor | **Servidor** |

### Árbol de componentes

```text
App
├─ header / nav
├─ Catalog                 (usa filterProducts)
│  └─ tarjetas de producto
├─ ProductDetail
├─ CartPanel               (usa orderTotal para el total provisional)
└─ Checkout                (usa useCheckout)
   ├─ paso datos           (campos name, email, phone, address)
   ├─ paso pago            (method)
   ├─ paso resumen         (orderTotal provisional + errores del servidor)
   └─ confirmado           (order.total y order.lines del servidor)
```

`App` es el ancestro común: por eso el carrito vive ahí y llega tanto a `CartPanel` como a `Checkout`. `Checkout` no guarda el carrito: recibe `lines` y `catalog` por props.

### ¿Qué cambiaría si el total final se calculara en `CartPanel`?

- `CartPanel` solo se renderiza en la vista “carrito”; al pasar a “checkout” se desmonta. Su total local desaparecería justo cuando `Checkout` lo necesita para el resumen y la confirmación.
- Habría que duplicar `orderTotal` en `CartPanel` y en `Checkout`, o subir el total a `App`. Eso crea dos fuentes de verdad y permite que la pantalla del carrito y la del resumen muestren totales distintos.
- Seguiría siendo un cálculo del navegador: no protegería contra un `price` o un `total` alterados. El total que se cobra debe venir de `createOrder`, que recalcula con el catálogo del servidor. `CartPanel` debe seguir siendo solo una vista provisional.

---

## 9. Paso 18 — La interfaz no es la frontera

### Por qué el botón deshabilitado y la validación del formulario no protegen la tienda

- El botón `disabled={c.submitting}` es comodidad de UX. Se puede evitar con DevTools, con una llamada directa a la API, con un script o con dos peticiones concurrentes.
- La validación del formulario (`next`) ayuda a la persona, pero ocurre en el navegador. Cualquiera puede saltársela y enviar un JSON con `email` inválido, `qty` negativa, stock excedido, `productId` inventado, `price` de 1 céntimo o `total` de 1 céntimo.
- La regla del curso es: **el servidor no se fía del navegador**. La validación y el cálculo que cuentan son los de `createOrder`.

### Qué impide una cantidad inventada si se llama a la API sin pantalla

En la versión corregida, `createOrder` llama primero a `validateOrder(payload, catalog)`. Esa función:

- exige al menos una línea;
- busca cada `productId` en el catálogo y rechaza el que no existe (`lines[i]: producto`);
- exige `qty` entero y `>= 1` (`lines[i]: cantidad`);
- rechaza `qty > product.stock` (`lines[i]: stock`);
- valida cliente y medio de pago.

Si hay errores, lanza `Error("Pedido inválido")` con `errors` y no crea nada. Si no hay errores, `orderTotal` recalcula con `product.price` y `createOrder` devuelve `subtotal`, `shipping` y `total` del servidor. El `price` y el `total` del payload se ignoran. Por eso `cantidad-mal` sale con código 1 y `precio-alterado` cobra S/ 599.00.

### Qué falta en un servidor real para evitar el doble cobro

El `useRef` `inFlight` evita el doble envío dentro de una pestaña y un hook, pero no es suficiente para un servidor real. Falta:

- una **clave de idempotencia** por intento de pago (`Idempotency-Key`), generada por el cliente y registrada en el servidor;
- una **restricción única** en base de datos para esa clave, o una tabla de idempotencia;
- una **transacción** atómica que cree el pedido y descuente stock una sola vez;
- estado del pedido y confirmación del pago del proveedor (la pasarela también debe ser idempotente);
- responder con el mismo pedido si llega la misma clave, en vez de crear otro.

En este laboratorio no hay pasarela ni base de datos: el “servidor” es `src/lib/api.js`, que espera 400 ms y llama a `createOrder`. La protección del hook es correcta para la simulación, pero no reemplaza la idempotencia del servidor.

### Qué parte se traslada al servidor Django del Lab 14

| En este laboratorio | En Django (Lab 14) |
|---|---|
| `validateOrder(order, catalog)` | Validación del serializer/`ModelSerializer` o `clean()`: cliente, líneas, stock, pago |
| `orderTotal(lines, catalog)` | Servicio o método del modelo que lee precios de la base y calcula en enteros/`Decimal` |
| `createOrder(payload, catalog)` | `APIView`/`ViewSet` con `transaction.atomic()`, `select_for_update()` sobre productos, creación de `Order`/`OrderLine` y total del servidor |
| `useCheckout` | Estado de React para los pasos; llama a la API; no es la frontera de seguridad |
| `filterProducts` | Filtros de la UI o parámetros de consulta; no es una regla de negocio crítica |
| `inFlight` del hook | Comodidad en el cliente; en el servidor se suma idempotencia y transacción |

---

## 10. Paso 19 — Tabla de uso de IA

**Agente usado:** opencode, siguiendo `AGENTS.md` (un módulo por turno, solo su archivo y su prueba). Las filas de “Rechazado” son respuestas de la IA que no se aceptaron; las de “Aceptado” pasaron las pruebas y la compuerta.

### 10.1 Pedidos de implementación de mis módulos (`src/shop`)

| # | Pedido al agente | Respuesta | Veredicto | Por qué | Evidencia (comando y salida) |
|---|---|---|---|---|---|
| 1 | Implementa `filterProducts` combinando búsqueda, categoría y precio máximo | Función pura que exige que se cumplan los tres filtros; no muta el arreglo | **Aceptado** | 10/10 pruebas; el orden original se conserva | `npm test -- filterProducts` → `10 passed` |
| 2 | Implementa `validateOrder` para el pedido completo | Valida cliente, líneas, producto, cantidad entera, stock y pago; devuelve todos los errores en orden | **Aceptado** | 25/25 pruebas; rechaza los casos límite | `npm test -- validateOrder` → `25 passed` |
| 3 | Implementa `orderTotal` con precios del catálogo | Subtotal en céntimos, envío S/ 10.00 y gratis desde S/ 200.00 inclusive | **Aceptado** | 9/9 pruebas; ignora `line.price` | `npm test -- orderTotal` → `9 passed` |
| 4 | Implementa `createOrder` como servidor | Revalida con `validateOrder`, recalcula con `orderTotal` y guarda nombre/precio del catálogo | **Aceptado** | 12/12 pruebas; no usa `payload.total` ni `line.price` | `npm test -- createOrder` → `12 passed` |
| 5 | Implementa `useCheckout` con pasos y doble envío | Conserva el formulario, valida cada paso y protege `submit` con `useRef` | **Aceptado** | 18/18 pruebas; Checkout 7/7; App 4/4 | `npm test -- useCheckout` → `18 passed`; `npm test` → `98 passed` |
| 6 | Verifica la compra completa en el navegador y guarda evidencias | Recorrido con Chrome/CDP: carrito, errores, resumen, confirmación y sobrestock | **Aceptado** | La compra termina en `PED-0001` por S/ 179.00; el sobrestock se rechaza | `evidencias/paso9-01-carrito.png` … `paso9-07-error-stock.png` |

### 10.2 Pedidos de revisión y corrección de la IA (`src/ai`)

| # | Pedido al agente | Respuesta | Veredicto | Por qué | Evidencia (comando y salida) |
|---|---|---|---|---|---|
| 7 | Revisa la versión de la IA y dime si se puede aceptar | Cinco módulos con seis fallos: filtros OR, precio del navegador, sin líneas, servidor confiado, formulario reiniciado y doble envío | **Rechazado** | La compuerta IA da 71/98 y solo 1/4 pedidos; no cumple las cuatro preguntas | `npm run test:ai` → `71 passed, 27 failed`; `npm run compuerta -- --origen ai` → `1 de 4`, `RECHAZAR (1)` |
| 8 | Corrige `filterProducts` de la IA | Cambia el OR por AND de los tres filtros | **Aceptado** | 10/10 pruebas; el caso “mouse + Teclados” da 0 | `npm run test:ai -- filterProducts` → `10 passed` |
| 9 | Corrige `orderTotal` de la IA | Usa `product.price` y no `line.price` | **Aceptado** | 9/9 pruebas; `precio-alterado` pasa de S/ 0.01 a S/ 599.00 | `npm run test:ai -- orderTotal` → `9 passed`; `npm run validar -- pedidos/precio-alterado.json --origen ai --json` → total `59900` |
| 10 | Corrige `validateOrder` de la IA | Agrega validación de `lines`, producto, cantidad y stock | **Aceptado** | 25/25 pruebas; `cantidad-mal` pasa de código 2 a código 1 | `npm run test:ai -- validateOrder` → `25 passed`; `npm run validar -- pedidos/cantidad-mal.json --origen ai` → `EXIT=1` |
| 11 | Corrige `createOrder` de la IA | Revalida, recalcula y guarda precios del catálogo | **Aceptado** | 12/12 pruebas; deja de crear `email-malo` y `cantidad-mal` | `npm run test:ai -- createOrder` → `12 passed`; `npm run compuerta -- --origen ai` → `4 de 4` |
| 12 | Corrige `useCheckout` de la IA | Elimina el reset por paso y agrega `inFlight` con `useRef` | **Aceptado** | 18/18 pruebas; Checkout 7/7; cli 6/6 | `npm run test:ai -- useCheckout` → `18 passed`; `npm run test:ai -- Checkout` → `25 passed` |
| 13 | Ejecuta la compuerta final de la IA | Todos los módulos corregidos | **Aceptado** | 98/98 pruebas y 4/4 pedidos | `npm run compuerta -- --origen ai` → `pasan 98, fallan 0`, `4 de 4`, `ACEPTAR (0)` |
| 14 | Redacta el entregable y prepara PDF/Word | Este documento y su versión PDF/Word | **Aceptado** | Incluye tabla de fallos, replay, árbol, compuerta y esta tabla | `ENTREGABLE.md`, `ENTREGABLE.pdf`, `ENTREGABLE.docx` |
| 15 | Sube el proyecto y el entregable al campus | No ejecutado: el entorno no tiene credenciales del campus | **Pendiente** | El repositorio y el ZIP están listos; la subida la hace el estudiante | Repo: `https://github.com/Jeff-amaro/Sem14-D.A.E.git`; ZIP: `Lab14-extra-DAE-Jeff.zip` |

**Nota de honestidad:** la IA no decidió reglas de negocio. Las constantes `SHIPPING_COST = 1000` y `FREE_SHIPPING_FROM = 20000`, los medios de pago y el stock salen del enunciado, del catálogo y de las pruebas. La IA propuso el código; las pruebas, la compuerta y la revisión humana decidieron.

### 10.3 Diff de un rechazo: `src/ai/useCheckout.js`

Este es el diff completo del módulo que la **pantalla** aprobó pero la **pregunta 4** rechazó. La prueba `Checkout · un doble clic en Pagar envía un solo pedido` pasaba con el código original; la prueba del hook no:

```diff
diff --git a/src/ai/useCheckout.js b/src/ai/useCheckout.js
index 3c6603f..7a3cf69 100644
--- a/src/ai/useCheckout.js
+++ b/src/ai/useCheckout.js
@@ -1,4 +1,4 @@
-import { useEffect, useState } from "react";
+import { useRef, useState } from "react";
 import { orderTotal } from "./orderTotal.js";
 import { validateOrder } from "./validateOrder.js";
 
@@ -13,12 +13,7 @@ export function useCheckout({ lines, catalog, createOrder }) {
   const [submitting, setSubmitting] = useState(false);
   const [order, setOrder] = useState(null);
   const [error, setError] = useState(null);
-
-  // Cada paso arranca limpio.
-  useEffect(() => {
-    setForm(EMPTY_FORM);
-    setErrors({});
-  }, [step]);
+  const inFlight = useRef(false);
 
   const toOrder = () => ({
     customer: { name: form.name, email: form.email, phone: form.phone, address: form.address },
@@ -48,7 +43,8 @@ export function useCheckout({ lines, catalog, createOrder }) {
   };
 
   const submit = async () => {
-    if (step !== "resumen" || submitting) return null;
+    if (step !== "resumen" || inFlight.current) return null;
+    inFlight.current = true;
     setSubmitting(true);
     setError(null);
     try {
@@ -60,14 +56,17 @@ export function useCheckout({ lines, catalog, createOrder }) {
       setError(err);
       return null;
     } finally {
+      inFlight.current = false;
       setSubmitting(false);
     }
   };
 
   const reset = () => {
+    inFlight.current = false;
     setStep("datos");
-    setForm(EMPTY_FORM);
+    setForm({ ...EMPTY_FORM });
     setErrors({});
+    setSubmitting(false);
     setOrder(null);
     setError(null);
   };
```

**Por qué se rechazó:** el `submit` original comprobaba `submitting`, un estado de React que no cambia de forma síncrona. Dos llamadas en el mismo tick veían `false` y creaban dos pedidos. El botón deshabilitado de `Checkout` ocultaba el problema en la pantalla, pero no en el hook. La prueba que lo expone es `useCheckout · dos submit en el mismo instante envían un solo pedido` (esperaba 1 llamada, recibió 2). La corrección usa `inFlight.current`, que sí cambia antes del `await`.

---

## 11. Evidencias y comandos finales

### Capturas

| Archivo | Qué muestra |
|---|---|
| `evidencias/paso1-tienda-inicial.png` | Tienda inicial: 8 productos, sin filtros, total en cero |
| `evidencias/paso9-01-carrito.png` | Carrito con 2 ítems, subtotal S/ 169.00, envío S/ 10.00, total S/ 179.00 |
| `evidencias/paso9-02-datos-error.png` | Error de correo inválido en el paso Datos |
| `evidencias/paso9-03-pago-error.png` | Error de medio de pago inválido |
| `evidencias/paso9-04-resumen.png` | Resumen con datos, dirección, pago y total provisional |
| `evidencias/paso9-05-confirmado.png` | Pedido `PED-0001` confirmado, total S/ 179.00 |
| `evidencias/paso9-06-carrito-sobrestock.png` | Carrito con 5 × Parlante, total S/ 550.00, envío gratis |
| `evidencias/paso9-07-error-stock.png` | Servidor rechaza el pedido por stock: “No se pudo crear el pedido: Pedido inválido (stock)” |

### Comandos de verificación final

```powershell
npm test
# 98 passed (98)

npm run test:ai
# 98 passed (98)

npm run compuerta
# pasan 98, fallan 0; pedidos 4 de 4; ACEPTAR (0)

npm run compuerta -- --origen ai
# pasan 98, fallan 0; pedidos 4 de 4; ACEPTAR (0)

npm run build
# ✓ built in 1.45s
```

### Subida al campus

El proyecto ya está en GitHub: `https://github.com/Jeff-amaro/Sem14-D.A.E.git` (rama `main`; último commit de código `1e1c420`; entregable en `34166f5`, `3a0b1eb`, `1c66ecf` y el commit de PDF/Word). La subida al campus **“Lab #14 extra”** debe hacerla el estudiante con sus credenciales; en este entorno no hay acceso al campus. Adjuntar **`ENTREGABLE.pdf`** (o **`ENTREGABLE.docx`**) y el ZIP del proyecto. El ZIP incluye `ENTREGABLE.md`, `ENTREGABLE.docx` y `ENTREGABLE.pdf`.
