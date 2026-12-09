// Máquinas: cada máquina que Herdr conoce con su latencia (lo que tarda en
// devolver /proc/loadavg a través de herdr-core) y su carga por núcleo.
// Este ordenador (Windows) toma la CPU de la muestra del mod recursos.
// Clic en una fila: abre su primer espacio.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { machines, spaces, theme, window, checking, appHome, readTextFile, exec, run } from "herdr";

const CADA_MS = 15000;

const color = (t, pct) => (pct >= 90 ? t.ansi1 : pct >= 70 ? t.ansi3 : t.ansi2);

export default class Maquinas extends View {
  init(_props, cx) {
    this.datos = {};    // nombre -> { ms, carga, nucleos, error }
    this.nucleos = {};
    cx.timer.every(CADA_MS, (cx) => this.refrescar(cx));
    this.refrescar(cx);
  }

  refrescar(cx) {
    if (checking() || this.ocupado || window()?.visible === false) return;
    this.ocupado = true;
    cx.spawn(async (cx) => {
      await Promise.all(machines().map(async (m) => {
        const k = m.name ?? "";
        if (m.layout === "unavailable") { this.datos[k] = { error: "sin conexión" }; return; }
        try {
          if (m.name === null && window()?.platform === "windows") {
            const n = ((await readTextFile(`${appHome()}/mods/recursos/.muestra`)) ?? "").trim().split(/\s+/).map(Number);
            const fresca = n.length >= 6 && Date.now() / 1000 - n[5] < 20;
            this.datos[k] = { ms: 0, pct: fresca ? n[0] : null, local: true };
            return;
          }
          // macOS local: sin /proc; la carga y los núcleos salen de sysctl.
          if (m.name === null && !(await readTextFile("/proc/loadavg"))) {
            const r = await exec("/bin/sh", ["-c", "sysctl -n vm.loadavg hw.ncpu"], { timeout: 10000 });
            const [la, nc] = r.stdout.trim().split("\n");
            const carga = Number(la.replace(/[{}]/g, "").trim().split(/\s+/)[0]);
            this.datos[k] = { ms: 0, carga, pct: Math.round((100 * carga) / Math.max(1, Number(nc))), local: true };
            return;
          }
          if (!this.nucleos[k]) {
            const info = await readTextFile("/proc/cpuinfo", { on: m.name });
            this.nucleos[k] = Math.max(1, (info?.match(/^processor\s*:/gm) || []).length);
          }
          const t0 = Date.now();
          const la = await readTextFile("/proc/loadavg", { on: m.name });
          const ms = Date.now() - t0;
          const carga = Number(la?.split(/\s+/)[0]);
          this.datos[k] = { ms, carga, pct: Math.round((100 * carga) / this.nucleos[k]) };
        } catch (e) {
          this.datos[k] = { error: String(e?.message ?? e).slice(0, 60) };
        }
      }));
      this.ocupado = false;
      cx.notify();
    });
  }

  render() {
    const t = theme();
    const filas = machines().map((m) => {
      const k = m.name ?? "";
      const d = this.datos[k];
      const nombre = m.name ?? "Este ordenador";
      const primer = spaces().find((s) => (s.machine ?? null) === m.name);
      const punto = !d ? t.dim : d.error ? t.ansi1 : d.pct == null ? t.dim : color(t, d.pct);
      const detalle = !d ? "…"
        : d.error ? d.error
        : d.local ? (d.pct == null ? "local" : `local · CPU ${d.pct}%`)
        : `${d.ms} ms · carga ${d.carga.toFixed(2)} (${d.pct}%)`;
      return h_flex().id(`m-${k || "local"}`).gap(7).items_center().px(4).rounded(4)
        .when(Boolean(primer), (el) => el.cursor_pointer().hover((s) => s.bg(t.hover))
          .on_click(() => run("space.select", { id: primer.id })))
        .children([
          div().w(7).h(7).rounded(4).bg(punto),
          div().w(92).truncate().text_color(t.foreground).child(nombre),
          div().flex_1().truncate().text_color(d?.error ? t.ansi1 : t.muted).child(detalle),
        ]);
    });
    return v_flex().id("root").size_full().bg(t.chrome).px(8).py(8).gap(5).text_size(11).children(filas);
  }
}
