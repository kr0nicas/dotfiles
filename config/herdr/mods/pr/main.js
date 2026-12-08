// PR: la pull request de la rama del panel enfocado y el estado de sus checks,
// con `gh` en la máquina de ese espacio. Clic: abre la PR en el navegador.
// Se consulta al cambiar de rama o carpeta, y si no, cada 60 s.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { exec, focused, spaces, panes, theme, window, checking } from "herdr";

const CADA_MS = 5000;
const CADUCA_MS = 60000;
const CAMPOS = "number,title,state,isDraft,url,reviewDecision,statusCheckRollup";

// Un check es CheckRun (status/conclusion) o StatusContext (state).
const estadoCheck = (c) => {
  const v = (c.conclusion || c.state || c.status || "").toUpperCase();
  if (["SUCCESS", "NEUTRAL", "SKIPPED"].includes(v)) return "ok";
  if (["FAILURE", "ERROR", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED", "STARTUP_FAILURE"].includes(v)) return "falla";
  return "pendiente";
};

export default class Pr extends View {
  init(_props, cx) {
    this.cache = {};   // clave -> { at, pr | sinPr | error }
    cx.timer.every(CADA_MS, (cx) => this.refrescar(cx));
    this.refrescar(cx);
  }

  // Dónde mirar: la carpeta viva del panel enfocado y la rama que Herdr ya conoce.
  contexto() {
    const f = focused();
    const sp = spaces().find((s) => s.id === f?.space);
    const pane = panes().find((p) => p.pane === f?.pane);
    const cwd = f?.cwd || pane?.cwd || sp?.folder || null;
    const rama = pane?.branch ?? sp?.branch ?? null;
    return { on: sp?.machine ?? null, cwd, rama, clave: `${sp?.machine ?? ""}|${cwd}|${rama}` };
  }

  refrescar(cx) {
    if (checking() || this.ocupado || window()?.visible === false) return;
    const c = this.contexto();
    if (!c.cwd) return;
    const previo = this.cache[c.clave];
    if (previo && Date.now() - previo.at < CADUCA_MS) return;
    this.ocupado = true;
    cx.spawn(async (cx) => {
      try {
        const r = await exec("gh", ["pr", "view", "--json", CAMPOS], { cwd: c.cwd, on: c.on, timeout: 20000 });
        if (r.code === 0) {
          this.cache[c.clave] = { at: Date.now(), pr: JSON.parse(r.stdout) };
        } else {
          const err = r.stderr.trim();
          const sinPr = /no pull requests? found|not a git repository|no default remote/i.test(err);
          this.cache[c.clave] = sinPr
            ? { at: Date.now(), sinPr: /not a git/i.test(err) ? "No es un repo git" : "Sin PR para esta rama" }
            : { at: Date.now(), error: /auth login|not logged/i.test(err) ? "gh sin sesión en esta máquina" : err.split("\n")[0].slice(0, 90) };
        }
      } catch (e) {
        const msg = String(e?.message ?? e);
        this.cache[c.clave] = { at: Date.now(), error: /not found|cannot start|ENOENT/i.test(msg) ? "gh no está instalado aquí" : msg.slice(0, 90) };
      } finally {
        this.ocupado = false;
      }
      cx.notify();
    });
  }

  render() {
    const t = theme();
    const c = this.contexto();
    const d = this.cache[c.clave];
    const raiz = v_flex().id("root").size_full().bg(t.chrome).px(12).py(8).gap(6).text_size(11);
    const nota = (txt, color) => div().text_color(color ?? t.dim).truncate().child(txt);

    if (!c.cwd) return raiz.child(nota("Sin carpeta"));
    if (!d) return raiz.child(nota("Consultando gh…"));
    if (d.error) return raiz.child(nota(d.error, t.ansi1));
    if (d.sinPr) return raiz.children([nota(c.rama ? `Rama ${c.rama}` : "Sin rama"), nota(d.sinPr)]);

    const pr = d.pr;
    const checks = (pr.statusCheckRollup ?? []).map(estadoCheck);
    const n = (k) => checks.filter((x) => x === k).length;
    const ciColor = n("falla") ? t.ansi1 : n("pendiente") ? t.ansi3 : checks.length ? t.ansi2 : t.dim;
    const ciTexto = !checks.length ? "sin checks"
      : n("falla") ? `${n("falla")} fallan · ${n("ok")}/${checks.length}`
      : n("pendiente") ? `${n("pendiente")} en curso · ${n("ok")}/${checks.length}`
      : `${checks.length} ok`;
    const estado = pr.isDraft ? "borrador" : { OPEN: "abierta", MERGED: "mergeada", CLOSED: "cerrada" }[pr.state] ?? pr.state;
    const review = { APPROVED: "aprobada", CHANGES_REQUESTED: "cambios pedidos", REVIEW_REQUIRED: "falta review" }[pr.reviewDecision] ?? "";

    return raiz
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      .on_click((_e, cx) => cx.open_url(pr.url))
      .children([
        h_flex().gap(6).children([
          div().text_color(t.accent).font_semibold().child(`#${pr.number}`),
          div().flex_1().truncate().text_color(t.foreground).child(pr.title),
        ]),
        h_flex().gap(6).children([
          div().w(7).h(7).rounded(4).bg(ciColor),
          div().text_color(t.muted).child(ciTexto),
        ]),
        h_flex().justify_between().children([
          div().text_color(t.dim).child(estado),
          div().text_color(pr.reviewDecision === "CHANGES_REQUESTED" ? t.ansi3 : t.dim).child(review),
        ]),
      ]);
  }
}
