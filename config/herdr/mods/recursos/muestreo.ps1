# Muestreador de recursos de Windows para el mod "recursos" de Herdr.
# Escribe cada 2 s en $Salida una línea: "cpu% memUsada memTotal discoUsado discoTotal epoch".
# Usa la API de Windows (GetSystemTimes, GlobalMemoryStatusEx) y no CIM: CIM
# cuesta ~550 ms por lectura y un pwsh nuevo cada vez, ~1,6 s.
# Se cierra solo a los 9 minutos (exec de Herdr corta a los 10) o si Herdr se
# cierra; el mod lo relanza cuando la muestra envejece.
param([Parameter(Mandatory)][string]$Salida)

$ErrorActionPreference = 'Stop'

Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class HerdrRecursos {
    [DllImport("kernel32.dll")]
    public static extern bool GetSystemTimes(out long idle, out long kernel, out long user);
    [StructLayout(LayoutKind.Sequential)]
    public class Mem {
        public uint Length = 64; public uint Load;
        public ulong TotalPhys, AvailPhys, TotalPage, AvailPage, TotalVirtual, AvailVirtual, AvailExtended;
    }
    [DllImport("kernel32.dll")]
    public static extern bool GlobalMemoryStatusEx([In, Out] Mem m);
}
'@

$i0 = 0L; $k0 = 0L; $u0 = 0L
[void][HerdrRecursos]::GetSystemTimes([ref]$i0, [ref]$k0, [ref]$u0)
$fin = (Get-Date).AddMinutes(9)
$tmp = "$Salida.tmp"

while ((Get-Date) -lt $fin -and (Get-Process herdr-app -ErrorAction SilentlyContinue)) {
    Start-Sleep -Seconds 2
    $i = 0L; $k = 0L; $u = 0L
    [void][HerdrRecursos]::GetSystemTimes([ref]$i, [ref]$k, [ref]$u)
    # kernel incluye idle.
    $total = ($k - $k0) + ($u - $u0)
    $cpu = if ($total -gt 0) { [int](100 * ($total - ($i - $i0)) / $total) } else { 0 }
    $i0 = $i; $k0 = $k; $u0 = $u

    $m = [HerdrRecursos+Mem]::new()
    [void][HerdrRecursos]::GlobalMemoryStatusEx($m)
    $d = [IO.DriveInfo]::new('C')
    $ahora = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()

    "$cpu $($m.TotalPhys - $m.AvailPhys) $($m.TotalPhys) $($d.TotalSize - $d.TotalFreeSpace) $($d.TotalSize) $ahora" |
        Set-Content $tmp -NoNewline -Encoding ascii
    Move-Item $tmp $Salida -Force
}
