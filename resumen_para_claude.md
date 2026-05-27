# Resumen del Proyecto: Generador Inteligente de Contratos (Para Claude)

Hola Claude. A continuación te presento un resumen técnico de la arquitectura de este proyecto web estático para que tengas contexto antes de realizar mejoras, refactorizaciones o pulir el código:

## Arquitectura y Stack
- **Stack:** Vanilla HTML5, CSS3, y JavaScript puro (ES6). No hay empaquetadores (Webpack/Vite), frameworks (React/Vue) ni backend. 
- **Objetivo:** Tomar una plantilla de contrato larga (en formato HTML), detectar las variables con la sintaxis `{{Nombre de Variable}}`, crear inputs dinámicamente para que el usuario las llene, y renderizar la previsualización en tiempo real. Finalmente, permitir la impresión o guardado como PDF nativo del navegador.

## Archivos Clave
1. `index.html`: Contiene el layout dividido en un panel lateral (izquierdo) con pestañas (Editar Plantilla y Formulario), y un panel principal (derecho) de "Previsualización" (hoja A4). Incluye el CDN de `pdf.js` v3.11.174 en el `<head>` para parsear PDFs.
2. `style.css`: Estilos con variables CSS (`:root`), efecto glassmorphism (`backdrop-filter`) y sombras que simulan profundidad en la previsualización del documento. Contiene directivas críticas `@media print` para ocultar la UI y dejar solo la previsualización a la hora de imprimir.
3. `app.js`: Aquí reside toda la lógica de negocio.

## Lógica en app.js
- **Estado Global:** Usa variables let como `currentVariables`, `formData` (objeto clave/valor) y `customCotizacionImages` (array de Data URLs).
- **Template por defecto:** La variable `defaultTemplate` es un string enorme (un `Template Literal`) que contiene HTML crudo, tablas, textos de las cláusulas y tags variables de estilo `{{Variable}}`.
- **Regex Parsing:** Se usa `const regex = /\{\{([^}]+)\}\}/g;` para extraer todas las variables únicas con `matchAll()`.
- **Renderizado del Formulario:** La función `renderForm()` vacía el `<div id="dynamic-form">` e inyecta inputs dinámicamente usando `document.createElement`, registrando event listeners de `input` que mutan `formData` y disparan `renderPreview()`.
- **Renderizado de la Previsualización:** La función `renderPreview()` toma `templateEditor.value` y le aplica replace con las variables detectadas. Las variables vacías se renderizan en el HTML final como un `<span class="highlight-var">{{Variable}}</span>` (lo cual aplica estilos visuales llamativos en CSS), y las variables llenas usan `<span class="filled-var">Valor</span>`.
- **Manejo de Archivos Cotización:** Se permite subir imágenes o PDFs. 
  - Si es PDF: Se lee el `ArrayBuffer` y se parsea iterando sobre cada página con `pdf.js`. Cada página se pinta en un `<canvas>` off-screen con `scale: 1.5`, se convierte a `canvas.toDataURL('image/jpeg')`, y se guarda en el arreglo `customCotizacionImages`. 
  - Al ejecutar `renderPreview()`, el script busca si existe un `<img id="cotizacion-imagen">` dentro de la previsualización; de ser así, vacía a su padre (div contenedor) e inyecta los nuevos nodos `<img>` por cada Data URL generada.

## Cosas que podrías querer pulir (Áreas de mejora para Claude)
1. **Refactorización de app.js:** El archivo es monolítico. La constante `defaultTemplate` es gigantesca; podrías moverla a un archivo separado, usar `fetch()` para cargarla desde un `.html` externo o envolver el código de forma más modular (ej. Patrón Módulo, Clases, o Web Components simples).
2. **Optimización de PDF.js:** El código de renderizado del PDF bloquea el hilo principal (Main Thread) en el for-loop cuando un PDF tiene muchas páginas. Se podría optimizar delegando a Web Workers o usando async iterators más pulidos.
3. **Escapado de Entradas:** Si bien se reemplaza la data del usuario, una inyección de código (XSS) podría colarse a través de `formData`. Se podría agregar sanitización de inputs antes de inyectar al `documentPreview.innerHTML`.
4. **Manejo de Estado Complejo:** Si se actualiza la plantilla borrando una variable, `formData` no se limpia, dejando variables huérfanas en memoria. Se podría sincronizar mejor el estado del `formData` con `currentVariables`.

¡Con esta información deberías tener total contexto para llevar este script al siguiente nivel!
