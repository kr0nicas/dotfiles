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
| `layouts/claude-usage.json` + `mods/claude-usage/` | Layout de [PostHog](https://github.com/PostHog/herdr/tree/main/claude-usage) (MIT, licencia incluida): límites de 5 h y semana del plan de Claude. **Adaptado** a varias máquinas, ver abajo |
| `terceros/brutal-metrics.patch` | Nuestro parche sobre [brutal-metrics](https://github.com/coldtatooine/brutal-metrics) (sin licencia, no se copia aquí): ver abajo |
| `settings.json` | **Fragmento**, no el archivo entero: tema, fuente `JetBrainsMono NFM`, opciones del layout |
| `settings.macos.json` | Lo que cambia en macOS: la fuente es Hack, como en el resto del repo |
| `AGENTS.local.md` | Notas para agentes que editen la config en esa máquina; Herdr no lo sobrescribe |
| `sync-herdr.ps1` | Aplica (repo → Herdr) o captura (`-Capturar`, Herdr → repo). Admite `-WhatIf` |
| `post-merge.sh` | Tras `git pull`, corre el sync si `config/herdr/` cambió. Lo llaman `.githooks/post-merge` (macOS/Linux) y `.git/hooks/post-merge` (Windows) |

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

## Basta con `git pull`

En cualquier ordenador con la app de Herdr, un `git pull` que traiga cambios en
`config/herdr/` los aplica solo. En macOS y Linux el repo usa `core.hooksPath=.githooks`,
así que lo dispara `.githooks/post-merge`; en Windows no se puede (su `pre-push` corre
suites de zsh), y `sync-herdr.ps1` instala la primera vez una línea equivalente en
`.git/hooks/post-merge`. Sin la carpeta de Herdr (un VPS) el hook no hace nada.

- **Requiere `pwsh`.** En macOS lo instala `Brewfile.gui` (`cask "powershell"`).
- **La primera vez se corre a mano** (`pwsh -File config/herdr/sync-herdr.ps1`): el hook
  solo actúa sobre lo que trae cada pull.
- **No cambia tu layout.** Solo elige `kr0nicas` si Herdr sigue en el de fábrica
  (`main`); todos los demás quedan instalados y se cambia con `ctrl-shift-l`.

## brutal-metrics: se descarga, no se copia

brutal-metrics no tiene licencia y este repo es público, así que aquí solo hay el
commit fijado (en `$Terceros` de `sync-herdr.ps1`) y `terceros/brutal-metrics.patch`. El
sync lo descarga con `git fetch --depth 1 <commit>`, aplica el parche y lo cachea en
`.dotfiles-terceros/` de la carpeta de Herdr: solo hay red cuando cambia el commit o
el parche. El parche hace tres cosas:

- Añade al sidebar las pestañas Recursos/Nube/PR/Máquinas.
- Metrics lee la distro WSL por defecto, no una fija.
- Metrics ejecuta su recolector también en cada máquina remota conectada: copia
  `collect.py` a `~/.cache/herdr-agent-metrics` y empareja sus sesiones solo con
  terminales de esa máquina (`~/dotfiles` existe en wsl y en mac-dev).

Para cambiarlo, edita los archivos en la carpeta de Herdr y regenera el parche con
`git diff` contra ese commit; `-Capturar` no toca los terceros.

## claude-usage: los límites vienen del statusline

El original engancha `tap.sh` en el `statusLine` de `~/.claude/settings.json` con su
botón Connect. Aquí ese archivo es el symlink a `config/claude/settings.json`, público,
y Connect escribiría una ruta absoluta de una máquina. En su lugar,
`config/claude/statusline.sh` guarda la entrada de cada sesión (trae `rate_limits`) en
`~/.cache/claude-usage/sessions/`, y el mod la lee de cada máquina conectada con
`exec({ on })`. En Windows la cuenta y el login se consultan en `wsl`, porque Herdr
corre allí sin `/bin/sh`.
