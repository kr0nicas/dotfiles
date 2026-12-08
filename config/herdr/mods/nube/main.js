// Nube: cuenta y proyecto de gcloud y contexto/namespace de kubectl de la
// máquina del espacio enfocado, para no lanzar nada contra el sitio equivocado.
// Lee los archivos de config directamente (no `gcloud config list`, que tarda
// segundos), y nada se hardcodea: todo sale de la máquina en cada lectura.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, focused, spaces, theme, window, checking, home, readTextFile } from "herdr";

const CADA_MS = 5000;
// Un proyecto o contexto con alguno de estos nombres se pinta en rojo.
const PELIGRO = /(^|[-_.])(prod|prd|production|live)([-_.]|$)/i;

const valor = (ini, seccion, clave) => {
  const bloque = ini.split(/^\[/m).find((b) => b.startsWith(`${seccion}]`)) ?? "";
  return (bloque.match(new RegExp(`^\\s*${clave}\\s*=\\s*(.+)$`, "m")) || [])[1]?.trim() ?? null;
};

// kubeconfig sin parser YAML: current-context y el namespace de ese contexto.
const kube = (yaml) => {
  const ctx = (yaml.match(/^current-context:\s*"?([^"\n]+)"?\s*$/m) || [])[1]?.trim() ?? null;
  if (!ctx) return { ctx: null, ns: null };
  const entradas = yaml.split(/^- context:/m).slice(1);
  const propia = entradas.find((e) => new RegExp(`^\\s+name:\\s*"?${ctx.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"?\\s*$`, "m").test(e));
  const ns = propia ? (propia.match(/^\s+namespace:\s*"?([^"\n]+)"?/m) || [])[1]?.trim() : null;
  return { ctx, ns: ns ?? "default" };
};

export default class Nube extends View {
  init(_props, cx) {
    this.datos = {};
    this.homes = {};
    cx.timer.every(CADA_MS, (cx) => this.refrescar(cx));
    this.refrescar(cx);
  }

  maquina() {
    const sp = spaces().find((s) => s.id === focused()?.space);
    return sp?.machine ?? null;
  }

  async homeDe(on, local) {
    const k = on ?? "";
    if (this.homes[k]) return this.homes[k];
    if (local) return (this.homes[k] = home().replace(/\\/g, "/"));
    const r = await exec("printenv", ["HOME"], { on, timeout: 10000 });
    return (this.homes[k] = r.stdout.trim());
  }

  refrescar(cx) {
    if (checking() || this.ocupado || window()?.visible === false) return;
    const on = this.maquina();
    this.ocupado = true;
    cx.spawn(async (cx) => {
      const k = on ?? "";
      try {
        const local = on === null && window()?.platform === "windows";
        const h = await this.homeDe(on, local);
        const gdir = local ? `${h}/AppData/Roaming/gcloud` : `${h}/.config/gcloud`;
        const leer = (p) => readTextFile(p, { on }).catch(() => null);
        const activa = (await leer(`${gdir}/active_config`))?.trim() || null;
        const ini = activa ? await leer(`${gdir}/configurations/config_${activa}`) : null;
        const kc = await leer(`${h}/.kube/config`);
        this.datos[k] = {
          config: activa,
          cuenta: ini ? valor(ini, "core", "account") : null,
          proyecto: ini ? valor(ini, "core", "project") : null,
          ...(kc ? kube(kc) : { ctx: null, ns: null }),
        };
      } catch (e) {
        this.datos[k] = { error: String(e?.message ?? e).slice(0, 80) };
      } finally {
        this.ocupado = false;
      }
      cx.notify();
    });
  }

  linea(t, id, etiqueta, texto, nota) {
    const peligro = texto && PELIGRO.test(texto);
    return h_flex().id(id).gap(6).text_size(11).items_center().children([
      div().w(42).text_color(t.dim).child(etiqueta),
      div().flex_1().truncate().text_color(!texto ? t.dim : peligro ? t.ansi1 : t.foreground)
        .when(peligro, (el) => el.font_semibold()).child(texto ?? "—"),
      div().text_color(t.dim).truncate().child(nota ?? ""),
    ]);
  }

  render() {
    const t = theme();
    const d = this.datos[this.maquina() ?? ""];
    const cuerpo = !d
      ? [div().text_size(11).text_color(t.dim).child("Leyendo…")]
      : d.error
        ? [div().text_size(11).text_color(t.ansi1).truncate().child(d.error)]
        : [
            this.linea(t, "gcp", "GCP", d.proyecto, d.config),
            this.linea(t, "cuenta", "Cuenta", d.cuenta),
            this.linea(t, "k8s", "K8s", d.ctx, d.ctx ? d.ns : "sin kubeconfig"),
          ];
    return v_flex().id("root").size_full().bg(t.chrome).px(12).py(8).gap(7).children(cuerpo);
  }
}
