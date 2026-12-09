# Herdr

Config de la app de escritorio [Herdr](https://herdr.dev) (terminales y agentes),
que vive en `~/.config/herdr-app` y se redibuja en vivo al cambiar sus archivos.

| Archivo | Qué es |
|---|---|
| `themes/catppuccin-mocha.json` | Tema Catppuccin Mocha, el mismo de nvim, tmux, starship y delta |
| `layouts/kr0nicas.json` + `.svg` | Clon de `main`: sidebar a la derecha, paneles tipo tarjeta (huecos de 8 px, velo 0.3) |
| `mods/recursos/` | Pestaña **Recursos**: CPU, memoria y disco de la máquina del espacio enfocado (Windows, WSL o remotos Linux) |
| `mods/nube/` | Pestaña **Nube**: config, cuenta y proyecto de gcloud y contexto/namespace de kubectl de esa máquina. Lo que suene a producción sale en rojo |
| `mods/pr/` | Pestaña **PR**: la PR de la rama del panel enfocado y sus checks (`gh pr view`). Clic: la abre en el navegador |
| `mods/maquinas/` | Pestaña **Máquinas**: latencia y carga por núcleo de cada máquina de Herdr. Clic: va a su primer espacio |
| `mods/lanzador/` | Paleta (`ctrl-shift-p`) → «Agente en un worktree nuevo»: rama, agente instalado y tarea |
| `mods/visor-md/` | Ctrl+clic en un `.md` de la terminal: lo abre renderizado en un panel a la derecha |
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

**El panel de recursos mide la máquina del espacio que tienes delante.** En Linux
(WSL, mac-dev, el VPS) lee `/proc` con `readTextFile({ on })` y corre `df` sin shell:
un `sh -c` remoto rompía las comillas de awk. En Windows no consulta CIM en cada tick,
porque cada lectura costaba ~1,6 s con un pwsh nuevo. Un `muestreo.ps1` persistente
llama a `GetSystemTimes`/`GlobalMemoryStatusEx`, escribe `mods/recursos/.muestra` cada
2 s y se cierra solo a los 9 minutos o al cerrar Herdr. El mod lo relanza si la
muestra envejece.

**Nube no llama a `gcloud`.** `gcloud config list` tarda segundos y en zsh es una
función perezosa. El mod lee `active_config` y `configurations/config_<nombre>`, y
`current-context` de `~/.kube/config`, en cada tick y en la máquina del espacio. Es
el mismo principio que `gcx`: estado leído, nunca hardcodeado.

**El lanzador delega en el diálogo `worktree` de Herdr** con `{branch, tab, argv}`,
así que los checkouts van donde diga `worktrees.directory` y en la máquina del espacio.
La tarea se pasa como argumento final del agente.

**Los ids de los márgenes en `kr0nicas.json` están cruzados a propósito.** Los mods
de Herdr esconden `sheet-left-margin` mientras la sidebar se ve, suponiendo que está
a la izquierda. Aquí ese id lo lleva el margen derecho, el del lado de la sidebar.
Detalle en `AGENTS.local.md`.
