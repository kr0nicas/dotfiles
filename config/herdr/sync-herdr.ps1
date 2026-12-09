# ==============================================================================
# SINCRONIZAR LA CONFIG DE HERDR (app de escritorio) CON EL REPO
# ==============================================================================
# Herdr lee su interfaz de ~/.config/herdr-app y la redibuja en vivo.
#
# Por qué copia y no symlink: Herdr guarda settings.json escribiendo un archivo
# nuevo y renombrándolo (basta pulsar ctrl-+ para que el ID de archivo cambie),
# así que un enlace se reemplazaría por un archivo normal en silencio, como ya
# pasó con iTerm. Además, en Windows crear symlinks pide administrador.
#
#   .\sync-herdr.ps1             Repo -> Herdr. Fusiona settings.json, copia lo demás
#   .\sync-herdr.ps1 -WhatIf     Muestra qué haría, sin escribir
#   .\sync-herdr.ps1 -Capturar   Herdr -> repo, para versionar lo cambiado en la app
#
# settings.json se trata distinto: el del repo es un fragmento. Al aplicar, sus
# claves pisan las de la máquina y el resto (zoom, wsl, core, sonidos...) se
# queda. Al capturar, solo se actualizan las claves que el fragmento ya tiene:
# lo específico de la máquina nunca entra al repo, que es público.
#
# Al aplicar, instala además .git/hooks/post-merge (una línea que llama a
# config/herdr/post-merge.sh), así que después basta con `git pull`. Solo en
# checkouts sin core.hooksPath; nunca pisa un post-merge que no sea el suyo.
# ==============================================================================

[CmdletBinding(SupportsShouldProcess)]
param(
    [switch]$Capturar
)

$ErrorActionPreference = 'Stop'

$Repo  = $PSScriptRoot
$Herdr = if ($env:HERDR_APP_HOME) { $env:HERDR_APP_HOME } else { Join-Path $HOME '.config/herdr-app' }

# Archivos que se copian tal cual. settings.json va aparte.
$Archivos = @(
    'AGENTS.local.md'
    'themes/catppuccin-mocha.json'
    'layouts/kr0nicas.json'
    'layouts/kr0nicas.svg'
    'mods/recursos/main.js'
    'mods/recursos/mod.json'
    'mods/recursos/muestreo.ps1'
    'mods/nube/main.js'
    'mods/nube/mod.json'
    'mods/pr/main.js'
    'mods/pr/mod.json'
    'mods/maquinas/main.js'
    'mods/maquinas/mod.json'
    'mods/lanzador/main.js'
    'mods/lanzador/mod.json'
    'mods/visor-md/main.js'
    'mods/visor-md/link.js'
    'mods/visor-md/mod.json'
)
$Layout = 'kr0nicas'
$Tema   = 'catppuccin-mocha'

if (-not (Test-Path $Herdr)) {
    throw "No existe $Herdr. Abre Herdr una vez para que lo cree."
}

function Read-Json([string]$Path) {
    Get-Content $Path -Raw | ConvertFrom-Json -AsHashtable
}

function Write-Json([string]$Path, $Objeto) {
    [IO.File]::WriteAllText($Path, ((($Objeto | ConvertTo-Json -Depth 20) -replace "`r`n", "`n") + "`n"), [Text.UTF8Encoding]::new($false))
}

# Fusión recursiva: las claves de $Encima pisan las de $Base.
function Merge-Hashtable($Base, $Encima) {
    foreach ($k in $Encima.Keys) {
        if ($Base[$k] -is [System.Collections.IDictionary] -and $Encima[$k] -is [System.Collections.IDictionary]) {
            Merge-Hashtable $Base[$k] $Encima[$k]
        } else {
            $Base[$k] = $Encima[$k]
        }
    }
}

# Rellena las claves de $Plantilla con los valores actuales de $Origen.
function Update-FromSource($Plantilla, $Origen) {
    foreach ($k in @($Plantilla.Keys)) {
        if (-not $Origen.Contains($k)) { continue }
        if ($Plantilla[$k] -is [System.Collections.IDictionary] -and $Origen[$k] -is [System.Collections.IDictionary]) {
            Update-FromSource $Plantilla[$k] $Origen[$k]
        } else {
            $Plantilla[$k] = $Origen[$k]
        }
    }
}

# Todo lo que se sincroniza es texto, y se compara y escribe siempre en LF: un
# checkout con core.autocrlf=true deja CRLF en el repo, y PowerShell escribe
# CRLF en Windows. Sin normalizar, cada pull "cambiaba" archivos idénticos.
function Read-Lf([string]$Path) {
    [IO.File]::ReadAllText($Path) -replace "`r`n", "`n"
}
function Test-SameFile([string]$A, [string]$B) {
    (Test-Path $A) -and (Test-Path $B) -and ((Read-Lf $A) -ceq (Read-Lf $B))
}
function Copy-Lf([string]$De, [string]$A) {
    [IO.File]::WriteAllText($A, (Read-Lf $De), [Text.UTF8Encoding]::new($false))
}

$cambios = 0

if ($Capturar) {
    foreach ($rel in $Archivos) {
        $de = Join-Path $Herdr $rel; $a = Join-Path $Repo $rel
        if (-not (Test-Path $de)) { Write-Warning "Falta en Herdr: $rel"; continue }
        if (Test-SameFile $de $a) { continue }
        if ($PSCmdlet.ShouldProcess($a, "Capturar $rel")) { Copy-Lf $de $a }
        $cambios++
    }
    $fragmento = Read-Json (Join-Path $Repo 'settings.json')
    $antes = $fragmento | ConvertTo-Json -Depth 20
    Update-FromSource $fragmento (Read-Json (Join-Path $Herdr 'settings.json'))
    if (($fragmento | ConvertTo-Json -Depth 20) -ne $antes) {
        if ($PSCmdlet.ShouldProcess('settings.json', 'Capturar claves versionadas')) {
            Write-Json (Join-Path $Repo 'settings.json') $fragmento
        }
        $cambios++
    }
    Write-Host "Capturados $cambios archivo(s). Revisa con: git diff -- config/herdr" -ForegroundColor Green
    return
}

# --- Hook post-merge: que baste con `git pull` --------------------------------
$MarcaHook = '# Instalado por config/herdr/sync-herdr.ps1'
function Install-PostMerge {
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) { return }
    if (git -C $Repo config --get core.hooksPath) { return }   # ese checkout usa .githooks
    $comun = git -C $Repo rev-parse --path-format=absolute --git-common-dir 2>$null
    if (-not $comun) { return }
    $hook = Join-Path $comun 'hooks/post-merge'
    $contenido = "#!/usr/bin/env bash`n$MarcaHook. Llama a la versión del repo.`n" +
        'exec bash "$(git rev-parse --show-toplevel)/config/herdr/post-merge.sh" "$@"' + "`n"
    if (Test-Path $hook) {
        $actual = Get-Content $hook -Raw
        if ($actual -eq $contenido) { return }
        if (-not $actual.Contains($MarcaHook)) {
            Write-Warning "Ya hay un $hook ajeno; no lo toco. Tras cada pull, corre sync-herdr.ps1 a mano."
            return
        }
    }
    if ($PSCmdlet.ShouldProcess($hook, 'Instalar hook post-merge')) {
        New-Item -ItemType Directory -Force (Split-Path $hook) | Out-Null
        Set-Content $hook $contenido -NoNewline -Encoding utf8NoBOM
        Write-Host "Hook post-merge instalado: tras git pull se aplica solo." -ForegroundColor Green
    }
}
Install-PostMerge

# --- Repo -> Herdr ------------------------------------------------------------
$respaldo = Join-Path $Herdr (".dotfiles-backup/" + (Get-Date -Format 'yyyyMMdd-HHmmss'))

function Backup-File([string]$Path, [string]$Rel) {
    if (-not (Test-Path $Path)) { return }
    $dst = Join-Path $respaldo $Rel
    New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
    Copy-Item $Path $dst
}

foreach ($rel in $Archivos) {
    $de = Join-Path $Repo $rel; $a = Join-Path $Herdr $rel
    if (Test-SameFile $de $a) { continue }
    if ($PSCmdlet.ShouldProcess($a, "Aplicar $rel")) {
        Backup-File $a $rel
        New-Item -ItemType Directory -Force (Split-Path $a) | Out-Null
        Copy-Lf $de $a
    }
    $cambios++
}

$settingsPath = Join-Path $Herdr 'settings.json'
$settings = if (Test-Path $settingsPath) { Read-Json $settingsPath } else { [ordered]@{} }
$antes = $settings | ConvertTo-Json -Depth 20
Merge-Hashtable $settings (Read-Json (Join-Path $Repo 'settings.json'))
if (($settings | ConvertTo-Json -Depth 20) -ne $antes) {
    if ($PSCmdlet.ShouldProcess($settingsPath, 'Fusionar settings.json')) {
        Backup-File $settingsPath 'settings.json'
        Write-Json $settingsPath $settings
    }
    $cambios++
}

# Con Herdr abierto, mostrar el layout y fijar el tema (el selector de temas
# guarda su elección por layout y pisaría el "theme" de settings.json).
if ((Get-Command herdr-app -ErrorAction SilentlyContinue) -and $PSCmdlet.ShouldProcess('Herdr', "Mostrar layout $Layout y tema $Tema")) {
    herdr-app do layout.switch --name $Layout *> $null
    herdr-app do app.theme --name $Tema *> $null
}

Start-Sleep -Milliseconds 1500
$errores = Get-ChildItem $Herdr, (Join-Path $Herdr 'layouts') -Filter '*.error' -ErrorAction SilentlyContinue
if ($errores) {
    $errores | ForEach-Object { Write-Warning "$($_.Name): $(Get-Content $_ -Raw)" }
    exit 1
}
Write-Host "Aplicados $cambios cambio(s)." -ForegroundColor Green
if ((Test-Path $respaldo)) { Write-Host "Respaldo en $respaldo" }
