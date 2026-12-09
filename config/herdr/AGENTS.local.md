# Notas de este setup (las versiona el repo dotfiles)

Esta copia la escribe `config/herdr/sync-herdr.ps1` desde el repo dotfiles.
Si cambias algo aquí, captúralo con `sync-herdr.ps1 -Capturar` o se perderá
en la próxima aplicación.

- **Tema:** `themes/catppuccin-mocha.json`, el mismo Catppuccin Mocha que nvim,
  tmux, starship y delta. Acento azul (`#89b4fa`), barras en mantle (`#181825`).
- **Fuente:** `JetBrainsMono NFM` (Nerd Font Mono). Es el nombre de familia
  instalado en Windows; "JetBrainsMono Nerd Font" no existe aquí y Herdr caería
  en silencio a su JetBrains Mono sin iconos.
- **Layout:** `kr0nicas`, clon de `main` con la sidebar a la derecha, huecos de
  8 px, esquinas redondeadas y velo 0.3 en los paneles sin foco.
- **Trampa de los márgenes:** los mods `sheet-side` y `sheet-tabs` esconden el
  nodo `sheet-left-margin` mientras la sidebar está visible, suponiendo que está
  a la izquierda. En `kr0nicas` ese id lo lleva el margen **derecho** (el lado de
  la sidebar), y el izquierdo se llama `kr-outer-margin` y siempre se ve. No
  "arregles" los nombres: así funciona sin clonar los mods.
- **Stack `paneles`** (164 px, sobre el pie de la sidebar): pestañas Recursos,
  Nube, PR y Máquinas. El header es `{ "content": "tabs", "height": 26 }`; la
  cadena `"tabs"` a secas da error de layout. Las pestañas toman su nombre del
  `title` de cada hijo.
- **Mods con `mod.json` creado antes que `main.js`:** si Herdr ve la carpeta sin
  `mod.json`, acopla una copia suelta a la derecha del layout.
- **`visor-md`** está en `link_handlers` de la raíz de `kr0nicas`.
- **Mod `recursos`:** pestaña `recursos` del stack `paneles`. Mide
  la máquina del espacio enfocado. En Windows lee `mods/recursos/.muestra`, que
  escribe `muestreo.ps1`; no lo cambies a CIM por tick, cuesta ~1,6 s por lectura.
  `mod.json` va con `"place": "none"`: sin él, Herdr acopla una copia suelta a la
  derecha la primera vez que ve la carpeta.
- **keys.json no se versiona** a propósito: tocarlo lo congela y deja de recibir
  los atajos nuevos de cada versión.
- **Sin symlinks:** Herdr guarda `settings.json` escribiendo un archivo nuevo y
  renombrándolo, así que un enlace se rompería en silencio.
