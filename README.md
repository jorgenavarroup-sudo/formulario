# Generador Inteligente de Contratos — v2

Aplicación web **100% estática** (Vanilla HTML, CSS, JS) para la generación automática de contratos SISGEFIN de PR Business Solutions.

## Novedades en v2
- 🎨 **Rediseño completo:** Paleta navy + indigo eléctrico + esmeralda. Blobs animados de fondo, glassmorphism refinado.
- 📊 **Barra de progreso:** Muestra cuántos campos faltan por llenar en tiempo real.
- 🟢 **Badge de estado:** Cambia de "Pendiente" a "Listo para imprimir" cuando todos los campos estén completos.
- 🔍 **Controles de zoom:** Ajusta la vista previa del documento sin afectar la impresión.
- 🖱️ **Drag & Drop:** Arrastra el PDF o imagen de la cotización directamente sobre la zona de carga.
- 🧹 **Código modular:** Estado global centralizado, sanitización XSS, limpieza de variables huérfanas al editar plantilla.
- ✅ **Inputs con feedback visual:** Los campos rellenados muestran borde verde automáticamente.

## Estructura del Proyecto
```
generador_contratos_v2/
├── index.html           # Layout principal
├── style.css            # Diseño, variables, animaciones, print styles
├── app.js               # Lógica modular (estado, renderizado, eventos)
├── logoprbussines.png   # Logo de PR Business Solutions
└── README.md            # Este archivo
```

## Despliegue en GitHub Pages
1. Crea un nuevo repositorio público en GitHub.
2. Sube todos los archivos de esta carpeta (o usa "Add file → Upload files").
3. Ve a **Settings → Pages → Source → Deploy from branch → main → / (root)**.
4. En unos minutos tendrás tu URL: `https://TU_USUARIO.github.io/NOMBRE_REPO/`

> ⚠️ Nota: El logo (`logoprbussines.png`) debe estar en la raíz del repositorio junto a `index.html`.
