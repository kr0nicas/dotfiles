// Visor Markdown: un panel con el archivo renderizado. Lo abre link.js con
// props { file, on }. Se relee cada 3 s mientras la ventana se ve, así que
// sigue los cambios que hagas (o haga un agente) en el archivo.
import { View, div } from "gpui-kit";
import { v_flex, h_flex, TextView } from "gpui-base";
import { props, theme, window, checking, readTextFile } from "herdr";

const CADA_MS = 3000;

export default class VisorMd extends View {
  init(_props, cx) {
    this.texto = null;
    this.error = null;
    cx.timer.every(CADA_MS, (cx) => this.leer(cx));
    this.leer(cx);
  }

  leer(cx) {
    const p = props() ?? {};
    if (checking() || !p.file || window()?.visible === false) return;
    cx.spawn(async (cx) => {
      try {
        const t = await readTextFile(p.file, { on: p.on ?? null });
        if (t === null) throw new Error("No existe o no se puede leer");
        if (t === this.texto && !this.error) return;
        this.texto = t;
        this.error = null;
      } catch (e) {
        this.error = String(e?.message ?? e).slice(0, 120);
      }
      cx.notify();
    });
  }

  render() {
    const t = theme();
    const p = props() ?? {};
    const nombre = (p.file ?? "").split("/").pop();
    const cabecera = h_flex().h(30).px(12).gap(8).items_center().border_b_1().border_color(t.border)
      .child(div().flex_1().truncate().text_size(12).text_color(t.foreground).child(nombre))
      .child(div().text_size(11).text_color(t.dim).truncate().child(p.on ?? ""));
    const cuerpo = this.error
      ? div().p(16).text_size(12).text_color(t.ansi1).child(this.error)
      : this.texto === null
        ? div().p(16).text_size(12).text_color(t.dim).child("Cargando…")
        : div().id("scroll").flex_1().min_h(0).overflow_y_scrollbar().px(20).py(14).text_size(13.5)
            .text_color(t.foreground).child(TextView.markdown("md", this.texto).selectable(true));
    return v_flex().id("root").size_full().bg(t.background).child(cabecera).child(cuerpo);
  }
}
