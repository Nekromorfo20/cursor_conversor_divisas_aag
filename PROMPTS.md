# Prompts del proyecto

Registro de los mensajes enviados al agente durante el desarrollo del conversor de monedas.

**Proyecto:** Conversor de monedas (`06-conversor`)  
**Especificación base:** [AGENTS.md](AGENTS.md)  
**Plan de implementación:** [PLAN.md](PLAN.md)

---

## Listado de prompts utilizados

### 1. Solicitud inicial (modo plan)

> Crea todas las funcionalidades del proyecto teniendo en cuenta todo lo que pone en el fichero @AGENTS.md

**Contexto:** El workspace solo contenía `AGENTS.md` y la skill de diseño frontend. El agente elaboró el [plan de implementación](PLAN.md) antes de codificar.

---

### 2. Ejecución del plan

> Implement the plan as specified, it is attached for your reference. Do NOT edit the plan file itself.
>
> To-do's from the plan have already been created. Do not create them again. Mark them as in_progress as you work, starting with the first one. Don't stop until you have completed all the to-dos.

**Resultado:** Implementación de `index.html`, `assets/` (CSS, JS, data, img), conversor funcional según AGENTS.md.

---

### 3. Detener servidor en ejecución

> Hay una instanacia del proyecto ejecutandose, detenla.

**Resultado:** Se detuvo el proceso `python3 -m http.server` en el puerto 8765.

---

### 4. Corrección del spinner infinito

> Al iniciar el servidor del proyecto y acceder a su página wen, se queda todo el tiempo cargando las tasas (leyendo datos de la api) mostrando el spinner y en ningun momento se detiene, arregla este error.

**Resultado:** Deduplicación de peticiones, `Promise.race` para timeout, contador del loader, flag `isPopulating`, regla CSS `[hidden]` en el loader. Detalle en [PLAN.md — Cambios posteriores](PLAN.md#cambios-posteriores-al-plan-vía-prompts).

---

### 5. Banderas en los selects

> Utiliza íconos o emojis de banderas para cada uno de las monedas en los select "moneda origen" y "moneda destino".

**Resultado:** Módulo `assets/js/currency-flags.js` y etiquetas del tipo `🇪🇺  EUR` en las opciones.

---

### 6. Guardar registro de prompts y plan

> Bien, guarda el listado de prompts utilizados en el proyecto y en plan generado por el agente.

**Resultado:** Archivos `PROMPTS.md` y contenido del plan (ahora en `PLAN.md`).

---

### 7. Separar plan y prompts

> Coloca el plan generado por el agente en un archivo aparta del utilizado para guardar los prompts de @PROMPTS.md

**Resultado:** Plan movido a [PLAN.md](PLAN.md); este archivo queda solo con el listado de prompts.

---

*Documento generado a partir de la sesión de desarrollo con el agente.*
