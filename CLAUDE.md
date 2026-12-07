# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo purpose

Cross-platform dotfiles for Jorge Ochoa (kr0nicas) — SRE 2026 setup targeting **macOS** (Apple Silicon/Intel) and **Debian/Ubuntu** (VPS, GCP, AWS). A single `./install.sh` bootstraps the full environment.

## Installation & common commands

```bash
./install.sh              # Interactive menu (or full install if stdin is not a TTY)
./install.sh --dry-run    # Simulate without making changes (menu still runs if interactive)
./install.sh --update     # Detect prior install → git pull --ff-only + re-apply (aborts if dirty)
./install.sh --vps        # VPS/server preset (base + cloud, no k8s/gui)
./install.sh --container  # Container/Docker preset (base only, ultra-minimal)
./install.sh --k8s-node   # Kubernetes node preset (base + cloud + k8s, no gui)
./install.sh --agent      # Caja de agente: herramientas + hooks + ~/.claude, nada interactivo
./install.sh --minimal    # Skip cloud, k8s, GUI (only base terminal env)
./install.sh --no-cloud   # Skip aws/azure/tofu/vault/gcloud
./install.sh --no-k8s     # Skip kubectl/helm/k9s/stern/kubectx/docker
./install.sh --no-gui     # Skip VSCode + extensions + Brave/Spotify/Postman
./install.sh --help       # Show all options

brew bundle --file=~/dotfiles/Brewfile   # Install/sync base macOS packages (cloud/k8s/gui in Brewfile.{cloud,k8s,gui})
source ~/.zshrc                          # Reload shell after config changes

# Las suites. pre-push corre todas (lista PUSH_SUITES, idéntica a la de ci.yml
# por test). Sin recuentos aquí a propósito: se desfasaban en cada PR.
zsh config/zsh/gcp.test.zsh              # Switcher gcx; corre sin gcloud instalado
zsh config/zsh/ssh.test.zsh              # _ssh_target; no abre ninguna conexión
zsh config/zsh/zshrc.test.zsh            # zshrc como archivo: colisiones alias/función
bash lib/symlinks.test.sh                # Grupos de symlinks y preset --agent; no toca el HOME
bash lib/packages.test.sh                # Helpers de packages.sh (taps, sudo, apt_install, nvim); sin brew ni apt
bash lib/verify.test.sh                  # Qué filas lleva el resumen final según preset y plataforma
bash config/claude/settings.test.sh      # Guarda del hook de rtk con un PATH sin rtk
bash .githooks/hooks.test.sh             # Arnés de hooks, incluida la paridad pre-push ↔ ci.yml
bash scripts/changelog.test.sh           # base_ref de changelog.sh; repos desechables en un temporal
bash scripts/dependabot-listo.test.sh    # dependabot-listo.sh con un gh falso; repos desechables
(cd web && npm test)                     # Extractores y guardia del catálogo web
zsh -n zshrc && zsh -n config/zsh/gcp.zsh  # Chequeo de sintaxis zsh (shellcheck NO sirve: no soporta zsh)
```

Post-install:
```bash
nvim                    # lazy.nvim auto-installs plugins on first open
tmux && prefix + I      # Install tmux plugins via TPM (prefix is C-a)
```

Update dotfiles:
```bash
dots 'fix(zshrc): quitar alias que rompía du'   # rama + commit + push + PR
```

## Flujo de trabajo (obligatorio)

Nunca se commitea directo a `main`: está protegido en GitHub y `pre-push` lo rechaza antes.

1. **Rama antes de tocar código.** `git switch -c feat/<ámbito>-<asunto>`. Si ya empezaste en `main`, mueve el trabajo a una rama antes de commitear.
2. **Commit al cerrar cada unidad de trabajo**, sin esperar a que te lo pidan. El cuerpo explica el *porqué*; el diff ya dice el qué.
3. **PR al terminar.** `gh pr create --fill`, y `gh pr merge --merge --delete-branch` (`--no-ff`, nunca squash: el CHANGELOG se genera de esa estructura).
4. **Regenerar el CHANGELOG** con `./scripts/changelog.sh` como último paso antes del push final. El CI falla si difiere. Va **siempre en su propio commit**, que no toca nada más — de lo contrario el archivo es insatisfacible: el commit que lo regenera se excluye de su propio listado, así que mezclarlo con otro cambio deja el CHANGELOG desactualizado en el momento en que se genera.

**La base del CHANGELOG es `origin/main`, no el `main` local, y el orden no es cosmético.** `git fetch` actualiza `origin/main` pero **no** la rama `main` local, así que basta con que alguien mergee otra PR para que tu `main` se quede atrás. Con la rama local como base, el rango `base..HEAD` incluye commits que ya están integrados y los lista como trabajo de tu rama. En CI eso no pasaba —`actions/checkout` no crea la rama local, así que ya usaba `origin/main`— y el reparto era el peor posible: **verde en local, rojo en CI, y el diff no delata la causa**. Se cobró la PR #37. Preferir el remoto hace que las dos salidas coincidan por construcción; lo fija `scripts/changelog.test.sh`, cuyo test central es que la salida sea idéntica con y sin rama `main` local. Si un repo no tiene remoto, cae a la local y sigue funcionando.

**Las PRs de Dependabot nacen en rojo y se desbloquean con `./scripts/dependabot-listo.sh <PR>`.** Dependabot no corre `changelog.sh`, así que «CHANGELOG al día» les falla siempre. El script integra `origin/main` en la rama y le añade el commit de CHANGELOG, sin forzar el push; después se mergea como cualquier otra. **No eximas a Dependabot del job**: el mismo check corre en cada push a `main`, y `main` quedaría en rojo tras cada merge hasta que otra PR regenerase el archivo. Con varias PRs abiertas, de una en una: cada merge deja atrasado el CHANGELOG de las demás, y hay que volver a pasarles el script.

Convención de commits, validada por `.githooks/commit-msg`:

```
<tipo>(<ámbito>): <asunto>

<el porqué>

Spec: docs/superpowers/specs/<archivo>.md
Refs: #12
```

- Tipos: `feat`, `fix`, `docs`, `refactor`, `chore`, `ci`, `test`, `perf`, `build`, `revert`
- Ámbitos: lista cerrada en `.githooks/scopes.txt`. Si falta uno, añádelo ahí — no te saltes la regla.
- Asunto en minúscula, imperativo, sin punto final, ≤72 caracteres.

Los hooks se activan solos con `./install.sh` (`phase_repo` → `core.hooksPath`). Verificar con `git config --get core.hooksPath` → `.githooks`.

`git commit --no-verify` existe para emergencias reales, no para saltarse un mensaje mal escrito.

**No encadenes comandos detrás de un `git commit` en la misma invocación de shell.** El hook `commit-msg` rechaza el commit —un asunto de 73 caracteres basta— pero los ficheros se quedan en el índice, y lo que venga detrás de un `;` o de un `&&` mal puesto se ejecuta igual. Un `git add CHANGELOG.md && git commit -m 'chore(repo): regenerar CHANGELOG'` escrito a continuación se lleva **todo** el índice bajo ese mensaje: el trabajo real acaba commiteado como si fuera el CHANGELOG, y el CHANGELOG acaba fuera de su propio commit. Commitea aislado y comprueba con `git log --oneline -1` que existe antes de seguir. Esto vale doblemente para agentes, que agrupan comandos en una sola llamada por eficiencia.

### Dónde va un spec y dónde va el borrador

El trailer `Spec:` apunta a `docs/superpowers/`, que **sí está versionado**, no al directorio `.superpowers/` de la raíz, que **no lo está**. Son dos sitios distintos y confundirlos es fácil porque comparten nombre:

| Ruta | Versionado | Qué es |
|---|---|---|
| `docs/README.md` | Sí | **Índice de los documentos**: qué resuelve cada uno y dónde vive hoy. Empieza por aquí en vez de abrir un plan de 1.873 líneas |
| `docs/superpowers/specs/` | Sí | Diseños aprobados, uno por trabajo. `AAAA-MM-DD-<tema>-design.md` |
| `docs/superpowers/plans/` | Sí | El plan de implementación de ese diseño, mismo prefijo de fecha |
| `docs/reports/` | Sí | Informes puntuales de trabajos que no dejaron código |
| `.superpowers/sdd/` | **No** | Borrador de agente: briefs por tarea, reports y diffs de review |

`.superpowers/sdd/` se autoignora con un `.gitignore` propio que contiene `*`. No es documentación y **no es fuente de verdad**: son notas de una sesión concreta, escritas mientras el trabajo estaba a medias, y contradicen al repo en cuanto el trabajo avanza. Léelo como arqueología si buscas por qué se decidió algo, nunca como referencia de cómo está el código hoy. Escribe ahí libremente; no hace falta limpiarlo.

Lo que sí se versiona lo citan los propios hooks: `.githooks/commit-msg`, `pre-commit` y `pre-push` llevan en su cabecera la línea `Spec: docs/superpowers/specs/2026-08-08-arnes-trazabilidad-design.md`. Si cambias el comportamiento de un hook, actualiza su spec.

## Architecture

### Cross-platform split

The OS split is the core architectural decision:
- **Brewfile** + **Brewfile.cloud** + **Brewfile.k8s** + **Brewfile.gui** — macOS only. `install.sh` calls `brew bundle` for the base file always, and the others conditionally based on `--no-cloud`/`--no-k8s`/`--no-gui` flags.
- **`lib/binaries.sh`** — Linux only. Downloads SRE tool binaries (k9s, lazygit, stern, delta, etc.) from GitHub releases into `$HOME/.local/bin` — no sudo required. K8s tools gated by `$INSTALL_K8S`, cloud tools by `$INSTALL_CLOUD`. Verifica checksums; ver la nota de seguridad en la cabecera de `install.sh`.
  - **Los linters de nvim-lint van gateados como en el Brewfile**: `shellcheck` y `yamllint` son base, `tflint` va con cloud (en macOS vive en `Brewfile.cloud`). Sin esto, nvim-lint daba ENOENT en Linux igual que daba en Python antes de ruff.
  - **`yamllint` y `sshuttle` son la excepción al patrón `gh_latest_*`**: son paquetes de Python sin binario estático, así que se instalan con `uv tool install`. Funciona porque `phase_runtimes` (que instala uv) corre antes que `phase_binaries` — no reordenes esas dos fases.
  - **Cuatro variables de arquitectura, no una.** `ARCH_TYPE` es `uname -m` crudo (`x86_64`/`aarch64`) y lo usan los proyectos que nombran assets con el triple de Rust o con uname (ruff, delta, dust, shellcheck, trippy, bandwhich, doggo, zoxide, starship); `ARCH` es la convención de Go (`amd64`/`arm64`) y la usan tflint, k9s, stern, sops, step, oha, dive, kubeshark; `GH_ARCH` traduce a `x86_64`/`arm64` para lazygit, kubectx, jless y lnav; y `X64_ARCH` llama `x64` a lo que las otras tres llaman `x86_64` o `amd64`, y la usan termshark y gitleaks. Elegir la equivocada descarga el asset de otra arquitectura sin error visible. **Comprueba el patrón contra el release real antes de commitear** — es la única forma de detectarlo.
  - **Las herramientas de red que son C compilado van por apt, no por `gh_latest_*`**: `mtr-tiny`, `nmap`, `socat`, `iperf3` y `tshark` no publican binarios estáticos. `mtr-tiny` y no `mtr` porque el segundo arrastra GTK en Debian. `tshark` obliga a `DEBIAN_FRONTEND=noninteractive`: su postinst abre un diálogo debconf que cuelga la instalación en CI.
- **zshrc** — single file with `if [[ "$OSTYPE" == "darwin"* ]]` guards for macOS-specific PATH entries and tools.

### install.sh + `lib/` (orquestador y fases)

`install.sh` (~120 líneas) decide **qué** se hace y en qué orden; el **cómo** vive en `lib/`, una fase por archivo. Para añadir una herramienta, toca el `lib/` que le corresponde, no el orquestador.

| Archivo | Responsabilidad |
|---|---|
| `install.sh` | Flags, presets, `SCRIPT_DIR`, carga de fases, orden de ejecución |
| `lib/common.sh` | Colores, logging (`log`/`ok`/`warn`/`err`), `sha256_of`, `verify_sha256`, banner |
| `lib/menu.sh` | `print_help`, menús interactivos, detección de instalación previa, `git pull` |
| `lib/detect.sh` | `phase_detect` — SO, arquitectura, dependencias críticas |
| `lib/packages.sh` | `phase_packages` — `brew bundle` (macOS) / `apt` (Debian-Ubuntu) |
| `lib/runtimes.sh` | `phase_runtimes` — fnm+Node, fzf, uv |
| `lib/binaries.sh` | `phase_binaries` — GitHub Releases + verificación de checksums (solo Linux), starship y zoxide incluidos |
| `lib/editors.sh` | `phase_editors` — tmux/TPM, Neovim/lazy.nvim, Claude Code |
| `lib/symlinks.sh` | `phase_symlinks` — un grupo por destino (`symlinks_shell`, `symlinks_claude`…), más `phase_symlinks_agent`, que solo llama al de `~/.claude` |
| `lib/repo.sh` | `phase_repo` — hooks de git (`core.hooksPath` → `.githooks`) |
| `lib/verify.sh` | `phase_verify` — limpieza de caché zsh + resumen final |

Convenciones que hay que respetar al tocar esto:

- **`DOTFILES_DIR` se deriva de `SCRIPT_DIR`**, nunca de `$HOME/dotfiles`. Antes estaba fijo y clonar en otra ruta rompía todos los symlinks.
- **Las fases comparten globales a propósito.** `phase_detect` fija `IS_MAC`, `ARCH_TYPE`, `GH_ARCH` y los consumen las fases siguientes. No añadas `local` a esas asignaciones.
- **Los `source` en `install.sh` son explícitos, no un bucle**, para que `shellcheck -x` siga cada uno y analice el conjunto. Con un `source` construido por variable, shellcheck ve cada archivo aislado y reporta SC2034 en cascada.
- **`shellcheck -x -S info install.sh`** es lo que exige el CI, y cubre todo `lib/`. No analices los `lib/` sueltos: darán falsos positivos.
- **Nada de `cd` suelto dentro de una fase.** Envuélvelo en un subshell; si no, un `cd` fallido deja las fases siguientes en el directorio equivocado.
- **Equivalencia al refactorizar**: `./install.sh --dry-run [flags]` es determinista. Captura la salida antes y después y compárala — es el oráculo que prueba que no cambiaste comportamiento.

### El preset `--agent`

Los otros cuatro presets (`--vps`, `--container`, `--k8s-node`, `--minimal`) eligen **módulos**; `--agent` es el único que además cambia **qué fases corren**, porque el consumidor de la caja no es una persona. La tool Bash de Claude Code es una zsh **no interactiva que no sourcea `zshrc`**: ahí no existe `gcx`, no se renderiza el prompt de starship, no hay keybindings de fzf ni autosuggestions, y sin terminal delante no hay tmux, nvim, wezterm ni perfil de iTerm2. `starship` aparece en el PATH, pero solo porque `phase_binaries` lo deja en `~/.local/bin` — no porque se dibuje nada.

`--agent` = `phase_detect` + `phase_packages_if_possible` + `phase_runtimes` + `phase_binaries` + `phase_symlinks_agent` + `phase_repo` + `phase_verify`. No corre `phase_editors` y de los symlinks solo enlaza los de `~/.claude/`. No toca `INSTALL_CLOUD` ni `INSTALL_K8S` —son ortogonales a quién usa la caja, y `--agent --no-k8s` compone— pero sí apaga `INSTALL_GUI`.

- **`phase_packages` se incluye, y no es negociable por comodidad: `rg`, `fd`, `bat`, `jq`, `yq`, `unzip` y `zstd` NO están en `lib/binaries.sh`.** Salen de esa fase (apt en Linux, Brewfile en macOS), y son justo lo que más usa un agente. En macOS es además la **única** fuente de binarios del repo, porque `phase_binaries` es solo Linux. Si vas a razonar sobre qué se puede omitir de un preset, mira de qué fase sale cada herramienta antes de opinar.
- **`phase_packages_if_possible` es el envoltorio, y `phase_packages` no se toca.** El bloque de Debian es todo `sudo apt` y su `apt update` no lleva `|| true`: sin root muere ahí y se lleva el instalador entero bajo `set -e`. El envoltorio corre la fase si es macOS (brew no usa sudo), si es `--dry-run` (para que el oráculo no dependa de tener sudo en esta máquina) o si `packages_can_elevate`; si no, avisa y enumera lo que debe traer la imagen base. Degradar `phase_packages` en sí habría hecho que un apt roto dejara de ser ruidoso en `--vps`.
- **`packages_can_elevate` usa `sudo -n true`, no `command -v sudo`.** Lo que importa no es que sudo exista sino que conteste sin pedir contraseña: en una caja de agente no hay nadie para teclearla, y un sudo que prompt-ea no falla — se cuelga.
- **`--agent` no instala Claude Code** (vive en `phase_editors`, con tmux y nvim). No duele: en esa caja `claude` ya está por construcción, es lo que está corriendo.
- **En macOS el `Brewfile` base sigue trayendo tmux, nvim y fonts.** El preset salta fases y symlinks, no fórmulas.
- **`phase_verify` se adapta, no se omite**: con `--agent` esconde las filas de `tpm` y `lazy.nvim` —serían un ❌ permanente por diseño— y cambia el `source ~/.zshrc` por el aviso que sí aplica, que `~/.local/bin` esté en el PATH del agente.

Spec: `docs/superpowers/specs/2026-08-09-preset-agent-design.md`.

### Symlinks (created by install.sh)

All config lives in `~/dotfiles/` and is symlinked into place:
```
~/.zshrc                    -> ~/dotfiles/zshrc
~/.tmux.conf                -> ~/dotfiles/tmux.conf
~/.gitconfig                -> ~/dotfiles/.gitconfig
~/.vimrc                    -> ~/dotfiles/vimrc          (fallback para cajas sin nvim, ver VIM_GUIA.md)
~/.config/nvim              -> ~/dotfiles/config/nvim/
~/.config/starship.toml     -> ~/dotfiles/config/starship/starship.toml
~/.config/direnv/direnv.toml -> ~/dotfiles/config/direnv/direnv.toml
~/.claude/settings.json     -> ~/dotfiles/config/claude/settings.json
~/.claude/statusline.sh     -> ~/dotfiles/config/claude/statusline.sh
~/.claude/CLAUDE.md         -> ~/dotfiles/config/claude/CLAUDE.md   (instrucciones globales de usuario)
~/.claude/rules/<regla>.md  -> ~/dotfiles/config/claude/rules/<regla>.md  (una por archivo; con `paths:` solo cargan al tocar ese lenguaje)
~/.config/wezterm/wezterm.lua -> ~/dotfiles/config/wezterm/wezterm.lua
~/Library/Application Support/iTerm2/DynamicProfiles/dotfiles.json -> ~/dotfiles/config/iterm2/dotfiles.json  (solo macOS)
~/.ssh/colors.conf          -> ~/dotfiles/config/ssh/colors.conf
rtk config.toml             -> ~/dotfiles/config/rtk/config.toml  (macOS: ~/Library/Application Support/rtk/, Linux: ~/.config/rtk/)
```

`config/zsh/gcp.zsh` es la excepción: **no se symlinkea**. `zshrc` lo carga con un `source` por ruta directa (`$HOME/dotfiles/config/zsh/gcp.zsh`), igual que `~/.zshrc.local`. No añadas un symlink para él en `install.sh`.

### rtk (Rust Token Killer)

`brew "rtk"` (en `Brewfile.cloud`). Proxy en Rust que comprime la salida de comandos (kubectl, aws, docker, git, grep…) **antes de que la lea un agente de IA** — reduce 60–90% de tokens. Solo actúa sobre las llamadas Bash de Claude Code vía un `PreToolUse` hook; **no toca la shell interactiva**.

- **rtk es macOS-only, y por eso el hook va guardado.** Su fórmula de Homebrew no publica bottle de Linux y su web no es un repo de GitHub, así que el patrón `gh_latest_*` de `lib/binaries.sh` tampoco aplica: **en Linux no hay forma de instalarlo hoy**. Pero `config/claude/settings.json` se symlinkea en *todas* las plataformas, así que declarar el hook a pelo lo ejecutaría en cada llamada Bash de cualquier VPS, contenedor o nodo k8s — salida 127 y `rtk: command not found` en todas. De ahí la guarda: `if command -v rtk …; then exec rtk hook claude; fi`. Donde rtk existe, `exec` preserva su código de salida (importa: un `PreToolUse` puede querer bloquear la llamada); donde no, el hook es un no-op silencioso. Lo cubre `config/claude/settings.test.sh`, que extrae el comando del propio JSON y lo ejecuta con un PATH sin rtk.
- **Config**: `config/rtk/config.toml` (symlinkeado por install.sh, ruta según OS). `[hooks].exclude_commands` excluye `terraform`/`tofu`/`helm`/`vault`/`gcloud`/`gsutil` para que el output de infra nunca se comprima (hoy rtk no los proxya; es defensa a futuro). `kubectl`/`aws` **sí** se comprimen.
- **El hook va versionado, y `settings.json` no lleva `skip-worktree`.** Antes sí lo llevaba, para que `rtk init -g --hook-only` —que escribe en `~/.claude/settings.json`, o sea, por el symlink, en el archivo del repo— no ensuciara el árbol. El precio fue peor que el problema: durante meses el archivo versionado quedó congelado mientras la config real de la máquina evolucionaba, y una máquina nueva recibía una config obsoleta sin que nada avisara. **Un archivo con `skip-worktree` es un archivo que dejó de estar respaldado.** Ahora el hook está declarado y guardado en el archivo versionado, así que no hay que correr `rtk init` en ninguna máquina y la marca no hace falta. **No hay un settings de usuario no versionado.** Claude Code lee `~/.claude/settings.json` y, por proyecto, `.claude/settings.local.json`; un `~/.claude/settings.local.json` solo cuenta como settings local del proyecto `~`, no como capa de usuario (confirmado contra la doc de settings y en vivo: sus `env` no llegan a la sesión). Lo específico de una máquina que Claude deba ver en todas partes va en el settings versionado **con guarda**, como los hooks de rtk y de iTerm; lo específico de un proyecto, en el `.claude/settings.local.json` de ese proyecto.
- **Uso**: `rtk gain` (ahorro de tokens), `RTK_DISABLED=1 <cmd>` (bypass puntual).

### `web/` — el escaparate

Sitio en Next.js 15 con `output: 'export'`, desplegado en GitHub Pages por
`.github/workflows/web.yml`. Vive en el repo, así que comparte PRs y hooks:
el ámbito de commit es `web`.

- **El catálogo de herramientas no se escribe a mano.** `web/scripts/extract-*.mjs`
  parsea `Brewfile*`, `lib/binaries.sh`, el bloque apt de `lib/packages.sh` y los
  presets de `install.sh`, y escribe `web/src/data/tools.generated.json`, que **se
  versiona**. A mano solo va `tools.curated.json`: nombre de presentación,
  categoría, descripción y URL.
- **`check-tools.mjs` es la guardia y falla en las dos direcciones**: una
  herramienta del repo sin ficha curada, y una ficha que declara algo que el repo
  ya no instala. Corre en `npm run build` y en CI, con el mismo papel que
  `scripts/changelog.sh --check`. **Si añades un `brew`, corre `npm run extract` y
  commitea el JSON**, o la PR se pone roja.
- **La guardia valida además la forma de cada ficha** —los cinco campos, que
  `declarado` no esté vacío y que no se repita ningún `id`— porque ninguna de esas
  tres cosas la caza la comprobación contra el repo: una ficha sin claves no es
  huérfana ni fantasma, pero saldría en el catálogo fuera de todos los presets.
  Esa parte vive en `validarFichas()`, que es pura y está cubierta por tests.
- **`lib/binaries.sh` declara herramientas de tres formas y el parser caza las
  tres.** `install_if_missing "x"` es la mayoría, pero `kubectl`, `helm`,
  `kubectx`, `kubens` y `tofu` van por bloques `if ! command -v x` a medida.
  Mirar solo la primera forma deja fuera las cinco más visibles del catálogo sin
  dar ningún error. Si tocas la forma de esas declaraciones, mira
  `extract-binaries.mjs`.
- **Los mínimos por fuente de `check-tools.mjs` existen porque el parser es regex
  sobre bash**: si deja de casar, no falla — publica un catálogo mutilado. Bajar
  un mínimo para poner verde un build rojo es desactivar la guardia.
- **El catálogo no puede importarse desde un componente de cliente.** Son 68 KB de
  JSON: un `'use client'` que llame a `herramientas` o a `cuentaDePreset` se los
  lleva enteros al navegador para imprimir una cifra. Los recuentos se calculan en
  `page.tsx`, que es servidor, y viajan como props (`PresetConCuenta` en
  `types.ts`). La excepción es `/stack`, donde el filtrado *es* cliente y el
  catálogo tiene que estar ahí. Se comprueba grepeando una clave del JSON en
  `out/_next/static/`: si aparece en el chunk de la portada, alguien lo reintrodujo.
- **Los recuentos de presets van por plataforma, no en un solo número.** Un preset
  enciende módulos, pero dentro de un módulo hay fórmulas que solo existen en macOS
  y paquetes que solo existen en Debian. `--container` es una imagen de Docker —o
  sea Linux— y con un contador único anunciaba 78 herramientas donde se instalan 47.
- **`basePath: '/dotfiles'`** es obligatorio: es una *project page*. Sin él, los
  assets dan 404 en producción y en local no, que es la peor forma de descubrirlo.
- El estado de los filtros de `/stack` vive en la querystring, así que
  `useSearchParams` obliga a un `<Suspense>`. Sin él **`next build` falla y
  `next dev` no**.
- Comandos, siempre desde `web/`: `npm run dev`, `npm test` (extractores y
  guardia), `npm run extract` (regenerar el JSON), `npm run check` (guardia),
  `npm run build` (guardia + export a `web/out/`).

### gcx — switcher de cuentas y proyectos de GCP

`config/zsh/gcp.zsh`. Comando para saltar entre configuraciones (cuentas) y proyectos de Google Cloud con pickers `fzf`. Reemplazó a cuatro aliases que imprimían con `echo` una cuenta hardcodeada que ya no coincidía con la config que activaban.

```
gcx                Picker de configuraciones (cuenta + proyecto)
gcx p [-r]         Picker de proyectos de la cuenta activa (caché; -r refresca desde la API)
gcx use <config>   Activa una configuración por nombre
gcx who            Config, cuenta y proyecto activos
gcx adc            Emite y guarda las ADC de la cuenta activa (interactivo, 1 vez por cuenta)
gcx -h             Hoja de referencia completa, con las configs listadas en vivo
```

El dispatcher acepta además `project` como sinónimo de `p`, y `--help`/`help` de `-h`. Los aliases viven en `zshrc` (búscalos con `grep -n 'gcx use' zshrc`, no por número de línea: se mueven): `gcpers`, `gcit`, `gcfact`, `gckel` (todos delegan en `gcx use`) y `gcwho`.

- **Principio de diseño, no negociable**: ningún mensaje de **estado** hardcodea cuenta ni proyecto — todo se lee de `gcloud` en tiempo real. Es la causa raíz del defecto original. La única excepción es la sección ALIASES de `gcx -h`, que es documentación estática. Si añades un mensaje, léelo de `gcloud`, nunca de una constante.
- **Se llama `gcx`, no `gcp`**: `gcp` es el `cp` de GNU que instala Homebrew coreutils (`/usr/local/bin/gcp`). El archivo `gcp.zsh`, los helpers `_gcp_*`, la variable `GCP_CACHE_DIR` y la caché `~/.cache/gcp` sí conservan el prefijo `gcp` a propósito: nombran el dominio (Google Cloud Platform), no el comando. No los "unifiques".
- **Trampa de `gcloud config configurations list`**: hay que usar `properties.core.account` y `properties.core.project`. Las formas cortas `account`/`project` devuelven **cadena vacía sin dar error** — el picker sale con columnas en blanco y ningún test unitario lo detecta.
- **Caché por cuenta, no por config**: `~/.cache/gcp/projects-<cuenta-sanitizada>.list`. Dos configs de la misma cuenta comparten archivo. Filtra los proyectos `^sys-` (autogenerados por Apps Script). Escritura atómica vía temporal + `mv`; si la API falla y hay caché previa, se conserva y se avisa.
- **ADC por cuenta**: `gcloud config configurations activate` no toca las Application Default Credentials, así que `gcx use` instala la copia guardada en `~/.config/gcloud/adc/<cuenta>.json` (700/600, fuera del repo y de la caché) y parchea `quota_project_id` con `jq` según el proyecto de la config — el quota es de la config, no de la cuenta: itproject y kelova comparten ADC pero no quota. `gcx adc` emite y guarda (interactivo, una vez por cuenta). `gcx who` muestra el quota de la ADC viva y avisa en desajuste. Sin `jq` degradan a no-op el parche del quota y su lectura en `who`; el intercambio de la credencial en sí no depende de `jq`. Spec: `docs/superpowers/specs/2026-08-24-gcx-adc-design.md`.
- **`_gcp_config_table` es fuente única** de la tabla de configuraciones: la usan el picker y `gcx -h`. No dupliques su bloque `awk`.
- **Dependencia de `column`**: en Debian/Ubuntu viene en `bsdextrautils`, ya incluido en el bloque apt de `install.sh`. Sin él, los pickers y `gcx -h` fallan en los presets `--vps` y `--container`.
- **Tests**: `config/zsh/gcp.test.zsh`, con arnés propio (`assert_eq`, `assert_contains`). Corren **sin gcloud instalado** — los que necesitan `gcloud` o `fzf` usan stubs eliminados con `unfunction` al cerrar su bloque. Mantén esa propiedad: la suite debe pasar en un contenedor sin SDK.

### zshrc load order

1. PATH setup (fzf bin and `~/.local/bin` prioritized to avoid version conflicts)
2. OS-specific PATHs (macOS: Homebrew, jenv, Android, Go; Linux: `~/.local/go`)
3. Tool init: `starship`, `direnv`
4. Lazy-loaded: `gcloud`/`gsutil`/`bq` (deferred until first call via the shared `_gcloud_lazy_load` helper — do not pass the caller's args to it), `fnm` (Node version manager)
5. `source config/zsh/gcp.zsh` — defines `gcx` and its `_gcp_*` helpers. Pure definitions, no gcloud calls at load time, so non-interactive shells and machines without the SDK are unaffected.
6. Plugins: `zsh-autosuggestions`, `zsh-syntax-highlighting` (searched across `/usr/share`, `/usr/local/share`, `/opt/homebrew/share`)
7. FZF keybindings (version-guarded: requires ≥0.48 for `fzf --zsh`)
8. Aliases and functions (`t` tmux sessionizer, `sp`/`ssh-pick`, GCP aliases delegating to `gcx use`)
9. `zoxide init` (must be last)
10. Local overrides: `~/.zshrc.local` (not synced — host-specific config)

### Neovim config (`config/nvim/`)

Entry: `init.lua` → loads `config.lazy`, `config.options`, `config.keymaps`, `config.autocmds`.

Plugin files in `lua/plugins/`:
- `lsp.lua` — Mason + mason-lspconfig + nvim-lspconfig (nvim 0.11+ API via `vim.lsp.enable()`) + nvim-cmp. gopls and terraformls are macOS-only (gated by `vim.uv.os_uname().sysname == "Darwin"`). **También vive aquí el stack de formato y lint**, no en `editor.lua`: conform.nvim (format on save: `ruff_format`, goimports, gofmt, jq, `tofu_fmt`, stylua) y nvim-lint (`ruff`, yamllint, shellcheck, tflint). El formateador de HCL es **`tofu_fmt`, no `terraform_fmt`**: el binario que declara el repo es `tofu` (ver la sección de IaC). `terraformls` sigue siendo el LSP —parsea HCL igual y OpenTofu es drop-in— pero al no encontrar el ejecutable `terraform` degrada a análisis sintáctico y pierde `validate`; es una limitación conocida y aceptada, no un síntoma de instalación rota.
- `editor.lua` — solo mini.pairs, mini.surround y mini.comment
- `telescope.lua` — fuzzy finder
- `treesitter.lua` — syntax highlighting
- `git.lua` — gitsigns + vim-fugitive
- `oil.lua` — file explorer (open with `-`)
- `navigation.lua` — vim-tmux-navigator: `C-h/j/k/l` saltan entre splits de nvim y paneles de tmux. Fuera de tmux degrada a `<C-w>hjkl`, así que funciona igual en una caja sin multiplexor.
- `which-key.lua` — keybinding popup on `<Space>`
- `ui.lua`, `colorscheme.lua` — lualine, Catppuccin Mocha theme

Leader key: `<Space>`. Key LSP bindings active on `LspAttach`: `gd` (definition), `gr` (references), `K` (hover), `<Leader>ca` (code action), `<Leader>rn` (rename).

### Tmux (`tmux.conf`)

Prefix remapped to `C-a`. Key bindings:
- `|` / `-` — split horizontally/vertically (preserves cwd)
- `C-h/j/k/l` — navigate panes *and* nvim splits without prefix (vim-tmux-navigator)
- `M-h/j/k/l` — navigate panes without prefix; fallback puro de tmux, ignora si el pane corre nvim
- `M-1..5` — jump to window by number
- `Prefix + r` — reload config
- `Prefix + C-l` — clear screen (el `C-l` suelto ahora lo consume el navigator)
- Copy mode vi-style; clipboard auto-detected (pbcopy on Mac, xclip/xsel on Linux)

Plugins via TPM: tmux-sensible, tmux-resurrect, tmux-continuum (auto-save every 15min, auto-restore on start), tmux-yank, vim-tmux-navigator.

**Las dos mitades del navigator van juntas**: el plugin de TPM en `tmux.conf` y `config/nvim/lua/plugins/navigation.lua`. Si tocas una, toca la otra — con solo el lado tmux, `C-hjkl` dentro de nvim se traga las teclas y no navega. Y no redeclares `C-hjkl` en `config/nvim/lua/config/keymaps.lua`: ese archivo se carga después de `config.lazy` y pisaría los stubs de lazy, dejando el plugin sin cargar nunca.

### Language environment management

| Language | Tool | Notes |
|---|---|---|
| Node.js | `fnm` | Reads `.nvmrc` / `.node-version` per project. Init via `eval "$(fnm env --use-on-cd --shell zsh)"` |
| Python | `uv` | Replaces pip/virtualenv/pyenv. Use `uv venv` + `uv pip install` per project |
| Go | `GOPATH=$HOME/go` | Managed via `go.mod`; gopls LSP on macOS |
| Java | `jenv` + `openjdk@17` | Add `.java-version` file per project |

### `scripts/` y documentos sueltos

Lo que no cuelga de `install.sh` y solo se descubre con un `ls`:

| Archivo | Qué es |
|---|---|
| `scripts/changelog.sh` | Regenera `CHANGELOG.md` desde el historial: merge commits si la feature ya está en `main`, `origin/main..HEAD` si sigue en rama. `--check` no escribe y sale 1 si difiere — es lo que corre el CI |
| `scripts/changelog.test.sh` | Tests de `base_ref`. Monta repos desechables con su propio origin bare; no toca el repo real ni la red |
| `scripts/dependabot-listo.sh` | `<PR>` — deja una PR de Dependabot lista para mergear: le integra `main` y le añade el commit de CHANGELOG. Worktree temporal, sin `--force`, no mergea |
| `scripts/dependabot-listo.test.sh` | Tests del anterior, con un `gh` falso en el PATH y repos desechables |
| `scripts/github-topics-manager.sh` | Pone topics a un repo de GitHub vía `gh api`. `-l` lista repos, `-v <repo>` muestra los topics actuales |
| `scripts/github-topics-manager.README.md` | Manual del anterior: reglas de validación de GitHub y catálogos de topics sugeridos por categoría |
| `README.md` | La portada para quien llega de GitHub: qué es, cómo instalar, presets y qué lo hace distinto. **Corto a propósito**; el detalle va en `GUIA.md`. Sin recuentos de herramientas ni de tests: se desfasan |
| `GUIA.md` | La guía completa que antes era el README: plugins, SSH, terminales, Claude Code, symlinks, WSL, seguridad y FAQ. Si cambias lo que instala el repo, revisa que lo que dice siga siendo cierto |
| `CHEAT_CODES.md` | Chuleta personal de ~480 líneas: atajos y aliases de shell, nvim, k8s, terraform, cloud CLIs, seguridad y tmux. Documentación pura, ningún programa la lee |
| `VIM_GUIA.md` | Notas del `vimrc` de respaldo, para cajas sin nvim |

**El nivel de shellcheck es `info`, no `warning` — no lo bajes.** Una variable mal escrita es SC2153, que shellcheck clasifica como *info*, así que a nivel `warning` pasaba entera: `github-topics-manager.sh` vivió así desde su primer commit, leyendo `VALID_TOPIPS` donde el array era `VALID_TOPICS`, mandando `{"names":[""]}` a la API con el CI en verde. `ci.yml` y `.githooks/pre-commit` corren ahora `-S info`, así que ese fallo aborta el commit en vez de llegar a producción.

El único ruido que añade `info` es SC2016 —comillas simples que no expanden— y está desactivado en los dos únicos sitios donde es correcto: `scripts/changelog.sh` a nivel de archivo, porque no hace más que emitir markdown con backticks literales, y `.githooks/hooks.test.sh`, donde el `printf` escribe un stub cuyas variables las expande el stub, no el test. **Si te sale un SC2016 nuevo, mira si es real antes de copiar el `disable`**: la mayoría de las veces sí querías expandir.

**Una suite que monta repos de git se limpia antes el entorno, y `pre-push` se lo limpia a todas.** Cuando un push sale de un worktree enlazado, git exporta `GIT_DIR` al hook, y con él puesto el `git init` de una suite no crea un repo desechable: reconfigura el real. Pasó con `dependabot-listo.sh`, que empuja desde un worktree: el repo quedó con `core.bare=true` y `core.hooksPath=/dev/null`, `main` en un commit de prueba y una rama de prueba publicada en GitHub. Desde el checkout principal git no exporta `GIT_DIR`, así que el fallo es invisible hasta que alguien usa un worktree. `run_suites` lanza cada suite con `sin_entorno_git`, y las suites que hacen `git init` empiezan con el mismo `unset` sobre `git rev-parse --local-env-vars`; `hooks.test.sh` falla si una suite nueva crea repos sin esa guarda.

**El hook y el CI tienen que invocar shellcheck igual, `-x` incluido.** `.githooks/pre-commit` analiza archivo por archivo y `ci.yml` los pasa todos en una invocación, y esa diferencia es invisible a nivel `warning` pero no a nivel `info`: un `. lib.sh` cuyo destino no va como input es SC1091, de nivel info. Con el hook sin `-x` los commits fallaban contra un CI verde — el peor reparto posible, porque el que rompe no es el que se entera. Ambos llevan ahora `-x`, que hace que shellcheck siga los `# shellcheck source=` de las cabeceras. Hay dos tests en `hooks.test.sh` que fijan el nivel y el `-x`; si cambias la invocación, fallan.

## Key conventions

- **Brewfile/Brewfile.{cloud,k8s,gui} are macOS-only** — never add Linux-specific packages here; add them to the apt block or the binary download section in `install.sh` section 6b. New macOS packages: classify into the right Brewfile split — base for always-needed, `.cloud` for IaC/cloud CLIs, `.k8s` for kubernetes/containers, `.gui` for Mac apps + VSCode extensions.
- **`pinentry-mac` in Security section** — macOS-only, intentional, fine since Brewfile is macOS-only.
- **El motor de IaC es OpenTofu (`tofu`) y es el mismo en las dos plataformas.** No lo desdobles. Hasta 2026-08-09 macOS instalaba `hashicorp/tap/terraform` y Linux instalaba `tofu`, y esa asimetría se filtró a tres sitios que nadie mira juntos: `lib/verify.sh` comprobaba `tofu`, así que su resumen final decía ❌ en **todos** los Macs para siempre; `lib/menu.sh` prometía terraform al activar cloud, falso en Linux; y conform llamaba a `terraform_fmt`, que daba ENOENT en cada `.tf` de Linux. Es la misma clase de fallo que ruff, yamllint y tflint ya habían dado: **una herramienta que un editor invoca pero que ningún instalador declara para esa plataforma**. Si añades tooling de IaC, decláralo en `Brewfile.cloud` *y* en `lib/binaries.sh`, y comprueba que aparece en la lista de `lib/verify.sh`. Un ❌ permanente en el resumen es peor que ninguno: entrena a ignorarlo.
- **El daemon de contenedores en macOS es `colima` y no arranca solo.** Si `docker` responde `Cannot connect to the Docker daemon`, no está roto: la VM está parada. `colima start` la levanta (`colima status` para verla, `brew services start colima` para que arranque al login). La fórmula `docker` del `Brewfile.k8s` es solo el cliente; durante un tiempo estuvo declarada sin ningún runtime detrás y `docker run` fallaba en una máquina que parecía tenerlo todo. **En Linux no hay equivalente y es deliberado**: el daemon es nativo, y en un nodo k8s o un VPS lo pone el aprovisionamiento o se usa containerd — instalarlo desde estos dotfiles chocaría con eso.
- **`~/.zshrc.local`** — for machine-specific config that should not be committed (tokens, host-specific aliases, etc.).
- **Consistent theme** — Catppuccin Mocha across nvim, tmux status bar, starship, and git delta. Keep new UI additions on this theme.
- **`jenv` + `openjdk@17`** — only the pinned version is in Brewfile. Add explicit `openjdk@XX` entries if additional Java versions are needed; do not use the unversioned `openjdk` formula.
- **Nerd Font por plataforma** — macOS/Linux usan **Hack** (`Brewfile` instala `font-hack-nerd-font`); WSL2 usa **JetBrainsMono**, porque ahí renderiza Windows y es lo que instala `install-fonts-windows.ps1`. `wezterm.lua` elige con `font_with_fallback` según `target_triple`; `config/iterm2/dotfiles.json` y la cabecera de `starship.toml` son macOS-only y fijan Hack. Si cambias la fuente de un lado, cambia también el `.ps1` o el Brewfile del otro. Si un terminal muestra `?` en vez de iconos, la causa es siempre la fuente del perfil, no la locale ni `eza`.
- **El perfil de iTerm2 usa el nombre PostScript de la fuente**, no el visible: `"HackNFM-Regular 14"`, no `"Hack Nerd Font Mono 14"`. Con el nombre visible iTerm cae en silencio a la fuente por defecto y vuelven los `?`. Sácalo de la tabla `name` del `.ttf` (record 6), no lo adivines. iTerm tampoco deja marcar un dynamic profile como predeterminado desde el JSON: es un paso manual una vez por máquina.
- **El perfil dinámico de iTerm lleva `"Rewritable": false` y tiene que seguir así.** Con `true`, iTerm escribe los cambios de la UI de vuelta en el archivo —a través del symlink, o sea, en el repo— y lo hizo dejándolo en cuatro claves, sin fuente ni colores. Si el diff de `config/iterm2/dotfiles.json` aparece de la nada, es esto: `git restore`, no commit.
- **La integración de iTerm con Claude Code reemplaza el symlink `~/.claude/settings.json` por un archivo normal** al instalar sus hooks de `cc-status`. Desde ese momento la máquina y el repo divergen en silencio, y cualquier sesión de Claude que escriba en settings (el bloque `autoMode` de otro proyecto, por ejemplo) lo hace en el global. Comprueba con `readlink ~/.claude/settings.json`; si no apunta al repo, vuelve a enlazar: los hooks de `cc-status` ya están versionados con guarda (`[ -x ] && exec`), así que no se pierde nada. **El repo es público**: nada específico de otro proyecto va en `config/claude/settings.json`.
- **`shellcheck` no vale para zsh** — está instalado (lo usa nvim-lint para `.sh`), pero no soporta zsh. Para `zshrc` y `config/zsh/*.zsh` usa `zsh -n`.
- **`zsh -n` tampoco detecta las colisiones alias/función, y son las que más duelen.** `zsh -n zshrc` valida el archivo *en el vacío*; lo que rompe es el **estado de la sesión que lo carga**. Si esa sesión ya tiene un alias con el nombre de una función que el zshrc define, zsh expande el alias al parsear la definición, falla con `defining function based on alias` y **aborta el parseo del archivo entero**: se pierde en silencio todo lo que venga después. Pasó con `dots` —que fue alias antes de ser función— y se llevaba por delante zoxide, el sessionizer `t`, `sp`, el wrapper `ssh()` y los aliases de kubectl, con dos líneas de error como único síntoma. La defensa es un `unalias <nombre> 2>/dev/null` justo antes de la definición; **si conviertes un alias en función, ponlo, porque toda sesión ya abierta y todo snapshot de shell cacheado siguen teniendo el alias**. Lo cubre `config/zsh/zshrc.test.zsh`, que sourcea la región real extraída del `zshrc` — no la evalúa: `eval` parsea la cadena entera de una vez y el test fallaría contra un zshrc correcto.
- **Estado leído, nunca hardcodeado** — cualquier comando que reporte estado de una herramienta externa (cuenta de gcloud, contexto de kubectl, etc.) debe leerlo de la herramienta, no repetirlo en un `echo`. Los aliases de GCP se desincronizaron precisamente así; ver la sección `gcx`.
- **Para saber si una herramienta está instalada, pregúntaselo a una zsh de login** — `zsh -lic 'command -v X'`, no un `command -v X` suelto. Las tool calls de agente corren sobre un snapshot de shell que no reproduce el PATH de `zshrc`: le falta el `sbin` de Homebrew, así que `mtr` —que vive en `/usr/local/sbin`— parece ausente cuando está perfectamente instalado. Un inventario hecho desde el snapshot reporta falsos ausentes y lleva a "arreglar" lo que no está roto.
