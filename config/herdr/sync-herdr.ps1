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
    # claude-usage: de PostHog/herdr (MIT), adaptado a varias máquinas.
    'layouts/claude-usage.json'
    'layouts/claude-usage.svg'
    'mods/claude-usage/LICENSE'
    'mods/claude-usage/mod.json'
    'mods/claude-usage/main.js'
    'mods/claude-usage/data.js'
    'mods/claude-usage/icons/chart.svg'
    'mods/claude-usage/icons/settings.svg'
    'mods/claude-usage/icons/user.svg'
    'mods/claude-usage/icons/x.svg'
)

# Layouts de terceros sin licencia: el repo, que es público, no los redistribuye.
# Guarda el commit fijado y nuestro parche; al aplicar se descargan de su repo,
# se parchean y se cachean en .dotfiles-terceros/ (solo hay red si cambia el
# commit o el parche). Un commit de git es su propio checksum.
$Terceros = @(
    @{
        Nombre = 'brutal-metrics'
        Url    = 'https://github.com/coldtatooine/brutal-metrics.git'
        Commit = 'b6f2bf7cc498e290058660855efdfbaadbc1d9db'
        Parche = 'terceros/brutal-metrics.patch'
        Rutas  = @('layouts/brutal-metrics.json', 'layouts/brutal-metrics.png', 'mods/agent-flow',
                   'mods/agent-metrics', 'mods/agents-metrics', 'mods/files-metrics', 'mods/tabs-metrics')
    }
)

# Solo se elige layout en una instalación nueva (Herdr aún en "main"): si ya
# usas otro (kr0nicas, brutal-metrics, claude-usage...), un pull no te lo cambia.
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
# Las imágenes de los terceros (preview .png) no son texto: se comparan y copian en bytes.
$Binarios = '\.(png|jpg|jpeg|gif|webp)$'
function Test-SameAny([string]$A, [string]$B) {
    if ($A -notmatch $Binarios) { return Test-SameFile $A $B }
    (Test-Path $B) -and ((Get-FileHash $A).Hash -eq (Get-FileHash $B).Hash)
}
function Copy-Any([string]$De, [string]$A) {
    if ($De -match $Binarios) { Copy-Item $De $A -Force } else { Copy-Lf $De $A }
}

# settings.json del repo, más lo propio de la plataforma (settings.<so>.json).
# La fuente por plataforma sigue la regla del repo: JetBrainsMono en Windows, Hack en macOS.
$SettingsSo = if ($IsMacOS) { 'settings.macos.json' } elseif ($IsLinux) { 'settings.linux.json' } else { $null }
function Get-Fragmento {
    $f = Read-Json (Join-Path $Repo 'settings.json')
    if ($SettingsSo -and (Test-Path (Join-Path $Repo $SettingsSo))) { Merge-Hashtable $f (Read-Json (Join-Path $Repo $SettingsSo)) }
    $f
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
    $actual = Read-Json (Join-Path $Herdr 'settings.json')
    # Lo que fija settings.<so>.json (la fuente en macOS) no se captura al fragmento común.
    if ($SettingsSo -and (Test-Path (Join-Path $Repo $SettingsSo))) {
        foreach ($k in (Read-Json (Join-Path $Repo $SettingsSo)).Keys) { $actual.Remove($k) }
    }
    Update-FromSource $fragmento $actual
    if (($fragmento | ConvertTo-Json -Depth 20) -ne $antes) {
        if ($PSCmdlet.ShouldProcess('settings.json', 'Capturar claves versionadas')) {
            Write-Json (Join-Path $Repo 'settings.json') $fragmento
        }
        $cambios++
    }
    Write-Host "Capturados $cambios archivo(s). Revisa con: git diff -- config/herdr" -ForegroundColor Green
    Write-Host "Los terceros ($(($Terceros | ForEach-Object Nombre) -join ', ')) no se capturan: si los cambiaste, regenera su parche en terceros/."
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

# --- Terceros: descargar el commit fijado, parchear, copiar --------------------
function Get-Tercero($t) {
    $parche = Join-Path $Repo $t.Parche
    $firma = (Get-FileHash $parche).Hash.Substring(0, 12)
    $cache = Join-Path $Herdr ".dotfiles-terceros/$($t.Nombre)-$($t.Commit.Substring(0, 12))-$firma"
    if (Test-Path (Join-Path $cache '.listo')) { return $cache }
    if ($WhatIfPreference) { Write-Host "Descargaría $($t.Nombre) @ $($t.Commit.Substring(0, 7)) de $($t.Url)"; return $null }
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Write-Warning "Sin git no se puede traer $($t.Nombre)"; return $null }
    $tmp = "$cache.tmp"
    if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
    New-Item -ItemType Directory -Force $tmp | Out-Null
    Write-Host "Descargando $($t.Nombre) @ $($t.Commit.Substring(0, 7))…"
    # autocrlf=false: el parche es LF, y sin esto un Windows con autocrlf=true no lo aplica.
    git -C $tmp -c init.defaultBranch=main init -q
    git -C $tmp config core.autocrlf false
    git -C $tmp fetch -q --depth 1 $t.Url $t.Commit
    if ($LASTEXITCODE -ne 0) { Write-Warning "No se pudo descargar $($t.Nombre); se queda como estaba."; return $null }
    git -C $tmp -c advice.detachedHead=false checkout -q FETCH_HEAD
    git -C $tmp apply --whitespace=nowarn $parche
    if ($LASTEXITCODE -ne 0) { Write-Warning "El parche de $($t.Nombre) no aplica sobre $($t.Commit.Substring(0, 7))."; return $null }
    Remove-Item (Join-Path $tmp '.git') -Recurse -Force
    New-Item (Join-Path $tmp '.listo') -ItemType File | Out-Null
    # Las cachés de otros commits o parches ya no sirven.
    Get-ChildItem (Split-Path $cache) -Directory -Filter "$($t.Nombre)-*" | Where-Object FullName -ne $tmp | Remove-Item -Recurse -Force
    Move-Item $tmp $cache
    return $cache
}

foreach ($t in $Terceros) {
    $origen = Get-Tercero $t
    if (-not $origen) { continue }
    $archivos = foreach ($r in $t.Rutas) {
        $p = Join-Path $origen $r
        if (Test-Path $p -PathType Leaf) { $r }
        else { Get-ChildItem $p -Recurse -File | ForEach-Object { [IO.Path]::GetRelativePath($origen, $_.FullName) -replace '\\', '/' } }
    }
    foreach ($rel in $archivos) {
        $de = Join-Path $origen $rel; $a = Join-Path $Herdr $rel
        if (Test-SameAny $de $a) { continue }
        if ($PSCmdlet.ShouldProcess($a, "Aplicar $($t.Nombre): $rel")) {
            Backup-File $a $rel
            New-Item -ItemType Directory -Force (Split-Path $a) | Out-Null
            Copy-Any $de $a
        }
        $cambios++
    }
}

$settingsPath = Join-Path $Herdr 'settings.json'
$settings = if (Test-Path $settingsPath) { Read-Json $settingsPath } else { [ordered]@{} }
$antes = $settings | ConvertTo-Json -Depth 20
Merge-Hashtable $settings (Get-Fragmento)
if (($settings | ConvertTo-Json -Depth 20) -ne $antes) {
    if ($PSCmdlet.ShouldProcess($settingsPath, 'Fusionar settings.json')) {
        Backup-File $settingsPath 'settings.json'
        Write-Json $settingsPath $settings
    }
    $cambios++
}

# Con Herdr abierto y aún en su layout de fábrica, mostrar el nuestro y fijar el
# tema (el selector de temas guarda su elección por layout y pisaría el "theme"
# de settings.json). Si ya hay otro layout elegido, no se toca.
if (Get-Command herdr-app -ErrorAction SilentlyContinue) {
    $estado = try { herdr-app status 2>$null | ConvertFrom-Json } catch { $null }
    if ($estado -and $estado.layout -in @('main', $null, '') -and $PSCmdlet.ShouldProcess('Herdr', "Mostrar layout $Layout y tema $Tema")) {
        herdr-app do layout.switch --name $Layout *> $null
        herdr-app do app.theme --name $Tema *> $null
    }
}

Start-Sleep -Milliseconds 1500
$errores = Get-ChildItem $Herdr, (Join-Path $Herdr 'layouts') -Filter '*.error' -ErrorAction SilentlyContinue
if ($errores) {
    $errores | ForEach-Object { Write-Warning "$($_.Name): $(Get-Content $_ -Raw)" }
    exit 1
}
Write-Host "Aplicados $cambios cambio(s)." -ForegroundColor Green
if ((Test-Path $respaldo)) { Write-Host "Respaldo en $respaldo" }
