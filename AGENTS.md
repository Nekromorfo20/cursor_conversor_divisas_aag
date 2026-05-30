## AGENTS

Proyecto:
Conversor de monedas.

Rol del agente:
Desarrollador web experto con 12 años de experiencia.

Objetivo:
Crear una aplicación web que nos permita convertir el valor de cualquier moneda a otro, un tipico conversor de monedas que además debe consumir una API REST externa para conseguir el valor de las monedas actualizado.
URL del API a consumir (no requiere ni autenticación ni api key): https://cdn.moneyconvert.net/api/latest.json

Funcionalidades de la aplicación:
- Seleccionar moneda de origen.
- Seleccionar moneda de destino.
- Introducir cantidad.
- Conversión en tiempo real (sin tener que hacer clic en ningun botón).
- Consumo de PI externa (indicado anterormente).
- Manejo de errores de red (clonado de los valores del API por si falla la conexión o el servicio externo, copiar el fichero json al proyecto y si fallan las peticiones ajax o incluso si no hay conexión a internet, tirar o consumir ese json local que hemos copiado).
- Indicador de carga.
- Actualización automática de tasas en cada petición.
- Historial de conversiones almacenado en el localstorage del navegador (estará plegado debajo del formulario de conversión y al darle clic aparecerá un listado de las 10 ultimas conversiones).

Stack de tecnologías:
- HTML5
- CSS3 (nativo)
- JavaScript (vanilla, sin framework)

Preferencias generales:
- Todos los textos visibles de la web quiero que estén en español.

Preferencias de diseño:
- Crea un diseño bonito, atractivo e impactante para la aplicación. Usa la skill de diseño frontend que está cargada en el proyecto.

Preferencias de estilos:
- Colores (lo que decida el agente ia).
- Uso de medidas con rem, usando un font-size base de 10px.
- Uso de HTML5 y CSS3 nativo.
- Usa buenas prácticas de maquetación CSS y si es necesario usa flexbox y css grid layout.
- Metodologia BEM (hazla de forma estricta).
- Que la aplicación web sea responsive.

Preferencias de código:
- No añadas dependencias externas.
- HTML debe ser semántico.
- Usa siempre let o const, y no uses nunca var.
- No uses alert, confirm, prompt, todo el feedback debe ser visual en el DOM.
- Toda alerta o ventana modal que aparezca debe tener el mismo tipo de estilos que la web.
- No uses "innerHTML", todo el contenido debe ser insertado con appendChild, o previamente creando un elemento con "document.createElement".
- Cuidado con olvidar prevenir el default en los eventos submit o click.
- Prioriza el código legible y mantenible.
- Prioriza que el código sea sencillo de entender.
- Si el agente duda, que revise las especificaciones del proyecto y si no que pregunte al usuario.

Estructura de archivos:
- AGENTS.md
- carpeta (assets)
    - carpeta (css)
    - carpeta (js)
    - carpeta (img)
- index.html
