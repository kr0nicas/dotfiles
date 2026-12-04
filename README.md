<div align="center">

# ⚡ Dotfiles SRE 2026

**Toda la caja, un comando.** Terminal, editor, cloud y Kubernetes reproducibles en macOS y Debian/Ubuntu.

[![CI](https://github.com/kr0nicas/dotfiles/actions/workflows/ci.yml/badge.svg)](https://github.com/kr0nicas/dotfiles/actions/workflows/ci.yml)
[![Platform](https://img.shields.io/badge/platform-macOS%20%7C%20Debian%20%7C%20WSL2-blue?style=flat-square)](GUIA.md#-plataformas-probadas)
[![Theme](https://img.shields.io/badge/theme-Catppuccin%20Mocha-cba6f7?style=flat-square)](#)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

[**🌐 Web y catálogo de herramientas**](https://kr0nicas.github.io/dotfiles/) · [**📖 Guía completa**](GUIA.md) · [**⌨️ Chuleta**](CHEAT_CODES.md)

</div>

<!--
  Capturas: descomentar cuando existan en web/public/screenshots/
  (lista y tamaños en web/public/screenshots/README.md).
<p align="center">
  <img src="web/public/screenshots/nvim.png" alt="Neovim con telescope, tema Catppuccin Mocha" width="49%">
  <img src="web/public/screenshots/tmux.png" alt="tmux con dos paneles y la barra de estado" width="49%">
</p>
-->

> 🇬🇧 **In English:** cross-platform dotfiles for SRE work (macOS + Debian/Ubuntu). One `./install.sh`
> with presets for VPS, containers, Kubernetes nodes and AI-agent boxes; binaries from GitHub Releases are
> checked against the release checksum when the project publishes one, and the installer itself is tested in CI on every PR.
> Docs are in Spanish.

## ⚡ Instalar

```bash
git clone https://github.com/kr0nicas/dotfiles.git ~/dotfiles
cd ~/dotfiles && ./install.sh --dry-run   # mira qué haría, sin tocar nada
./install.sh                              # menú interactivo
```

Si ya tienes un `.zshrc`, `.tmux.conf`, etc., se respalda como `<archivo>.bak.<fecha>` antes de enlazar el nuevo.

## 🎛️ Presets

Elige qué instalar según la máquina:

| Preset | Para | Qué instala |
|---|---|---|
| *(menú → Workstation)* | Tu equipo de trabajo | Todo: base + cloud + k8s + apps GUI |
| `--vps` | Un servidor | Base + cloud, sin k8s ni GUI |
| `--k8s-node` | Un nodo de Kubernetes | Base + cloud + k8s, sin GUI |
| `--container` | Una imagen de Docker | Solo base, ultra-minimal |
| `--minimal` | Cualquier caja | Solo base (`--no-cloud --no-k8s --no-gui`) |
| `--agent` | Una caja donde trabaja Claude Code | Herramientas, hooks de git y `~/.claude`; nada interactivo |

Se combinan con `--no-cloud`, `--no-k8s` y `--no-gui`. Todas las opciones: `./install.sh --help`.

## ✨ Qué lo hace distinto

- **Probado de verdad.** Cada PR corre una instalación real en un Debian mínimo, un dry-run de cada preset en Ubuntu, el completo y `--agent` en macOS, shellcheck a nivel `info` y suites de tests en bash, zsh y node.
- **Binarios verificados.** Lo que baja de GitHub Releases se compara con el checksum del propio release; si no coincide, la instalación se aborta. Si el proyecto no publica checksums, lo avisa por herramienta.
- **Cross-platform real.** macOS con Homebrew; Linux con apt y binarios en `~/.local/bin` sin sudo. No es un dotfiles de Mac con un `if` suelto.
- **Colores por entorno en SSH.** Al entrar a `prod-*` el terminal se pone rojo, `staging-*` naranja… para no confundir producción con desarrollo.
- **`gcx` para Google Cloud.** Cambia de cuenta, proyecto y credenciales ADC con pickers de `fzf`, y nunca muestra una cuenta que no sea la activa.
- **Preset para agentes de IA.** `--agent` prepara una máquina para Claude Code: las herramientas que usa un agente, sin el prompt, tmux ni nvim que nunca va a ver.

## 🧰 Qué trae

| Área | Herramientas |
|---|---|
| Shell | zsh, starship, tmux, fzf, zoxide, direnv |
| CLIs modernas | eza, bat, ripgrep, fd, delta, lazygit, btop, jless |
| Editor | Neovim 0.11+ con LSP, formateo y lint al guardar |
| Cloud e IaC | OpenTofu, gcloud, aws, azure, vault, tflint |
| Kubernetes | kubectl, helm, k9s, stern, kubectx, kustomize |
| Seguridad | trivy, gitleaks, sops, age |
| Lenguajes | Go, Python (uv), Node (fnm), Java (jenv) |

Catppuccin Mocha en nvim, tmux, starship y delta. La lista completa, filtrable por preset y plataforma, está en el [catálogo web](https://kr0nicas.github.io/dotfiles/stack/).

## 📚 Más

- [**GUIA.md**](GUIA.md) — todo el detalle: plugins de Neovim, SSH, WezTerm, iTerm2, Claude Code, symlinks, WSL, seguridad y FAQ.
- [**CHEAT_CODES.md**](CHEAT_CODES.md) — atajos de tmux, nvim, k8s, cloud y aliases.
- [**CLAUDE.md**](CLAUDE.md) — arquitectura del repo y reglas para contribuir.
- [**docs/**](docs/README.md) — specs y planes: por qué se decidió cada cosa.

## 🤝 Contribuir

`main` está protegido: rama, PR y CI en verde. Los hooks de `.githooks/` validan el mensaje de commit (`tipo(ámbito): asunto`), el lint y los secretos; se activan solos con `./install.sh`. Issues y sugerencias son bienvenidas.

<div align="center">

**Mantenido por [Jorge Ochoa (kr0nicas)](https://github.com/kr0nicas)** · Licencia [MIT](LICENSE)

</div>
