// Adaptado de PostHog/herdr@b3d6059 (claude-usage, MIT) para kr0nicas/dotfiles.
//
// El original corre todo en este ordenador con /bin/sh y engancha tap.sh en el statusLine de
// ~/.claude/settings.json con «Connect». Aquí no vale ninguna de las dos cosas:
//   - Herdr corre en Windows, sin /bin/sh, y los agentes viven en otras máquinas (wsl, contabo,
//     mac-dev), cada una con su ~/.claude.
//   - ~/.claude/settings.json es un symlink al repo público: Connect escribiría ahí una ruta
//     absoluta de este ordenador.
// Así que el statusline versionado (config/claude/statusline.sh) guarda la entrada de cada sesión
// en ~/.cache/claude-usage/sessions/<id>.json de su máquina, y este archivo la lee de cada máquina
// conectada con exec({ on }). Connect y Disconnect no tocan nada: lo gestiona dotfiles.
import { exec, hc, readTextFile, machines, window } from "herdr";

const REPORTS = ".cache/claude-usage/sessions";
const MARKER = "claude-usage";            // statusline.sh lo contiene si guarda los informes
const CHUNK = 4 * 1024 * 1024;
const KEEP_DAYS = 8;
const SEP = "\u001e";

export const WINDOWS = [
  { key: "five_hour", label: "5h", long: "5 hours", title: "5-hour Claude limit" },
  { key: "seven_day", label: "week", long: "Week", title: "Weekly Claude limit" },
  { key: "spend_limit", label: "spend", long: "Spend", title: "Claude spend limit" },
];

const parse = (text) => {
  if (text == null || text === "") return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export function utf8Len(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}

// --- Máquinas -------------------------------------------------------------------------------

const onWindows = () => window()?.platform === "windows";

// Dónde hay Claude Code que leer: las máquinas conectadas y, salvo en Windows, este ordenador (null).
export function targets() {
  const out = machines().filter((m) => m.name && m.layout === "ready").map((m) => m.name);
  if (!onWindows()) out.unshift(null);
  return out;
}

export const machineOf = (address) => (address.includes("/") ? address.split("/")[0] : null);

// Se puede leer una sesión de esa máquina (en Windows, las locales no: no hay /bin/sh).
export const reachable = (machine) => machine != null || !onWindows();

// Donde preguntar por la cuenta: este ordenador si puede, si no wsl, si no la primera conectada.
export function authMachine() {
  const t = targets();
  if (t.includes(null)) return null;
  return t.includes("wsl") ? "wsl" : t[0] ?? null;
}

const homes = new Map();
async function homeOn(on) {
  if (homes.has(on ?? "")) return homes.get(on ?? "");
  const r = await exec("/bin/sh", ["-c", 'printf %s "$HOME"'], { on, timeout: 15000 });
  if (r.code !== 0 || !r.stdout) throw new Error(`HOME? (${on ?? "local"})`);
  homes.set(on ?? "", r.stdout);
  return r.stdout;
}

const sh = (script, args, on, timeout = 20000) => exec("/bin/sh", ["-c", script, "sh", ...args], { on, timeout });

// --- Cuenta y conexión ----------------------------------------------------------------------

// claude vive en ~/.local/bin, que un sh no interactivo no tiene en el PATH.
const CLAUDE = 'c="$(command -v claude || echo "$HOME/.local/bin/claude")"; [ -x "$c" ] || exit 127; exec "$c" "$@"';

export async function auth() {
  const on = authMachine();
  if (on === undefined || (on === null && onWindows())) return { missing: true, error: "No hay ninguna máquina con Claude Code conectada." };
  try {
    const r = await sh(CLAUDE, ["auth", "status", "--json"], on, 30000);
    if (r.code === 127) return { missing: true, error: "Claude Code no está instalado en " + (on ?? "este ordenador") };
    const s = parse(r.stdout.trim());
    if (s && typeof s === "object") {
      s.machine = on;
      if (!s.configDirectory) s.configDirectory = `${await homeOn(on)}/.claude`;
      return s;
    }
    return { error: (r.stderr || r.stdout).trim().split("\n").pop() || `claude exited ${r.code}` };
  } catch (e) {
    return { missing: true, error: String(e?.message ?? e) };
  }
}

export const configDir = (a) => a?.configDirectory ?? "~/.claude";
export const projectsDir = (a) => a?.projectsDirectory || `${configDir(a)}/projects`;

// Lo que el diálogo muestra como «statusline».
export const tapPath = () => "~/.claude/statusline.sh (dotfiles)";

// Conectado = el statusline de la máquina de la cuenta guarda los informes.
export async function connection() {
  const on = authMachine();
  const home = await homeOn(on);
  const path = `${home}/.claude/settings.json`;
  const settings = parse(await readTextFile(path, { on }).catch(() => null)) ?? {};
  const script = (await readTextFile(`${home}/.claude/statusline.sh`, { on }).catch(() => null)) ?? "";
  const command = settings.statusLine?.command ?? "";
  return { path, settings, connected: script.includes(MARKER), command, legacy: false };
}

const MANAGED = "Lo gestiona dotfiles: config/claude/statusline.sh guarda los límites en cada máquina con un git pull.";
export async function connect() { throw new Error(MANAGED); }
export async function disconnect() { throw new Error(MANAGED); }
export async function upgrade() {}
export async function ensureDataDir() {}

// --- Informes de statusline -----------------------------------------------------------------

export async function clearReports() {
  await Promise.all(targets().map((on) => sh('find "$HOME/$1" -name "*.json" -delete 2>/dev/null; true', [REPORTS], on).catch(() => null)));
}

export async function prune() {
  await Promise.all(targets().map((on) => sh('find "$HOME/$1" -name "*.json" -mtime +"$2" -delete 2>/dev/null; true', [REPORTS, String(KEEP_DAYS)], on).catch(() => null)));
}

const READ_ALL = 'for f in "$HOME/$1"/*.json; do [ -f "$f" ] || continue; cat "$f"; printf "\\n$2\\n"; done';

// Cada sesión informa de los mismos límites de la cuenta: por ventana, el resets_at más reciente
// y, a igualdad, el porcentaje más alto (la regla del original), sumando todas las máquinas.
export async function limits() {
  const windows = {};
  const sessions = new Map();
  let reports = 0;
  const per = await Promise.all(targets().map((on) => sh(READ_ALL, [REPORTS, SEP], on).then((r) => ({ on, r })).catch(() => null)));
  for (const x of per) {
    if (!x || x.r.code !== 0) continue;
    for (const chunk of x.r.stdout.split(SEP)) {
      const p = parse(chunk.trim());
      if (!p) continue;
      reports++;
      if (p.session_id) sessions.set(p.session_id, { transcript: p.transcript_path ?? null, model: p.model?.display_name ?? null, machine: x.on });
      for (const { key } of WINDOWS) {
        const w = p.rate_limits?.[key];
        if (!w || typeof w.used_percentage !== "number") continue;
        const resets = typeof w.resets_at === "number" ? w.resets_at : 0;
        const best = windows[key];
        if (!best || resets > best.resets || (resets === best.resets && w.used_percentage > best.used)) {
          windows[key] = { used: w.used_percentage, resets };
        }
      }
    }
  }
  return { windows, sessions, reports };
}

// --- Sesiones y transcripts -----------------------------------------------------------------

export async function sessionOf(address) {
  const on = machineOf(address);
  if (!reachable(on)) return null;
  const r = await hc(["get", address, "--json"]);
  const pid = parse(r.stdout)?.foreground?.pid;
  if (!pid) return null;
  const home = await homeOn(on);
  return parse(await readTextFile(`${home}/.claude/sessions/${pid}.json`, { on }).catch(() => null))?.sessionId ?? null;
}

export async function findTranscript(on, sid) {
  const r = await sh('for f in "$HOME"/.claude/projects/*/"$1".jsonl; do [ -f "$f" ] && { printf %s "$f"; exit 0; }; done; exit 1', [sid], on).catch(() => null);
  return r?.code === 0 && r.stdout ? r.stdout : null;
}

const READ = [
  '[ -r "$1" ] || exit 3',
  'size="$(wc -c < "$1" | tr -d " ")" || exit 3',
  '[ -n "$size" ] || exit 3',
  'printf "%s\\n" "$size"',
  'tail -c +"$2" "$1" | head -c "$3"',
].join("\n");

const LINE_END = [
  'n="$(tail -c +"$2" "$1" | head -n 1 | wc -c | tr -d " ")" || exit 3',
  '[ -n "$n" ] && [ "$n" -gt 0 ] || exit 3',
  '[ "$(tail -c +"$(($2 + n - 1))" "$1" | head -c 1 | wc -l | tr -d " ")" = 1 ] || exit 4',
  'printf "%s\\n" "$n"',
].join("\n");

const fresh = () => ({ offset: 0, seen: new Set(), output: 0, input: 0, cacheRead: 0, model: null });

export class Totals {
  constructor() {
    this.files = new Map();   // "<máquina>|<ruta>" -> estado de lectura
  }

  async of(transcript, on) {
    const base = transcript.replace(/\.jsonl$/, "");
    const ls = await sh('for f in "$1"/subagents/*.jsonl; do [ -f "$f" ] && printf "%s\\n" "$f"; done; true', [base], on).catch(() => null);
    const subs = (ls?.stdout ?? "").split("\n").filter(Boolean);
    const files = [transcript, ...subs];
    const sizes = await this.sizes(files, on);
    const sum = { output: 0, input: 0, cacheRead: 0, model: null };
    for (const file of files) {
      const known = this.files.get(`${on ?? ""}|${file}`);
      const s = known && sizes.get(file) === known.offset ? known : await this.read(file, on);
      sum.output += s.output;
      sum.input += s.input;
      sum.cacheRead += s.cacheRead;
      if (file === transcript) sum.model = s.model;
    }
    return sum;
  }

  async sizes(files, on) {
    const out = new Map();
    const r = await exec("wc", ["-c", "--", ...files], { on }).catch(() => null);
    for (const line of (r?.stdout ?? "").split("\n")) {
      const m = /^\s*(\d+)\s+(.+)$/.exec(line);
      if (m && files.includes(m[2])) out.set(m[2], Number(m[1]));
    }
    return out;
  }

  async read(file, on) {
    const key = `${on ?? ""}|${file}`;
    let s = this.files.get(key);
    if (!s) {
      s = fresh();
      this.files.set(key, s);
    }
    for (let i = 0; i < 8; i++) {
      const r = await sh(READ, [file, String(s.offset + 1), String(CHUNK)], on, 60000).catch(() => null);
      if (!r || r.code !== 0) break;
      const cut = r.stdout.indexOf("\n");
      if (cut < 1 || !/^\d+$/.test(r.stdout.slice(0, cut))) break;
      const size = Number(r.stdout.slice(0, cut));
      const body = r.stdout.slice(cut + 1);
      if (!Number.isFinite(size)) break;
      if (size < s.offset) {
        Object.assign(s, fresh());
        continue;
      }
      if (!body) break;
      const end = body.lastIndexOf("\n");
      if (end < 0) {
        if (size - s.offset <= CHUNK) break;
        const n = await this.lineLength(file, s.offset, on);
        if (!n) break;
        s.offset += n;
        continue;
      }
      const text = body.slice(0, end + 1);
      s.offset += utf8Len(text);
      for (const line of text.split("\n")) this.take(s, line);
      if (s.offset >= size) break;
    }
    return s;
  }

  async lineLength(file, offset, on) {
    const r = await sh(LINE_END, [file, String(offset + 1)], on).catch(() => null);
    const n = r?.code === 0 ? Number(r.stdout.trim()) : 0;
    return Number.isInteger(n) && n > 0 ? n : 0;
  }

  take(s, line) {
    if (!line.includes('"usage"')) return;
    const r = parse(line);
    const m = r?.message;
    if (!m?.usage || m.model === "<synthetic>") return;
    const key = m.id ?? r.requestId ?? r.uuid;
    if (key) {
      if (s.seen.has(key)) return;
      s.seen.add(key);
    }
    const u = m.usage;
    s.output += u.output_tokens ?? 0;
    s.input += (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0);
    s.cacheRead += u.cache_read_input_tokens ?? 0;
    if (m.model) s.model = m.model;
  }
}

export function modelName(id, fallback) {
  const m = /claude-([a-z]+)-(\d+)(?:-(\d+))?/.exec(id ?? "");
  if (m) return m[3] ? `${m[1]} ${m[2]}.${m[3]}` : `${m[1]} ${m[2]}`;
  return (fallback ?? id ?? "").toLowerCase();
}

// argv para una pestaña que ejecuta `claude <args>` aunque ~/.local/bin no esté en el PATH.
export const claudeArgv = (args) => ["/bin/sh", "-c", CLAUDE, "claude", ...args];
