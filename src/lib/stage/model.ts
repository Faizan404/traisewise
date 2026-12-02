/**
 * Stage model: turns a scenario's ops into a scene (nodes + links) for any step.
 * Pure TypeScript with no DOM access, so the renderer and the content validator
 * compute exactly the same geometry.
 *
 * Ops (tuples, written in YAML):
 *   [box, id, x, y, label, w?, sub?]    value box
 *   [var, id, x, y, label, w?]          variable name tag
 *   [chip, id, x, y, label, w?]         small token / message
 *   [note, id, x, y, text]              plain text ("\n" for a new line)
 *   [frame, id, x, y, w, h, title]      container
 *   [set, id, {label, x, y, w, h, sub}] update a node
 *   [move, id, x, y]
 *   [del, "id1 id2"]                    remove nodes and their links
 *   [link, from, to, label?, cls?]      arrow
 *   [unlink, from, to]
 *   [cls, "id1 id2", ok|err|warn|hl|dim|""]
 *   [clear]
 */
import type { Op, Scenario } from "@/lib/content/schema";

export const CANVAS = { w: 680, h: 420 } as const;
const CHAR_W = 8.4;

export type NodeKind = "box" | "var" | "chip" | "note" | "frame";

export interface SceneNode {
  id: string;
  k: NodeKind;
  x: number;
  y: number;
  w: number;
  h: number;
  fixedW: number;
  label: string;
  sub: string;
  cls: string;
  hlNow?: boolean;
}

export interface SceneLink {
  from: string;
  to: string;
  label: string;
  cls: string;
}

export interface Scene {
  n: Record<string, SceneNode>;
  l: Record<string, SceneLink>;
}

export interface Frame {
  scene: Scene;
  out: string;
}

const longest = (label: string) => label.split("\n").reduce((a, s) => Math.max(a, s.length), 0);

export function autoW(label: string, k: NodeKind): number {
  const base = k === "chip" ? 16 : 24;
  return Math.max(k === "chip" ? 30 : 44, Math.round(longest(label) * CHAR_W + base));
}

export function autoH(label: string, k: NodeKind): number {
  if (k === "chip") return 26;
  return 38 + (label.split("\n").length - 1) * 18;
}

/** Rough height used by the overlap check for notes (text has no box). */
export const noteH = (label: string) => 16 * label.split("\n").length;
export const noteW = (label: string) => longest(label) * 7.2;

const str = (v: unknown) => (v == null ? "" : String(v));
const num = (v: unknown) => Number(v ?? 0);
const ids = (v: unknown) => str(v).split(" ").filter(Boolean);

export type OpIssue = (message: string) => void;

/** Apply one op to a scene. `issue` is called for ops that reference unknown ids. */
export function applyOp(scene: Scene, op: Op, issue?: OpIssue): void {
  const [t, ...a] = op as [string, ...unknown[]];
  const need = (id: string) => {
    if (!scene.n[id]) issue?.(`${t}: no node "${id}"`);
    return scene.n[id];
  };
  switch (t) {
    case "box":
    case "var":
    case "chip": {
      const [id, x, y, label, w, sub] = a;
      const text = str(label);
      scene.n[str(id)] = {
        id: str(id), k: t, x: num(x), y: num(y), label: text,
        w: Math.max(num(w), autoW(text, t)), fixedW: num(w), h: autoH(text, t), sub: str(sub), cls: "",
      };
      break;
    }
    case "note": {
      const [id, x, y, text] = a;
      scene.n[str(id)] = { id: str(id), k: "note", x: num(x), y: num(y), label: str(text), w: 10, h: 10, fixedW: 0, sub: "", cls: "" };
      break;
    }
    case "frame": {
      const [id, x, y, w, h, title] = a;
      scene.n[str(id)] = { id: str(id), k: "frame", x: num(x), y: num(y), w: num(w), h: num(h), label: str(title), fixedW: 0, sub: "", cls: "" };
      break;
    }
    case "set": {
      const n = need(str(a[0]));
      if (!n) break;
      const patch = { ...(a[1] as Record<string, string | number>) };
      if (patch.label != null) {
        const label = str(patch.label);
        n.label = label;
        if (n.k !== "frame" && n.k !== "note") {
          if (patch.w == null) n.w = Math.max(n.fixedW, autoW(label, n.k));
          if (patch.h == null) n.h = autoH(label, n.k);
        }
      }
      for (const key of ["x", "y", "w", "h"] as const) if (patch[key] != null) n[key] = num(patch[key]);
      if (patch.sub != null) n.sub = str(patch.sub);
      if (patch.cls != null) n.cls = str(patch.cls);
      break;
    }
    case "move": {
      const n = need(str(a[0]));
      if (n) { n.x = num(a[1]); n.y = num(a[2]); }
      break;
    }
    case "del":
      for (const id of ids(a[0])) {
        need(id);
        delete scene.n[id];
        for (const key in scene.l) if (scene.l[key].from === id || scene.l[key].to === id) delete scene.l[key];
      }
      break;
    case "link": {
      const [from, to, label, cls] = a.map(str);
      need(from); need(to);
      scene.l[`${from}>${to}`] = { from, to, label, cls };
      break;
    }
    case "unlink":
      delete scene.l[`${str(a[0])}>${str(a[1])}`];
      break;
    case "cls":
      for (const id of ids(a[0])) { const n = need(id); if (n) n.cls = str(a[1]); }
      break;
    case "clear":
      scene.n = {};
      scene.l = {};
      break;
    default:
      issue?.(`unknown op "${t}"`);
  }
}

/** The scene and console output after step k (steps replay from the start). */
export function computeFrame(scenario: Scenario, k: number): Frame {
  const scene: Scene = { n: {}, l: {} };
  const out: string[] = [];
  for (let i = 0; i <= k; i++) {
    const step = scenario.steps[i];
    for (const op of step.do ?? []) applyOp(scene, op);
    if (step.out != null) out.push(step.out);
  }
  for (const id of ids(scenario.steps[k].hl)) if (scene.n[id]) scene.n[id].hlNow = true;
  return { scene, out: out.join(scenario.outJoin ?? "\n") };
}

export const lineRange = (line: number | [number, number] | undefined): [number, number] | null =>
  line == null ? null : Array.isArray(line) ? line : [line, line];
