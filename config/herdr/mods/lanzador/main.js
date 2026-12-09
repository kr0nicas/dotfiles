// Lanzador: rama + agente + tarea, y crea un worktree nuevo con ese agente
// arrancado en su primera pestaña. Se abre desde la paleta ("Agente en un
// worktree nuevo"). Delega en el diálogo `worktree` de Herdr, que ya sabe
// dónde van los checkouts y en qué máquina: aquí solo se eligen los datos.
// Los agentes salen de knownAgents() de la máquina del espacio: solo los instalados.
import { View, div } from "gpui-kit";
import { v_flex, h_flex, InputState, Input } from "gpui-base";
import { props, closeOverlay, openOverlay, theme, focused, spaces, panes, knownAgents, checking } from "herdr";

export default class Lanzador extends View {
  init(_props, cx) {
    this.agentes = null;
    this.elegido = null;
    this.error = null;
    this.rama = InputState.new({ placeholder: "feat/zshrc-algo" });
    this.tarea = InputState.new({ placeholder: "Qué tiene que hacer (opcional)" });
    for (const i of [this.rama, this.tarea]) i.on("change", (_e, cx) => cx.notify());
    this.rama.on("submit", () => this.tarea.focus());
    this.tarea.on("submit", () => this.lanzar());
    this.handle = cx.focus_handle();
    this.rama.focus();
    cx.timer.after(150, () => this.rama.focus());
    if (checking()) return;
    const on = this.espacio()?.machine ?? null;
    cx.spawn(async (cx) => {
      try {
        this.agentes = (await knownAgents({ on })).filter((a) => a.installed);
        this.elegido = this.agentes.find((a) => /claude/i.test(a.name))?.name ?? this.agentes[0]?.name ?? null;
      } catch (e) {
        this.error = String(e?.message ?? e).slice(0, 100);
        this.agentes = [];
      }
      cx.notify();
    });
  }

  espacio() {
    return spaces().find((s) => s.id === focused()?.space) ?? null;
  }

  lanzar() {
    const rama = this.rama.value().trim();
    const agente = this.agentes?.find((a) => a.name === this.elegido);
    if (!rama) { this.error = "Falta la rama."; return; }
    if (!agente) { this.error = "No hay ningún agente instalado en esta máquina."; return; }
    const tarea = this.tarea.value().trim();
    const sp = this.espacio();
    closeOverlay(props().overlay);
    openOverlay({
      mod: "worktree", kind: "dialog", width: 460, height: 280,
      props: {
        space: sp?.id,
        folder: panes().find((p) => p.focused)?.cwd,
        action: "new",
        branch: rama,
        tab: agente.name,
        argv: tarea ? [...agente.run, tarea] : agente.run,
      },
    });
  }

  render() {
    const t = theme();
    const etiqueta = (txt) => div().pt(12).pb(6).text_size(11.5).text_color(t.dim).child(txt);
    const campo = (state) => Input.new(state).h(34).px(10).rounded(8).border_1().border_color(t.input)
      .bg(t.background).text_size(12.8).text_color(t.foreground);
    const boton = (id, txt, primario, accion) => h_flex().id(id).h(32).px(14).items_center().rounded(8)
      .border_1().border_color(primario ? t.solid : t.input).bg(primario ? t.solid : t.raised)
      .text_color(primario ? t.solid_foreground : t.foreground).text_size(12.5).cursor_pointer()
      .hover((s) => s.opacity(0.88)).on_click(accion).child(txt);

    const chips = this.agentes === null
      ? [div().text_size(12).text_color(t.dim).child("Buscando agentes…")]
      : this.agentes.length === 0
        ? [div().text_size(12).text_color(t.ansi1).child("Ninguno instalado en esta máquina")]
        : this.agentes.map((a) => {
            const sel = a.name === this.elegido;
            return h_flex().id(`ag-${a.name}`).h(28).px(10).items_center().rounded(14).cursor_pointer()
              .border_1().border_color(sel ? t.accent : t.input).bg(sel ? t.selected : t.raised)
              .text_size(12).text_color(sel ? t.foreground : t.muted)
              .on_click((_e, cx) => { this.elegido = a.name; cx.notify(); }).child(a.name);
          });

    return v_flex().id("lanzador").track_focus(this.handle)
      .on_key_down((e, cx) => { if (e.key === "escape") { closeOverlay(props().overlay); cx.stop_propagation(); } })
      .size_full().p(18).bg(t.popover).text_color(t.foreground)
      .child(h_flex().items_center()
        .child(div().flex_1().text_size(15).font_semibold().child("Agente en un worktree nuevo"))
        .child(div().text_size(11).text_color(t.dim).child(this.espacio()?.machine ?? "Este ordenador")))
      .child(etiqueta("Rama"))
      .child(campo(this.rama))
      .child(etiqueta("Agente"))
      .child(h_flex().gap(6).flex_wrap().children(chips))
      .child(etiqueta("Tarea"))
      .child(campo(this.tarea))
      .when(Boolean(this.error), (el) => el.child(div().pt(8).text_size(11.5).text_color(t.ansi1).child(this.error)))
      .child(h_flex().pt(18).gap(8).justify_end()
        .child(boton("cancelar", "Cancelar", false, () => closeOverlay(props().overlay)))
        .child(boton("crear", "Crear", true, (_e, cx) => { this.lanzar(); cx.notify(); })));
  }
}
