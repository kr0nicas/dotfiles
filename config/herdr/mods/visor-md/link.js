// Ctrl+clic en un .md de la terminal: lo abre renderizado en un panel a la derecha.
// Vale para terminales locales y remotas: si Herdr no resuelve la ruta (remota),
// se arma con el texto del enlace y la carpeta de la terminal.
import { run } from "herdr";

export async function handleLink({ link, source }) {
  if (link.kind !== "file") return "pass";
  let ruta = link.path;
  if (!ruta) {
    const crudo = link.raw.replace(/^file:\/\//, "").replace(/[:#].*$/, "");
    if (!crudo || /^[a-z]+:/i.test(crudo)) return "pass";
    ruta = crudo.startsWith("/") ? crudo : source.cwd ? `${source.cwd.replace(/\/$/, "")}/${crudo.replace(/^\.\//, "")}` : null;
  }
  if (!ruta || !source.pane) return "pass";
  run("pane.split", { direction: "right", pane: source.pane, mod: "visor-md", props: { file: ruta, on: source.machine } });
  return "handled";
}
