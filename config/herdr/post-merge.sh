#!/usr/bin/env bash
# Tras un `git pull` que trae cambios en config/herdr/, aplica la config de Herdr
# con sync-herdr.ps1, para que en el PC con Herdr baste con hacer pull.
#
# No vive en .githooks/ a propósito: el checkout de Windows no puede usar
# core.hooksPath=.githooks, porque su pre-push corre suites de zsh y ahí no hay
# zsh. sync-herdr.ps1 instala en .git/hooks/post-merge una línea que llama a
# este archivo, solo en checkouts sin core.hooksPath.
#
# Nunca hace fallar el pull: si algo va mal, avisa y deja el comando a mano.
set -uo pipefail

raiz="$(git rev-parse --show-toplevel)" || exit 0

# Sin la app de Herdr (un VPS, un contenedor, un nodo) no hay nada que aplicar.
[ -d "${HERDR_APP_HOME:-$HOME/.config/herdr-app}" ] || exit 0

# ORIG_HEAD es donde estaba la rama antes del merge. Sin cambios en
# config/herdr/ no hay nada que aplicar.
if git diff --quiet ORIG_HEAD HEAD -- config/herdr 2>/dev/null; then
    exit 0
fi

if ! command -v pwsh >/dev/null 2>&1; then
    echo "herdr: config/herdr cambió pero no hay pwsh; aplícalo con config/herdr/sync-herdr.ps1" >&2
    exit 0
fi

echo "herdr: config/herdr cambió, aplicando…"
if ! pwsh -NoProfile -NonInteractive -File "$raiz/config/herdr/sync-herdr.ps1"; then
    echo "herdr: no se pudo aplicar; corre config/herdr/sync-herdr.ps1 a mano" >&2
fi
exit 0
