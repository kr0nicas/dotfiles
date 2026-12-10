# Changelog

Generado por `scripts/changelog.sh` desde el historial de git.
No lo edites a mano: el CI regenera y compara.

## 2026-12-10 · fix/zsh-wsl-windows-path

### Fixes

- **zshrc**: añadir los binarios de windows al path en wsl (`e66d64b`)

## 2026-12-09 · chore/web-tsconfig-next-16-5

### Mantenimiento

- **web**: aceptar los cambios que next 16.5 hace en tsconfig (`da246cb`)

## 2026-12-09 · fix/web-source-map-js

### Fixes

- **web**: subir source-map-js a 1.3.0 por GHSA-68fv-2mgg-jv7q (`b49b1c5`)

## 2026-12-09 · fix/repo-post-merge-ejecutable

### Fixes

- **repo**: versionar post-merge como ejecutable (`49e281b`)

## 2026-12-09 · dependabot/npm_and_yarn/web/web-3c2c302673

### Mantenimiento

- **deps**: bump next from 16.4.6 to 16.5.0 in /web in the web group (`cee5ded`)

## 2026-12-09 · dependabot/github_actions/actions/setup-node-7.2.0

### Mantenimiento

- **deps**: bump actions/setup-node from 7.1.0 to 7.2.0 (`c2d8b7c`)

## 2026-12-09 · feat/claude-guard-homelab

### Features

- **claude**: cargar el guardarraíl de server-admin en toda sesión (`4210c13`)

## 2026-12-09 · fix/lib-log-sin-escapes

### Fixes

- **lib**: imprimir los mensajes del instalador sin interpretar escapes (`888438f`)

## 2026-12-09 · chore/claude-autocompact-por-modelo

### Mantenimiento

- **claude**: versionar autocompactWindow por modelo y tui fullscreen (`d329914`)

## 2026-12-09 · feat/herdr-multi

### Features

- **herdr**: importar el layout claude-usage de PostHog tal cual (`be0755e`)
- **herdr**: adaptar claude-usage a varias máquinas y a Windows (`e886dc7`)
- **claude**: guardar los límites del plan para el panel de Herdr (`d30a034`)
- **herdr**: leer recursos y carga también en un Mac local (`c71a859`)
- **herdr**: sincronizar claude-usage y brutal-metrics sin fijar layout (`ee2ed54`)
- **repo**: aplicar config/herdr tras git pull también con .githooks (`217bc82`)
- **brew**: instalar PowerShell en macOS para el sync de Herdr (`bb1177e`)

## 2026-12-09 · fix/zshrc-gcloud-sdk-linux

### Fixes

- **zshrc**: añadir google-cloud-sdk/bin al path en linux si existe (`2052e2b`)

## 2026-12-09 · fix/repo-pipefail-grep-q

### Fixes

- **repo**: que el barrido de secretos no falle con archivos grandes (`58c796f`)

### CI

- **ci**: fijar shellcheck a v0.12.0 con sha256 (`fc3c005`)

## 2026-12-08 · feat/herdr-config

### Features

- **herdr**: versionar tema catppuccin, fuente y layout kr0nicas (`01f123b`)
- **herdr**: añadir panel de recursos a la sidebar (`6a4cd62`)
- **herdr**: añadir pestañas de nube, pr y máquinas, lanzador y visor md (`b77e9d0`)
- **herdr**: aplicar la config de herdr tras git pull (`75c3bca`)

### Fixes

- **herdr**: arrancar el muestreador de recursos sin muestra previa (`bb8949d`)
- **herdr**: forzar lf en los scripts de bash de config/herdr (`9307f50`)
- **herdr**: forzar lf en todo config/herdr (`6fe0338`)
- **herdr**: comparar y copiar en lf en sync-herdr (`32e682d`)

## 2026-12-07 · feat/lib-starship-checksum

### Features

- **lib**: instalar starship desde su release con checksum (`87b74e7`)

## 2026-12-04 · dependabot/npm_and_yarn/web/web-a9d9e4ecc6

### Mantenimiento

- **deps**: bump the web group across 1 directory with 9 updates (`e583da3`)

## 2026-12-04 · docs/repo-portada

### Documentación

- **repo**: acortar el README y mover el detalle a GUIA.md (`8450681`)

## 2026-11-27 · dependabot/github_actions/actions/setup-node-7.1.0

### Mantenimiento

- **deps**: bump actions/setup-node from 7.0.0 to 7.1.0 (`528d0f1`)

## 2026-11-27 · fix/repo-suites-sin-git-dir

### Fixes

- **repo**: quitar el entorno de git a las suites de pre-push (`9c3ac81`)

## 2026-11-27 · feat/scripts-dependabot-listo

### Features

- **scripts**: preparar PRs de dependabot con dependabot-listo.sh (`7a22f41`)

## 2026-11-27 · docs/claude-referencias-vigentes

### Documentación

- **claude**: apuntar a referencias que existen (`05565d3`)

## 2026-11-27 · chore/claude-tui-fullscreen

### Mantenimiento

- **claude**: fijar la interfaz a pantalla completa (`4d9618c`)

## 2026-11-27 · feat/claude-security-rules

### Features

- **claude**: reglas de revisión y seguridad adaptadas de ECC (`0906623`)
- **install**: enlazar config/claude/rules en ~/.claude/rules (`43d9039`)

## 2026-11-12 · perf/claude-statusline-una-llamada

### Rendimiento

- **claude**: statusline con una sola llamada a jq y a git (`0f9e3c0`)

## 2026-10-02 · fix/git-quitar-include-macos

### Fixes

- **git**: quitar include de un .gitconfig.macos que no existe (`eab2b69`)

## 2026-09-24 · chore/claude-sin-local-sembrado

### Mantenimiento

- **claude**: dejar de sembrar un settings.local.json que no se lee (`b86e3ce`)

## 2026-09-23 · fix/claude-iterm-hooks

### Fixes

- **claude**: versionar los hooks de iterm con guarda (`affe9eb`)

### Documentación

- **claude**: corregir la idea de un settings.local.json de usuario (`f8dd222`)

## 2026-09-23 · chore/claude-canal-latest

### Mantenimiento

- **claude**: usar el modelo por defecto en vez de fable-5 (`a35feb0`)
- **claude**: cambiar autoUpdatesChannel a latest (`a064ca9`)

## 2026-09-23 · docs/audit-recuentos

### Documentación

- **repo**: quitar recuentos que se desfasan e indexar gcx adc (`95176c4`)

## 2026-09-23 · ci/hardening

### Fixes

- **repo**: alinear los hooks con el ci y cerrar el bypass de revert (`e5f5711`)

### CI

- **ci**: fijar actions por sha y probar todos los presets en dry-run (`47d648b`)

### Mantenimiento

- **deps**: vigilar web/ con dependabot y parchear next y postcss (`0719a83`)

## 2026-09-23 · fix/zshrc-tmux

### Fixes

- **zshrc**: apuntar tf a tofu y arreglar gcb, venv y el historial (`1717711`)
- **tmux**: hacer que y copie al portapapeles sin depender de tmux-yank (`bfb82d0`)
- **git**: resolver gh por PATH en el credential helper (`7346191`)
- **nvim**: quitar las apis deprecadas de diagnostic y conform (`4622f36`)
- **iterm2**: declarar el perfil dinámico como no reescribible (`52233dc`)

## 2026-09-23 · fix/install-linux

### Fixes

- **lib**: arreglar nvim y apt en linux, que fallaban en silencio (`7a446af`)
- **lib**: verificar checksums y no abortar el instalador por la red (`8b1637b`)
- **lib**: no marcar como fallo lo que el preset no instala (`d934776`)

### Mantenimiento

- **web**: regenerar el catálogo con lo nuevo de linux (`e0a075d`)

## 2026-09-02 · chore/nvim-lockfile

### Mantenimiento

- **nvim**: actualizar lockfile de plugins (`e51221c`)

## 2026-09-02 · dependabot/github_actions/actions/setup-node-7

### Mantenimiento

- **deps**: bump actions/setup-node from 4 to 7 (`619fbab`)

## 2026-09-02 · dependabot/github_actions/actions/upload-pages-artifact-5

### Mantenimiento

- **deps**: bump actions/upload-pages-artifact from 3 to 5 (`cc56a2e`)

## 2026-09-02 · dependabot/github_actions/actions/deploy-pages-5

### Mantenimiento

- **deps**: bump actions/deploy-pages from 4 to 5 (`c36a286`)

## 2026-09-02 · chore/config-git-claude

### Mantenimiento

- **git**: delegar credenciales de github en gh (`c602c7c`)
- **claude**: fijar fable 5 y activar notificaciones push (`6ca19e5`)

## 2026-09-02 · fix/zsh-gcloud-sesion-y-lazy-load

### Fixes

- **zsh**: gcloud auto-contenido, guard en tests y gcx doctor (`1f0d2c5`)

## 2026-08-24 · feat/gcp-adc-switch

### Features

- **gcp**: añadir rutas del almacén de adc por cuenta (`dc123eb`)
- **gcp**: leer el quota project de la adc viva (`9496e8a`)
- **gcp**: avisar en gcx who cuando la adc no cuadra (`672b6ff`)
- **gcp**: escribir el almacén de adc con parche de quota (`0106db6`)
- **gcp**: instalar la adc guardada de la cuenta activa (`4c1fc7c`)
- **gcp**: cambiar las adc al cambiar de config con gcx use (`ff9eb07`)
- **gcp**: parchear el quota de la adc al saltar con gcx p (`af1fc20`)

### Documentación

- **gcp**: diseñar cambio de adc por cuenta en gcx (`01104b4`)
- **gcp**: planificar el cambio de adc por cuenta en gcx (`a66f904`)
- **gcp**: documentar el cambio de adc por cuenta en gcx (`6952b18`)
- **gcp**: precisar la degradación sin jq y el quota en gcx p (`c8f4046`)
- **gcp**: actualizar el recuento de tests a 91 (`49fa12b`)

## 2026-08-10 · fix/changelog-base-ref

### Fixes

- **scripts**: basar el CHANGELOG en origin/main y no en el main local (`64cacf1`)

## 2026-08-10 · feat/web-escaparate

### Features

- **web**: andamiar el escaparate con Next.js y Tailwind (`0617ff9`)
- **web**: extraer las herramientas de los Brewfiles (`8abbb32`)
- **web**: extraer las herramientas de lib/binaries.sh (`23281a4`)
- **web**: extraer los paquetes apt y los presets de install.sh (`4953bfe`)
- **web**: generar tools.generated.json desde las cuatro fuentes (`510567d`)
- **web**: guardia bidireccional del catalogo (`31156a9`)
- **web**: hero con terminal que se autoescribe (`b148876`)
- **web**: highlights y selector de presets (`b4199c0`)
- **web**: catalogo filtrable en /stack (`e034dac`)
- **web**: capturas, gcx, teaser del stack y footer (`39e1198`)

### Fixes

- **web**: ordenar el catalogo por comparacion ordinal (`7b4170b`)
- **web**: correr los tests por glob, no por directorio (`14c6ce9`)
- **web**: derivar del catalogo las cifras del meta description (`2326241`)
- **web**: corregir dos fichas con descripcion falsa (`3f7442c`)
- **web**: validar tambien la forma de cada ficha curada (`84c38ee`)
- **web**: contar las herramientas de un preset por plataforma (`6d8b8e8`)

### Refactors

- **web**: compartir el gating y leer los defaults de install.sh (`9002339`)

### Documentación

- **docs**: añadir spec del escaparate web (`6d12a39`)
- **docs**: plan de implementacion del escaparate web (`f0527d4`)
- **docs**: corregir los recuentos del paso final del plan (`425c8e9`)
- **docs**: corregir dos defectos del plan antes de ejecutarlo (`10d8290`)
- **docs**: calibrar los suelos de la guardia al 75% del real (`b5dd18c`)
- **docs**: calibrar el suelo de packages.sh con el recuento real (`3720fdc`)
- **docs**: anadir la Task 4b al plan (`bc97fd9`)
- **docs**: corregir el return del fi anidado en el plan (`dbe564b`)
- **docs**: ordenar por comparacion ordinal, no por localeCompare (`0cdf4a3`)
- **docs**: documentar el escaparate web (`167967f`)
- **docs**: anotar en el plan lo que la implementacion corrigio (`ad53367`)

### CI

- **ci**: publicar el escaparate en GitHub Pages (`4751a11`)

### Mantenimiento

- **web**: ignorar la cache incremental de tsc (`159a98a`)

## 2026-08-10 · fix/fzf-pin-068

### Fixes

- **install**: subir el pin de fzf a 0.68.0 (`ed56706`)

## 2026-08-10 · feat/install-preset-agent

### Features

- **install**: añadir preset --agent (`74b32f5`)

### Refactors

- **lib**: partir phase_symlinks en un grupo por destino (`5f92a0b`)

### Documentación

- **docs**: diseñar el preset --agent y su decisión sobre apt (`c49ad3b`)
- **docs**: documentar el preset --agent en README y CLAUDE.md (`a28da19`)

## 2026-08-09 · fix/rtk-hook-sin-binario

### Fixes

- **claude**: versionar la config real y guardar el hook de rtk (`028d3d3`)
- **claude**: que statusline no trate $HOME como patron al recortar (`14b6c51`)

## 2026-08-09 · fix/zshrc-colision-alias-dots

### Fixes

- **zshrc**: que el alias viejo de dots no aborte el archivo entero (`d46e646`)

## 2026-08-09 · feat/unificar-opentofu-y-cerrar-huecos

### Features

- **brew**: unificar en OpenTofu el motor de IaC de las dos plataformas (`4b6ccd6`)

### Documentación

- indice de docs/ para no abrir 1.873 lineas a ciegas (`2902cc8`)

### CI

- subir shellcheck al nivel info, donde vive SC2153 (`a06fefe`)

### Mantenimiento

- **nvim**: registrar el bump de catppuccin del sync de lazy (`379d441`)

## 2026-08-09 · refactor/retirar-continue-y-nvm

### Refactors

- **bin**: retirar el wrapper cn de @continuedev/cli (`a56a245`)

### Documentación

- quitar cn de las tres guías que lo anunciaban (`ce75499`)

### Mantenimiento

- **repo**: dejar de lintear un archivo que ya no existe (`4aa118f`)

## 2026-08-09 · feat/runtime-de-contenedores

### Features

- **brew**: declarar colima, el runtime que le faltaba al CLI de docker (`a973fce`)

### Documentación

- **claude**: que un docker caído no parezca un docker roto (`06b6a2e`)

## 2026-08-09 · feat/deriva-de-paquetes

### Features

- **brew**: declarar cuatro paquetes que solo existían en esta máquina (`e9cb899`)
- **lib**: emparejar en Linux los cuatro paquetes recién declarados (`0cdceaf`)

### Documentación

- **claude**: renombrar la variable de arquitectura y completar la tabla (`5ff57a1`)

### CI

- verificar en Debian los cuatro paquetes recién emparejados (`e41aff3`)

## 2026-08-09 · fix/topics-manager-y-huecos-doc

### Fixes

- **scripts**: topics manager mandaba un topic vacío a la API (`2cf9fa1`)

### Documentación

- **claude**: mapear los directorios y scripts que solo salían con ls (`346e342`)

## 2026-08-09 · docs/trampas-de-tooling

### Documentación

- **claude**: documentar dos trampas de tooling que ya mordieron (`80de55d`)

## 2026-08-09 · fix/zoxide-sin-api-anonima

### Fixes

- **lib**: bajar zoxide sin depender de la API anónima de GitHub (`3e4344e`)

## 2026-08-09 · fix/docker-link-conflict

### Fixes

- **brew**: quitar el link: false que dejaba docker sin CLI (`324d422`)

## 2026-08-09 · feat/brew-trust-hint

### Features

- **lib**: traducir el rechazo de un tap no confiado (`a51cbab`)

## 2026-08-09 · fix/brewfiles-formulas-muertas

### Fixes

- **lib**: no dar por bueno un brew bundle que falla (`d0869c0`)
- **brew**: reemplazar las fórmulas que ya no existen en Homebrew (`80dca70`)

## 2026-08-09 · feat/red-diagnostico

### Features

- **brew**: añadir herramientas de red y diagnóstico en macOS (`285429d`)
- **lib**: instalar las herramientas de red y diagnóstico en Linux (`d306a53`)

### Documentación

- **claude**: documentar la cuarta convención de arquitectura (`09f103c`)

### CI

- verificar las herramientas de red en la instalación real (`5266007`)

## 2026-08-09 · docs/higiene-referencias

### Documentación

- **claude**: citar los aliases de gcx por nombre, no por línea (`bb7c24d`)
- **repo**: marcar como completados los planes y specs ya mergeados (`8f7316d`)

## 2026-08-09 · chore/limpieza-zshrc

### Fixes

- **zshrc**: poner Homebrew antes de /usr/local/bin y según arquitectura (`e2f624d`)
- **zshrc**: que `ga` use git add -A en vez de add por directorio (`77690b4`)

### Mantenimiento

- **zshrc**: quitar la línea muerta de completions de nvm (`56f1405`)

## 2026-08-08 · fix/ssh-extraccion-host

### Fixes

- **zshrc**: resolver el destino real de ssh, no el último argumento (`c6c1f88`)

## 2026-08-08 · ci/smoke-instalacion-real

### Features

- **lib**: autenticar contra la API de GitHub si hay token en el entorno (`ebd9c89`)

### Fixes

- **lib**: no depender de wget ni gpg sin instalarlos (`ffde759`)

### CI

- **ci**: instalar de verdad en un Debian mínimo y verificar el resultado (`b0ab18d`)

## 2026-08-08 · feat/linters-linux

### Features

- **lib**: instalar shellcheck, tflint y yamllint en Linux (`eeee3c5`)

## 2026-08-08 · fix/gh-api-asset-parsing

### Fixes

- **lib**: parsear los assets de GitHub sin depender del formato del JSON (`836da34`)

## 2026-08-08 · feat/claude-md-global

### Features

- **claude**: añadir CLAUDE.md global de usuario (`d015913`)

## 2026-08-08 · feat/verify-ruff

### Features

- **lib**: verificar ruff en el resumen de instalación (`d1dd1cf`)

## 2026-08-08 · docs/claude-md-nvim-ruff

### Documentación

- **nvim**: corregir dónde viven conform y nvim-lint (`17d9b30`)

## 2026-08-08 · feat/nvim-ruff

### Features

- **nvim**: usar ruff como linter y formateador de python (`a693db6`)
- **brew**: cambiar black por ruff (`c455391`)
- **lib**: instalar ruff en linux con checksum verificado (`d3cf851`)

### Fixes

- **lib**: usar ARCH_TYPE para delta y dust en linux arm (`371d388`)

### Documentación

- **nvim**: diseñar la migración de flake8+black a ruff (`7a095ee`)
- **nvim**: planificar la implementación de ruff (`34f42f5`)
- **nvim**: corregir el set de reglas por defecto de ruff (`c187683`)

## 2026-08-08 · chore/nvim-lockfile

### Fixes

- **nvim**: fijar el tema de lualine a catppuccin-mocha (`5333e97`)

### Mantenimiento

- **nvim**: actualizar lockfile de lazy (`e236022`)

## 2026-08-08 · feat/tmux-nvim-navigator

### Features

- **tmux**: navegar entre paneles y splits de nvim con C-hjkl (`be52824`)

## 2026-08-08 · dependabot/github_actions/actions/checkout-7

### Mantenimiento

- **deps**: bump actions/checkout from 5 to 7 (`b484a9f`)

## 2026-08-08 · fix/scopes-deps

### Fixes

- **repo**: añadir el ámbito deps para dependabot (`b51ec8e`)

## 2026-08-08 · feat/terminal-iterm2-fuentes

### Features

- **iterm2**: perfil dinámico SRE 2026 con Hack Nerd Font Mono (`4722a4d`)
- **wezterm**: elegir la Nerd Font según el target_triple (`1c3d52e`)

### Fixes

- **starship**: aplicar la sustitución de ~/dotfiles con truncate_to_repo (`02d4413`)

### Documentación

- documentar el perfil de iTerm2 y la fuente por plataforma (`99f4271`)

## 2026-08-08 · chore(repo): probar la protección del servidor

- (`b0f7f24`)

## 2026-08-08 · chore/arnes-trazabilidad

### Features

- **repo**: base del arnés de hooks con su suite de tests (`64bf677`)
- **repo**: validar el mensaje de commit en commit-msg (`cbd503b`)
- **repo**: lint de lo staged en pre-commit (`a70d7c0`)
- **repo**: barrido de secretos en pre-commit (`8fc6c84`)
- **repo**: guardia de main y suites en pre-push (`312f8c9`)
- **install**: activar los hooks del repo con phase_repo (`be75307`)
- **scripts**: generar CHANGELOG.md desde el historial (`9c5628c`)

### Fixes

- **docs**: cerrar el agujero de nombres con espacios en el plan (`5065f5c`)
- **docs**: exigir llaves en las comillas angulares del plan (`965aa64`)
- **docs**: anclar el chequeo de mayúscula al asunto en el plan (`9a3213f`)
- **repo**: anclar el chequeo de mayúscula al asunto del commit (`5d352b0`)
- **docs**: que un comentario no parezca directiva de shellcheck (`2aa0875`)
- **docs**: analizar los scripts que no son install.sh ni lib/ (`49c4846`)
- **repo**: analizar los scripts que no son install.sh ni lib/ (`b4f5e1a`)
- **docs**: que el stub de shellcheck registre sus argumentos (`7a0e128`)
- **docs**: corregir la cuenta de tests de la Task 3 en cascada (`7474039`)
- **docs**: usar ${f##*/} en vez de basename en el barrido de secretos (`ecde031`)
- **docs**: que el barrido de secretos falle cerrado sin grep (`5e33751`)
- **repo**: que el barrido de secretos falle cerrado sin grep (`dfebebe`)
- **docs**: comprobar hook por hook en phase_repo en vez de chmod || true (`9b007ec`)
- **install**: comprobar hook por hook en vez de chmod con || true (`936446e`)
- **docs**: excluir del CHANGELOG los commits que solo lo tocan (`0b7516c`)
- **docs**: declarar excluidos como local en emite_rango (`9de6b46`)
- **scripts**: excluir del CHANGELOG los commits que solo lo tocan (`5eb8ee7`)
- **ci**: usar un fetch válido en commit-lint (`6acb671`)
- **docs**: checkout por rama en changelog-drift (`e2999fe`)
- **ci**: checkout por rama en changelog-drift (`7de68a4`)
- **docs**: limpiar las marcas del iconv de BSD al derivar la rama (`b5ef0e9`)
- **repo**: pre-push protege la ref remota, no la local (`f7bc3e7`)
- **repo**: scan_secrets lee el índice, no el disco (`4ac7764`)
- **scripts**: changelog agrupa build y no pierde reverts (`9970ceb`)
- **zshrc**: dots regenera CHANGELOG y reporta commit fallido (`fd468cf`)
- **repo**: que Merge* no sea un bypass total de commit-msg (`5e05498`)
- **ci**: checkout por rama también en commit-lint (`790a1f9`)

### Refactors

- **zshrc**: dots pasa de alias a función con rama y PR (`be30e93`)

### Documentación

- **repo**: spec del arnés de reglas y trazabilidad (`bee98c4`)
- **repo**: plan de implementación del arnés de trazabilidad (`bad816a`)
- **repo**: retirar assert_fails del plan, ningún task lo usa (`7d77531`)
- **repo**: documentar el arnés y el flujo obligatorio (`a9795bc`)
- **repo**: documentar lib/repo.sh en CLAUDE.md y README.md (`75117fa`)

### Tests

- **repo**: que el stub de shellcheck registre qué archivo recibe (`aef38af`)
- **repo**: extraer el bucle de pre-push para poder probarlo (`dcd01d7`)

### CI

- validar mensajes y CHANGELOG en CI, y plantilla de PR (`ef42f3a`)
- **repo**: analizar .githooks/ y fijar locale del commit-lint (`b74dc36`)

## 2026-08-08 · refactor(install): partir el instalador en orquestador + lib/ por fases

- (`f70301a`)

## 2026-08-08 · docs(readme): sección gcx y postura de integridad al día

- (`636e8cb`)

## 2026-08-08 · feat(install): verificar checksums de los binarios de GitHub Releases

- (`f38c049`)

## 2026-08-08 · chore: limpiar la raíz y hacer real el fallback de vim

- (`99da500`)

## 2026-08-08 · fix(zshrc): quitar alias que rompían du/top y la ruta absoluta de opencode

- (`b3c90d0`)

## 2026-08-08 · ci: añadir workflow de lint y tests, arreglar dependabot

- (`9df95ce`)

## 2026-08-08 · docs(claude): documentar gcx, orden de carga de zshrc y convenciones de zsh

- (`858684e`)

## 2026-08-08 · fix(gcp): aplica correcciones de la revisión final de gcx

- (`de33b90`)

## 2026-08-08 · fix(zshrc): lazy-load de gsutil/bq sin ejecutar gcloud con argumentos ajenos

- (`5eab862`)

## 2026-08-08 · feat(gcp): referencia en gcx -h, aliases corregidos y cheatsheet

- (`70cbbbd`)

## 2026-08-08 · refactor(zsh): renombrar comando gcp a gcx

- (`72e7193`)

## 2026-08-08 · docs(gcp): renombrar el comando publico a gcx (colision con GNU cp de coreutils)

- (`81ae108`)

## 2026-08-08 · feat(gcp): picker de configuraciones y dispatcher gcp

- (`0299bd0`)

## 2026-08-08 · fix(gcp): escritura atómica y temporales únicos en _gcp_refresh_cache

- (`410ed87`)

## 2026-08-08 · feat(gcp): caché por cuenta y picker de proyectos

- (`da2ec52`)

## 2026-08-08 · fix(gcp): distinguir fallo de gcloud de config inexistente en gcp use

- (`6168848`)

## 2026-08-08 · feat(gcp): lectura de estado y activación de configuraciones

- (`7eaa6d3`)

## 2026-08-08 · feat(gcp): helpers de caché y filtrado con tests

- (`d048f4a`)

## 2026-08-08 · docs(gcp): extraer _gcp_config_table para no duplicar el bloque awk

- (`7e328e9`)

## 2026-08-08 · docs(gcp): spec y plan del switcher de cuentas/proyectos GCP

- (`79ec020`)

## 2026-07-25 · Update dots: 2026-07-24

- (`c2f35e7`)

## 2026-07-02 · feat(claude): add skipWorkflowUsageWarning and clean settings template

- (`12a12f9`)

## 2026-06-02 · docs(scripts): añadir README para GitHub Topics Manager

- (`cec2789`)

## 2026-06-02 · feat(scripts): añadir GitHub Topics Manager

- (`07ca80d`)

## 2026-06-02 · docs(repository): actualizar reporte - topics completados vía GitHub API

- (`189a41f`)

## 2026-06-02 · docs(repository): añadir reporte de gestión de repositorios GitHub

- (`93d825b`)

## 2026-06-02 · chore(security): add Dependabot configuration for dotfiles

- (`6c72075`)

## 2026-05-29 · chore(nvim): actualizar lazy-lock (18 plugins)

- (`8f98de7`)

## 2026-05-29 · feat(install): banner kr0nicas, menu de perfiles y deteccion de update

- (`fb2c7c5`)

## 2026-05-29 · feat(install): instalacion modular con flags --minimal/--no-{cloud,k8s,gui} (#4)

- (`edf00f3`)

## 2026-05-29 · feat: backup automatico en safe_link + docs (plataformas, FAQ, refs) (#3)

- (`b83b604`)

## 2026-05-29 · fix(install): atender items low/medium de auditoria (#2)

- (`52290ec`)

## 2026-05-29 · fix(install): cerrar hallazgos critical y high de auditoria (#1)

- (`2a8122a`)

## 2026-05-29 · docs: rediseñar README con estilo industria + agregar LICENSE MIT

- (`f000219`)

## 2026-05-29 · docs(readme): documentar wezterm, claude code, ssh colors y scripts locales

- (`fc2bc1b`)

## 2026-05-29 · feat(claude): habilitar plugins oficiales (superpowers, frontend-design, code-review)

- (`e7ee5d6`)

## 2026-05-21 · feat(claude): statusline portable + overrides locales por máquina

- (`70530e2`)

## 2026-05-21 · feat(wezterm): symlink automático en Windows/WSL2 desde install.sh

- (`1d73a3b`)

## 2026-05-21 · feat(wezterm): agregar config cross-platform Mac+WSL2

- (`fd9a5f3`)

## 2026-05-21 · feat(ssh): colores de fondo por entorno en conexiones SSH

- (`4e7dd9c`)

## 2026-05-21 · feat(claude): agregar statusline script cross-platform

- (`7e01463`)

## 2026-05-16 · fix(claude): anclar Claude Code al build nativo (fuera de fnm/npm)

- (`2fa8560`)

## 2026-05-15 · Update dots: 2026-05-15

- (`374f172`)

## 2026-05-15 · Update dots: 2026-05-15

- (`f0a072a`)

## 2026-04-23 · fix(tmux): eliminar variables de shell inválidas en tmux.conf

- (`1e5d11c`)

## 2026-04-23 · feat(zshrc): agregar aliases GCP y credential helper

- (`4f7e714`)

## 2026-04-17 · chore(nvim): actualizar lazy-lock.json

- (`e4fc65d`)

## 2026-04-17 · feat(dotfiles): modernizar stack SRE 2026

- (`421ca8c`)

## 2026-04-17 · feat(nvim): migrar treesitter a API main (master archivado)

- (`18d89c3`)

## 2026-04-17 · fix: bugs de instalación + nvim config + Brewfile cleanup

- (`ef800f4`)

## 2026-04-10 · fix: resolver conflictos y limpiar rutas hardcodeadas de Linux

- (`70df094`)

## 2026-04-10 · fix(zshrc): merge opencode PATH y OpenClaw completions

- (`3cf1553`)

## 2026-04-10 · feat(zshrc): merge linux/WSL paths y fix opencode PATH

- (`970c851`)

## 2026-04-10 · fix(nvm): evitar errores ZLE en shells no-interactivas

- (`46261e5`)

## 2026-03-10 · Update dots: 2026-03-09

- (`80a10ec`)

## 2026-03-09 · Update dots: 2026-03-09

- (`630a1c9`)

## 2026-03-09 · Update dots: 2026-03-08

- (`08244fc`)

## 2026-03-07 · Update dots: 2026-03-06

- (`7c15e16`)

## 2026-03-07 · Update dots: 2026-03-06

- (`21fb69e`)

## 2026-03-05 · Update dots: 2026-03-05

- (`c364818`)

## 2026-03-05 · Update dots: 2026-03-05

- (`9ea01da`)

## 2026-03-05 · Update dots: 2026-03-04

- (`197dff2`)

## 2026-03-04 · Update dots: 2026-03-04

- (`5359299`)

## 2026-03-04 · Update dots: 2026-03-04

- (`d366b6d`)

## 2026-03-04 · Update dots: 2026-03-04

- (`993453b`)

## 2026-03-04 · Update dots: 2026-03-04

- (`37458b0`)

## 2026-03-04 · Update dots: 2026-03-04

- (`c080058`)

## 2026-03-04 · Update dots: 2026-03-04

- (`6c3a8ee`)

## 2026-03-04 · Update dots: 2026-03-04

- (`08d74a4`)

## 2026-03-04 · Update dots: 2026-03-04

- (`28133ff`)

## 2026-03-04 · Update dots: 2026-03-04

- (`96ea4cb`)

## 2026-03-04 · Update dots: 2026-03-04

- (`5d5582f`)

## 2026-03-04 · Update dots: 2026-03-03

- (`ea6cb89`)

## 2026-03-04 · SRE: Sync dotfiles (macOS) Tue Mar  3 23:13:16 CST 2026

- (`0afdf2d`)

## 2026-03-04 · Update dots: 2026-03-03

- (`2b3e241`)

## 2026-03-04 · Migrate to Neovim + add SRE tooling for 2026

- (`9c24644`)

## 2026-03-04 · Update dots: 2026-03-03

- (`c35513c`)

## 2026-03-04 · SRE: Sync dotfiles (Linux/Ubuntu) Tue Mar  3 09:47:47 PM CST 2026

- (`2ae4940`)

## 2026-03-04 · Update dots: 2026-03-03

- (`38b3c1e`)

## 2026-03-04 · SRE: Sync dotfiles (Linux/Ubuntu) Tue Mar  3 09:35:59 PM CST 2026

- (`37762d7`)

## 2026-03-04 · SRE: Sync dotfiles (macOS) Tue Mar  3 21:34:12 CST 2026

- (`fabf554`)

## 2026-02-27 · SRE: Sync dotfiles (macOS) Fri Feb 27 07:46:58 CST 2026

- (`1279bf6`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:43:21 AM CST 2026

- (`f207f73`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:39:51 AM CST 2026

- (`12de2ca`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:38:29 AM CST 2026

- (`cd341ec`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:27:08 AM CST 2026

- (`4edcf2e`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:25:00 AM CST 2026

- (`b3c9964`)

## 2026-02-27 · SRE: Sync dotfiles (Linux/Ubuntu) Fri Feb 27 07:23:47 AM CST 2026

- (`331b5f3`)

## 2026-02-27 · Update dots: Fri Feb 27 07:06:22 AM CST 2026

- (`df6b4d5`)

## 2026-02-27 · Update dots: Fri Feb 27 06:56:34 CST 2026

- (`35594b9`)

## 2026-02-27 · Update dots: Fri Feb 27 01:45:56 CST 2026

- (`6d4c8a7`)

## 2026-02-26 · Update dots: Thu Feb 26 17:20:32 CST 2026

- (`ad0f286`)

## 2026-02-26 · Update dots: Thu Feb 26 04:53:51 PM CST 2026

- (`42ba2ca`)

## 2026-02-26 · Update dots: Thu Feb 26 04:51:44 PM CST 2026

- (`e9e41f6`)

## 2026-02-26 · Update dots: Thu Feb 26 16:38:39 CST 2026

- (`95baaa1`)

## 2026-02-26 · Update dots: 2026-02-26

- (`0bfb045`)

## 2026-02-26 · Update dots: 2026-02-26

- (`1fd3776`)

## 2026-02-26 · Update dots: 2026-02-26

- (`f22512d`)

## 2026-02-26 · Update dots: 2026-02-26

- (`f09fb48`)

## 2026-02-26 · Update dots

- (`d1551f2`)

## 2026-02-26 · Update dots

- (`60d0132`)

## 2026-02-26 · Update dots

- (`8eb5ea6`)

## 2026-02-26 · Update dots

- (`4f375ed`)

## 2026-02-26 · Update dots: Thu Feb 26 15:32:30 CST 2026

- (`60f2436`)

## 2026-02-26 · Update dots: 2026-02-26

- (`18fda74`)

## 2026-02-26 · Update dots: 2026-02-26

- (`07e4a77`)

## 2026-02-26 · Update dots: 2026-02-26

- (`be7868d`)

## 2026-02-26 · Update dots: Thu Feb 26 15:02:28 CST 2026

- (`f750021`)

## 2026-02-26 · Update config 2026-02-26

- (`5ef64a6`)

## 2026-02-26 · Update config 2026-02-26

- (`3698c94`)

## 2026-02-26 · Update config 2026-02-26

- (`152c621`)

## 2026-02-26 · Update config 2026-02-26

- (`ee538d7`)

## 2026-02-26 · Update config 2026-02-26

- (`07d1ab5`)

## 2026-02-26 · Update config 2026-02-26

- (`37945b3`)

## 2026-02-26 · Update config 2026-02-26

- (`e317480`)

## 2026-02-26 · Update config 2026-02-26

- (`3a6defc`)

## 2026-02-26 · Upgrade to high-contrast Cyberpunk SRE palette

- (`9aebddb`)

## 2026-02-26 · Add batcat integration and FZF previewer

- (`d536115`)

## 2026-02-26 · Add batcat integration and FZF previewer

- (`39d0be2`)

## 2026-02-26 · Fix Starship palette syntax and clean config

- (`dff8d44`)

## 2026-02-26 · Fix Starship palette syntax and clean config

- (`5390bf6`)

## 2026-02-26 · Fix starship palette syntax and zoxide path

- (`cac2742`)

## 2026-02-26 · Add git configuration to dotfiles

- (`bd8576b`)

## 2026-02-26 · Add Python productivity aliases and custom Starship config

- (`8857874`)

## 2026-02-26 · Initial terminal setup: Zsh + Starship

- (`f7e1346`)
