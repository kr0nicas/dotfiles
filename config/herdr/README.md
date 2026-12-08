# Herdr

Config de la app de escritorio [Herdr](https://herdr.dev) (terminales y agentes),
que vive en `~/.config/herdr-app` y se redibuja en vivo al cambiar sus archivos.

| Archivo | Qué es |
|---|---|
| `themes/catppuccin-mocha.json` | Tema Catppuccin Mocha, el mismo de nvim, tmux, starship y delta |
| `layouts/kr0nicas.json` + `.svg` | Clon de `main`: sidebar a la derecha, paneles tipo tarjeta (huecos de 8 px, velo 0.3) |
| `settings.json` | **Fragmento**, no el archivo entero: tema, fuente `JetBrainsMono NFM`, opciones del layout |
| `AGENTS.local.md` | Notas para agentes que editen la config en esa máquina; Herdr no lo sobrescribe |
| `sync-herdr.ps1` | Aplica (repo → Herdr) o captura (`-Capturar`, Herdr → repo). Admite `-WhatIf` |

```powershell
pwsh -File .\config\herdr\sync-herdr.ps1 -WhatIf
pwsh -File .\config\herdr\sync-herdr.ps1
pwsh -File .\config\herdr\sync-herdr.ps1 -Capturar
```

**Se copia, no se symlinkea.** Herdr guarda `settings.json` escribiendo un archivo
nuevo y renombrándolo (basta un `ctrl-+` para que cambie el ID de archivo), así que
un enlace se convertiría en un archivo normal sin avisar, la misma trampa que
`~/.claude/settings.json` con iTerm. En Windows, además, crear symlinks pide admin.

**`keys.json` no se versiona.** Herdr actualiza los atajos por defecto solo mientras
el archivo esté intacto; editarlo una vez lo congela.

**Los ids de los márgenes en `kr0nicas.json` están cruzados a propósito.** Los mods
de Herdr esconden `sheet-left-margin` mientras la sidebar se ve, suponiendo que está
a la izquierda. Aquí ese id lo lleva el margen derecho, el del lado de la sidebar.
Detalle en `AGENTS.local.md`.
