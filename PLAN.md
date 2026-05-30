# Plan: Conversor de monedas (AGENTS.md)

Plan de implementación generado por el agente antes de codificar el proyecto.

**Nombre:** Conversor monedas completo  
**Resumen:** Implementar desde cero la aplicación conversor de monedas en HTML/CSS/JS vanilla según AGENTS.md: API en vivo con fallback local, conversión en tiempo real, historial en localStorage y UI responsive BEM con diseño distintivo.

**Especificación base:** [AGENTS.md](AGENTS.md)  
**Registro de prompts:** [PROMPTS.md](PROMPTS.md)

---

## Estado inicial previsto

El workspace solo contenía [AGENTS.md](AGENTS.md) y la skill de diseño. **No había** `index.html` ni carpeta `assets/` — había que crear toda la estructura.

---

## Tareas del plan

| ID | Tarea | Estado |
|----|--------|--------|
| scaffold | Crear estructura `assets/` (css, js, img, data) y descargar `latest.json` de respaldo | Completada |
| html | Implementar `index.html` semántico con bloques BEM `converter` + `history` | Completada |
| css | Implementar `main.css`: 10px base, rem, grid/flex, tema distintivo, responsive, loader e historial plegable | Completada |
| js-core | Implementar `config.js`, `dom.js`, `api.js` (fetch + fallback + loader), `converter.js` | Completada |
| js-features | Implementar `history.js` (localStorage, 10 items) y `app.js` (debounce, eventos, orquestación) | Completada |
| verify | Probar flujo online/offline, historial y grep sin `innerHTML` | Completada |

---

## Arquitectura

```mermaid
flowchart TD
  init[DOMContentLoaded] --> fetchRates[fetchRates]
  fetchRates -->|OK| apiJSON[API latest.json]
  fetchRates -->|fallo| localJSON[assets/data/latest.json]
  apiJSON --> populate[Popular selects y calcular]
  localJSON --> populate
  populate --> events[Input y change en formulario]
  events --> debounce[Debounce ~400ms]
  debounce --> fetchRates
  debounce --> convert[convertir con tasas actuales]
  convert --> ui[Actualizar resultado en DOM]
  convert --> history[Guardar en localStorage max 10]
```

### API y fórmula de conversión

- **Endpoint:** `https://cdn.moneyconvert.net/api/latest.json`
- **Respuesta:** `base: "USD"`, `rates: { CODE: number }` (unidades de `CODE` por 1 USD), `ts` (timestamp).
- **Conversión entre dos monedas:**

```text
resultado = (cantidad / rates[origen]) * rates[destino]
```

(USD tiene rate `1`.)

- **“Actualización automática de tasas en cada petición”:** en cada ciclo de conversión (tras debounce) se vuelve a llamar a `fetchRates()`; cada petición exitosa refresca `rates` y `ts`.

### Fallback offline

1. `fetch` a la API (con `AbortController` + timeout ~8s).
2. Si falla (red, CORS, 4xx/5xx, JSON inválido): `fetch` a `assets/data/latest.json`.
3. Banner no intrusivo en el DOM (español): p. ej. “Usando tasas guardadas. Sin conexión o el servicio no está disponible.”

---

## Estructura de archivos a crear

| Archivo | Rol |
|---------|-----|
| [index.html](index.html) | Markup semántico, textos en español, enlaces a CSS/JS |
| [assets/css/main.css](assets/css/main.css) | Estilos BEM, variables CSS, responsive, `html { font-size: 10px }` |
| [assets/js/config.js](assets/js/config.js) | URLs API, fallback, claves localStorage, límites |
| [assets/js/dom.js](assets/js/dom.js) | Helpers `createElement` / `clearChildren` (sin `innerHTML`) |
| [assets/js/api.js](assets/js/api.js) | `fetchRates()`, loader, mensaje de fallback |
| [assets/js/converter.js](assets/js/converter.js) | `convert(amount, from, to, rates)`, formateo numérico |
| [assets/js/history.js](assets/js/history.js) | CRUD localStorage (máx. 10), render del listado |
| [assets/js/app.js](assets/js/app.js) | Init, eventos, debounce, orquestación |
| [assets/data/latest.json](assets/data/latest.json) | Snapshot del API (descargado en implementación) |
| [assets/img/](assets/img/) | Carpeta vacía o favicon SVG mínimo (opcional) |

Scripts en `index.html` en orden: `config` → `dom` → `api` → `converter` → `history` → `app` (sin bundler, sin dependencias npm).

---

## HTML semántico (BEM estricto)

Bloque principal `.converter`:

- `<header class="converter__header">` — título + subtítulo (tasas en vivo).
- `<main>` con `<form class="converter__form">` (sin submit; `preventDefault` si se usa `type="submit"` por accesibilidad).
- Campos:
  - `.converter__field` + `label.converter__label` + `select.converter__select` (origen / destino).
  - `.converter__field` + `input.converter__input` (cantidad, `type="number"`, `min="0"`, `step="any"`, `inputmode="decimal"`).
  - `.converter__result` — resultado formateado + tasa cruzada opcional (“1 EUR = X USD”).
- `.converter__loader` — overlay/spinner visible mientras `fetchRates` está en curso.
- `.converter__status` — avisos (fallback, cantidad inválida).

Bloque `.history` (plegado por defecto):

- `button.history__toggle` (`type="button"`, `aria-expanded`, `aria-controls`) — “Historial de conversiones”.
- `div.history__panel` oculto con CSS (`max-height: 0` / clase `--open`) — lista `ul.history__list` > `li.history__item` generados por JS.

Botón opcional `.converter__swap` (intercambiar origen/destino): mejora UX sin contradecir el spec.

---

## JavaScript (reglas AGENTS)

| Requisito | Implementación |
|-----------|----------------|
| Sin `innerHTML` | `document.createElement`, `textContent`, `appendChild`; selects poblados con `new Option(text, value)` |
| `let` / `const` | En todo el código |
| Sin `alert` | Mensajes en `.converter__status` |
| Tiempo real | `input` en cantidad + `change` en selects → `scheduleUpdate()` con debounce |
| Historial | Clave `conversor-historial`; array JSON; al guardar, `unshift` + `slice(0, 10)`; no duplicar en cada tecla — guardar cuando haya conversión válida y tasas cargadas |
| `preventDefault` | En `submit` del form y en clicks de botones que no naveguen |

**Flujo `scheduleUpdate`:**

1. Mostrar loader.
2. `await fetchRates()` → actualiza `state.rates`, `state.source` (`api` \| `local`), `state.ts`.
3. Ocultar loader.
4. Leer cantidad/origen/destino; si inválido, limpiar resultado y no guardar historial.
5. Calcular y pintar resultado.
6. Si conversión válida, `addToHistory(entry)` y refrescar panel si está abierto.

**Poblado de selects:** claves de `rates` ordenadas alfabéticamente; valores por defecto `EUR` → `USD` (o las primeras disponibles si faltan).

---

## CSS y diseño (skill frontend-design + AGENTS)

**Dirección estética:** tema oscuro “terminal financiero refinado” — fondo carbón con malla/ruido sutil en CSS, acento ámbar/dorado para importes y acento verde azulado para estados OK; **evitar** gradiente morado genérico e Inter/Roboto.

**Técnico:**

- `html { font-size: 10px }`; resto en `rem`.
- Variables en `:root` (`--color-bg`, `--accent`, `--font-display`, etc.).
- Layout: CSS Grid en `.converter__form` (2 columnas desktop, 1 columna < 768px); flex para filas de resultado y loader.
- BEM estricto: un bloque por componente, elementos `__`, modificadores `--open`, `--loading`, `--error`.
- Animaciones CSS: entrada suave del card, pulso del loader, transición del panel historial.
- Tipografía: stack distintiva sin CDN — p. ej. `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif` para títulos + `"SF Pro Text", "Segoe UI", system-ui, sans-serif` para UI.

**Responsive:** padding fluido, selects e input a ancho completo en móvil, área táctil ≥ 44px en toggles.

---

## Copia del JSON de respaldo

```bash
curl -o assets/data/latest.json https://cdn.moneyconvert.net/api/latest.json
```

Incluir en el repo el fichero para que el fallback funcione sin red.

---

## Pruebas manuales sugeridas

1. Carga inicial: selects llenos, loader breve, conversión con cantidad por defecto `1`.
2. Cambiar origen/destino/cantidad: resultado actualizado sin botón.
3. DevTools → Offline: recarga o nueva conversión → banner fallback + cálculo con JSON local.
4. Historial: varias conversiones → máximo 10; toggle expande/colapsa; persistencia tras F5.
5. Vista móvil (~375px): sin desbordes, legibilidad.
6. Verificar ausencia de `innerHTML` en `assets/js/*.js` (grep).

---

## Orden de implementación

1. Crear carpetas y `latest.json` (curl).
2. `index.html` con estructura BEM y regiones ARIA básicas.
3. `main.css` — variables, layout, componentes, historial plegable, loader.
4. Módulos JS de abajo hacia arriba: `config` → `dom` → `api` → `converter` → `history` → `app`.
5. Prueba en servidor estático local (`npx serve` o Live Server).

---

## Cambios posteriores al plan (vía prompts)

| Prompt | Cambio respecto al plan |
|--------|-------------------------|
| Spinner infinito | Deduplicación de peticiones, `Promise.race` para timeout, contador del loader, flag `isPopulating` |
| Banderas en selects | Nuevo `assets/js/currency-flags.js`; orden de scripts: `config` → `dom` → `currency-flags` → `api` → `converter` → `history` → `app` |

---

*Plan generado por el agente (Cursor). ID interno: `conversor_monedas_completo_9f7e4589`.*
