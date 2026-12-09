// Recursos: CPU, memoria y disco de la máquina del espacio que tienes delante.
// "Este ordenador" en Windows lo mide muestreo.ps1; cualquier máquina
// Linux (WSL, el Mac-dev, el VPS) leyendo /proc con readTextFile({ on }) y df sin
// shell de por medio: un sh -c remoto rompía las comillas de awk.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, focused, spaces, theme, settings, window, checking, appHome, readTextFile } from "herdr";

const CADA_MS = 4000;

const gib = (b) => (b / 1024 ** 3).toFixed(b >= 100 * 1024 ** 3 ? 0 : 1);

export default class Recursos extends View {
  init(_props, cx) {
    this.datos = {};   // por máquina: { cpu, mem, memTotal, disco, discoTotal, error }
    this.ancho = 240;
    this.ocupado = false;
    this.muestreando = false;
    this.cpuPrev = {};
    this.muestra = `${appHome()}/mods/recursos/.muestra`;
    cx.timer.every(CADA_MS, (cx) => this.refrescar(cx));
    this.refrescar(cx);
  }

  maquina() {
    const f = focused();
    const sp = spaces().find((s) => s.id === f?.space);
    return sp?.machine ?? null;
  }

  // Windows local: un pwsh persistente (muestreo.ps1) escribe la muestra y aquí
  // solo se lee. Se relanza cuando la muestra tiene más de 8 s.
  lanzarMuestreo(cx) {
    if (this.muestreando) return;
    this.muestreando = true;
    cx.spawn(async () => {
      try {
        await exec("pwsh", ["-NoProfile", "-NonInteractive", "-File",
          `${appHome()}/mods/recursos/muestreo.ps1`, this.muestra], { timeout: 600000 });
      } catch (_) { /* se relanza en el siguiente tick si la muestra envejece */ }
      this.muestreando = false;
    });
  }

  async leerWindows(cx) {
    let linea = "";
    // readTextFile da null (no rechaza) si el archivo no existe: sin el ?? "",
    // el .trim() fallaba antes de lanzar el muestreador y nunca arrancaba.
    try { linea = (await readTextFile(this.muestra)) ?? ""; } catch (_) { /* ilegible */ }
    const n = linea.trim().split(/\s+/).map(Number);
    if (n.length < 6 || Date.now() / 1000 - n[5] > 8) {
      this.lanzarMuestreo(cx);
      if (n.length < 6) return null;
    }
    return { stdout: n.slice(0, 5).join(" "), stderr: "" };
  }

  // Linux (local o remoto): la CPU es la diferencia entre dos lecturas de
  // /proc/stat separadas por un tick, así que la primera solo siembra.
  async leerLinux(on) {
    const [stat, meminfo, df] = await Promise.all([
      readTextFile("/proc/stat", { on }),
      readTextFile("/proc/meminfo", { on }),
      exec("df", ["-Pk", "/"], { on, timeout: 10000 }),
    ]);
    if ((!stat || !meminfo) && on === null) return this.leerMac();
    if (!stat || !meminfo) throw new Error("no se pudo leer /proc");
    const v = stat.split("\n")[0].trim().split(/\s+/).slice(1, 9).map(Number);
    const total = v.reduce((a, b) => a + b, 0), idle = v[3] + v[4];
    const clave = on ?? "";
    const prev = this.cpuPrev[clave];
    this.cpuPrev[clave] = { total, idle };
    const dt = prev ? total - prev.total : 0;
    const cpu = dt > 0 ? Math.round((100 * (dt - (idle - prev.idle))) / dt) : (this.datos[clave]?.cpu ?? 0);
    const kb = (k) => Number((meminfo.match(new RegExp(`^${k}:\\s+(\\d+)`, "m")) || [])[1]) * 1024;
    const memTotal = kb("MemTotal"), mem = memTotal - kb("MemAvailable");
    const d = (df.stdout.trim().split("\n")[1] || "").trim().split(/\s+/);
    return { stdout: `${cpu} ${mem} ${memTotal} ${Number(d[2]) * 1024} ${Number(d[1]) * 1024}`, stderr: df.stderr };
  }

  // macOS local (Herdr en un Mac): no hay /proc. Memoria usada = páginas activas + wired +
  // comprimidas, como el «Memory Used» del Monitor de Actividad; CPU = 100 - idle de top.
  async leerMac() {
    const r = await exec("/bin/sh", ["-c",
      'sysctl -n hw.memsize hw.pagesize; vm_stat; echo ---; top -l 2 -n 0 -s 1 | grep "CPU usage" | tail -1; echo ---; df -Pk /'],
      { timeout: 15000 });
    if (r.code !== 0) throw new Error(r.stderr || "sysctl/vm_stat fallaron");
    const [mem, cpuTxt, dfTxt] = r.stdout.split("---");
    const lineas = mem.trim().split("\n");
    const memTotal = Number(lineas[0]), page = Number(lineas[1]);
    const pag = (k) => Number((mem.match(new RegExp(`${k}:\\s+(\\d+)`)) || [])[1] || 0);
    const usada = (pag("Pages active") + pag("Pages wired down") + pag("Pages occupied by compressor")) * page;
    const idle = Number((cpuTxt.match(/([\d.]+)% idle/) || [])[1]);
    const cpu = Number.isFinite(idle) ? Math.round(100 - idle) : 0;
    const d = (dfTxt.trim().split("\n")[1] || "").trim().split(/\s+/);
    return { stdout: `${cpu} ${usada} ${memTotal} ${Number(d[2]) * 1024} ${Number(d[1]) * 1024}`, stderr: "" };
  }

  refrescar(cx) {    if (checking() || this.ocupado || window()?.visible === false) return;
    const on = this.maquina();
    this.ocupado = true;
    cx.spawn(async (cx) => {
      try {
        const local = on === null && window()?.platform === "windows";
        const r = local ? await this.leerWindows(cx) : await this.leerLinux(on);
        if (r === null) return;   // primera muestra en camino
        const n = r.stdout.trim().split(/\s+/).map(Number);
        if (n.length < 5 || n.some(Number.isNaN)) throw new Error(r.stderr.trim() || "salida inesperada");
        this.datos[on ?? ""] = { cpu: n[0], mem: n[1], memTotal: n[2], disco: n[3], discoTotal: n[4] };
      } catch (e) {
        this.datos[on ?? ""] = { error: String(e?.message ?? e).slice(0, 80) };
      } finally {
        this.ocupado = false;
      }
      cx.notify();
    });
  }

  fila(t, id, etiqueta, pct, valor) {
    const p = Math.max(0, Math.min(100, pct));
    const color = p >= 90 ? t.ansi1 : p >= 70 ? t.ansi3 : t.ansi2;
    const barra = Math.max(0, this.ancho - 24);
    return v_flex().id(id).gap(3).children([
      h_flex().justify_between().text_size(11).children([
        div().text_color(t.muted).child(etiqueta),
        div().text_color(t.foreground).child(valor),
      ]),
      div().w(barra).h(4).rounded(2).bg(t.border).child(
        div().h(4).rounded(2).bg(color).w((barra * p) / 100),
      ),
    ]);
  }

  render() {
    const t = theme();
    const on = this.maquina();
    const d = this.datos[on ?? ""];
    const nombre = on ?? "Este ordenador";

    let cuerpo;
    if (!d) {
      cuerpo = [div().text_size(11).text_color(t.dim).child("Midiendo…")];
    } else if (d.error) {
      cuerpo = [div().text_size(11).text_color(t.ansi1).truncate().child(d.error)];
    } else {
      cuerpo = [
        this.fila(t, "cpu", "CPU", d.cpu, `${d.cpu}%`),
        this.fila(t, "mem", "Memoria", (100 * d.mem) / d.memTotal, `${gib(d.mem)} / ${gib(d.memTotal)} GiB`),
        this.fila(t, "disco", "Disco", (100 * d.disco) / d.discoTotal, `${gib(d.disco)} / ${gib(d.discoTotal)} GiB`),
      ];
    }

    return v_flex()
      .id("root")
      .on_size_change((size, cx) => {
        this.ancho = size.width / (settings().zoom || 1);
        cx.notify();
      })
      .size_full().bg(t.chrome).px(12).py(8).gap(7)
      .child(h_flex().justify_between().text_size(11).children([
        div().text_color(t.dim).child("Recursos"),
        div().text_color(t.muted).truncate().child(nombre),
      ]))
      .children(cuerpo);
  }
}
