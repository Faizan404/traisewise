/**
 * Stage renderer: draws a scene into SVG and animates changes with GSAP.
 * React renders the static shell (tabs, code lines, controls); this class owns
 * the parts that animate: SVG nodes and links, the code highlight bar, the
 * caption, the output console and the progress fill.
 */
import { gsap } from "gsap";
import type { Scenario } from "@/lib/content/schema";
import { computeFrame, lineRange, type Scene, type SceneLink, type SceneNode } from "./model";

const NS = "http://www.w3.org/2000/svg";

export interface StageElements {
  svg: SVGSVGElement;
  frames: SVGGElement;
  links: SVGGElement;
  nodes: SVGGElement;
  code: HTMLElement;
  lines: HTMLElement;
  bar: HTMLElement;
  caption: HTMLElement;
  output: HTMLElement;
  fill: HTMLElement | null;
}

export interface StageOptions {
  loop?: boolean;
  interval?: number;
  markerId: string;
}

export interface StageState {
  step: number;
  total: number;
  playing: boolean;
}

interface NodeView {
  g: SVGGElement;
  inner: SVGGElement;
  k: SceneNode["k"];
  rect?: SVGRectElement;
  text: SVGTextElement;
  sub?: SVGTextElement;
  cur: { x: number; y: number; w: number; h: number };
  label?: string;
  seen?: boolean;
}

interface LinkView {
  g: SVGGElement;
  path: SVGPathElement;
  text: SVGTextElement;
  data: SceneLink;
  fresh: boolean;
}

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.appendChild(e);
  return e;
}

function clip(c: { x: number; y: number }, hw: number, hh: number, tx: number, ty: number, pad: number) {
  const dx = tx - c.x;
  const dy = ty - c.y;
  if (!dx && !dy) return { ...c };
  const t = Math.min(dx ? (hw + pad) / Math.abs(dx) : Infinity, dy ? (hh + pad) / Math.abs(dy) : Infinity);
  return { x: c.x + dx * t, y: c.y + dy * t };
}

export class StageEngine {
  private scenario: Scenario | null = null;
  private k = -1;
  private views: Record<string, NodeView> = {};
  private lviews: Record<string, LinkView> = {};
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly reduce: boolean;
  private readonly opts: Required<StageOptions>;

  constructor(private readonly $: StageElements, opts: StageOptions, private readonly onChange: (s: StageState) => void) {
    this.opts = { loop: false, interval: 2100, ...opts };
    this.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** Call after React has rendered the scenario's code lines. */
  load(scenario: Scenario) {
    this.pause();
    this.scenario = scenario;
    for (const id in this.views) this.views[id].g.remove();
    for (const key in this.lviews) this.lviews[key].g.remove();
    this.views = {};
    this.lviews = {};
    this.k = -1;
    this.go(0, true);
  }

  get playing() {
    return this.timer !== null;
  }

  private emit() {
    this.onChange({ step: this.k, total: this.scenario?.steps.length ?? 0, playing: this.playing });
  }

  next() {
    if (!this.scenario) return;
    if (this.k < this.scenario.steps.length - 1) this.go(this.k + 1);
    else if (this.opts.loop) this.go(0);
  }

  prev() {
    this.go(this.k - 1);
  }

  play() {
    if (!this.scenario || this.playing) return;
    if (this.k >= this.scenario.steps.length - 1) this.go(0);
    const tick = () => {
      const steps = this.scenario!.steps;
      if (this.k >= steps.length - 1 && !this.opts.loop) {
        this.pause();
        return;
      }
      this.next();
      this.timer = setTimeout(tick, steps[this.k]?.wait ?? this.opts.interval);
    };
    this.timer = setTimeout(tick, this.opts.interval * 0.6);
    this.emit();
  }

  pause() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.emit();
  }

  destroy() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    for (const v of Object.values(this.views)) gsap.killTweensOf([v.inner, v.cur, v.text]);
    gsap.killTweensOf([this.$.bar, this.$.caption, this.$.output, this.$.fill].filter(Boolean));
  }

  go(target: number, instant = false) {
    const sc = this.scenario;
    if (!sc) return;
    const k = Math.max(0, Math.min(sc.steps.length - 1, target));
    const back = k < this.k;
    this.k = k;
    const D = this.reduce || instant ? 0 : back ? 0.35 : 0.6;
    const { scene, out } = computeFrame(sc, k);
    const step = sc.steps[k];

    this.highlightLines(step.line, D);

    const cap = this.$.caption;
    cap.innerHTML = step.say;
    if (D) gsap.fromTo(cap, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });

    const o = this.$.output;
    if (o.textContent !== out) {
      o.textContent = out;
      if (D && step.out != null) gsap.fromTo(o, { backgroundColor: "rgba(242,179,61,.25)" }, { backgroundColor: "rgba(242,179,61,0)", duration: 0.9 });
    }
    o.parentElement?.classList.toggle("has-out", !!out);

    if (this.$.fill) gsap.to(this.$.fill, { scaleX: (k + 1) / sc.steps.length, duration: D * 0.6 });

    this.render(scene, D);
    this.emit();
  }

  private highlightLines(line: Parameters<typeof lineRange>[0], D: number) {
    const lines = Array.from(this.$.lines.children) as HTMLElement[];
    const bar = this.$.bar;
    lines.forEach((l) => l.classList.remove("is-on"));
    const range = lineRange(line);
    const first = range && lines[range[0] - 1];
    if (!range || !first) {
      gsap.to(bar, { opacity: 0, duration: D * 0.5 });
      return;
    }
    const last = lines[range[1] - 1] ?? first;
    for (let i = range[0] - 1; i <= range[1] - 1 && lines[i]; i++) lines[i].classList.add("is-on");
    const top = first.offsetTop + this.$.lines.offsetTop;
    const h = last.offsetTop + last.offsetHeight - first.offsetTop;
    gsap.to(bar, { y: top, height: h, opacity: 1, duration: D * 0.7, ease: "power2.out" });
    const box = this.$.code;
    if (top < box.scrollTop || top + h > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - 20, behavior: this.reduce ? "auto" : "smooth" });
    }
  }

  private render(scene: Scene, D: number) {
    for (const id in this.views) {
      if (scene.n[id]) continue;
      const v = this.views[id];
      delete this.views[id];
      gsap.killTweensOf(v.inner);
      gsap.to(v.inner, { opacity: 0, scale: 0.85, duration: D * 0.6, transformOrigin: "50% 50%", smoothOrigin: false, onComplete: () => v.g.remove() });
    }
    for (const id in scene.n) {
      const n = scene.n[id];
      let v = this.views[id];
      if (!v) {
        v = this.views[id] = this.create(n);
        this.place(v);
        gsap.fromTo(v.inner, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: D * 0.9, ease: "back.out(1.6)", transformOrigin: "50% 50%", smoothOrigin: false, clearProps: "transform" });
      } else {
        const view = v;
        gsap.killTweensOf(view.cur);
        if (D === 0) {
          Object.assign(view.cur, { x: n.x, y: n.y, w: n.w, h: n.h });
          this.place(view);
        } else {
          gsap.to(view.cur, { x: n.x, y: n.y, w: n.w, h: n.h, duration: D, ease: "power2.inOut", onUpdate: () => this.place(view) });
        }
      }
      this.update(v, n, D);
    }

    for (const key in this.lviews) {
      if (scene.l[key]) continue;
      const lv = this.lviews[key];
      delete this.lviews[key];
      gsap.to(lv.g, { opacity: 0, duration: D * 0.5, onComplete: () => lv.g.remove() });
    }
    for (const key in scene.l) {
      const L = scene.l[key];
      let lv = this.lviews[key];
      if (!lv) {
        const g = el("g", { class: "lk" }, this.$.links);
        lv = this.lviews[key] = { g, path: el("path", { class: "lk-p" }, g), text: el("text", { class: "lk-t" }, g), data: L, fresh: true };
      }
      lv.data = L;
      lv.g.setAttribute("class", `lk ${L.cls ? `is-${L.cls}` : ""}`);
      lv.path.setAttribute("marker-end", `url(#${this.opts.markerId}${L.cls === "hl" ? "-hl" : ""})`);
      lv.text.textContent = L.label;
    }
    this.drawLinks();
    for (const key in this.lviews) {
      const lv = this.lviews[key];
      if (lv.fresh && D) {
        const len = lv.path.getTotalLength();
        gsap.fromTo(lv.path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: D, ease: "power2.out", delay: D * 0.3, onComplete: () => { lv.path.style.strokeDasharray = ""; } });
        gsap.fromTo(lv.text, { opacity: 0 }, { opacity: 1, duration: D, delay: D * 0.6 });
      }
      lv.fresh = false;
    }
    if (D) gsap.to({}, { duration: D + 0.05, onUpdate: () => this.drawLinks() });
  }

  private create(n: SceneNode): NodeView {
    const g = el("g", {}, n.k === "frame" ? this.$.frames : this.$.nodes);
    const inner = el("g", {}, g);
    const cur = { x: n.x, y: n.y, w: n.w, h: n.h };
    if (n.k === "note") return { g, inner, k: n.k, cur, text: el("text", { class: "nd-note" }, inner) };
    if (n.k === "frame") {
      return { g, inner, k: n.k, cur, rect: el("rect", { class: "nd-frame", rx: 12 }, inner), text: el("text", { class: "nd-frame-t", x: 14, y: 22 }, inner) };
    }
    return {
      g, inner, k: n.k, cur,
      rect: el("rect", { class: `nd-${n.k}`, rx: n.k === "var" || n.k === "chip" ? 13 : 7 }, inner),
      text: el("text", { class: `nd-t nd-t-${n.k}`, "text-anchor": "middle", "dominant-baseline": "central" }, inner),
      sub: el("text", { class: "nd-sub", "text-anchor": "middle" }, inner),
    };
  }

  private update(v: NodeView, n: SceneNode, D: number) {
    v.g.setAttribute("class", ["nd", `k-${n.k}`, n.cls ? `is-${n.cls}` : "", n.hlNow ? "is-hl" : ""].join(" "));
    const changed = v.label !== n.label;
    v.label = n.label;
    if (changed) {
      v.text.textContent = "";
      const lines = n.label.split("\n");
      lines.forEach((line, i) => {
        const dy = n.k === "note" || n.k === "frame" ? (i === 0 ? 0 : "1.35em") : i === 0 ? `${-(lines.length - 1) * 0.65}em` : "1.3em";
        const attrs: Record<string, string | number> = { dy };
        if (n.k === "frame") attrs.x = 14;
        else if (n.k === "note") attrs.x = 0;
        else attrs.x = v.cur.w / 2;
        el("tspan", attrs, v.text).textContent = line;
      });
      if (D && v.seen && n.k !== "note" && n.k !== "frame") gsap.fromTo(v.text, { opacity: 0 }, { opacity: 1, duration: D * 0.8 });
    }
    if (v.sub) v.sub.textContent = n.sub;
    v.seen = true;
    if (n.hlNow && D) {
      gsap.fromTo(v.inner, { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: "50% 50%", smoothOrigin: false, clearProps: "transform", delay: D * 0.5, overwrite: "auto" });
    }
  }

  private place(v: NodeView) {
    const c = v.cur;
    v.g.setAttribute("transform", `translate(${c.x},${c.y})`);
    if (v.k === "note") {
      v.text.setAttribute("y", "14");
      return;
    }
    v.rect!.setAttribute("width", String(Math.max(0, c.w)));
    v.rect!.setAttribute("height", String(Math.max(0, c.h)));
    if (v.k === "frame") return;
    const cx = String(c.w / 2);
    v.text.setAttribute("x", cx);
    v.text.setAttribute("y", String(c.h / 2));
    v.sub!.setAttribute("x", cx);
    v.sub!.setAttribute("y", String(c.h + 15));
    v.text.querySelectorAll("tspan").forEach((t) => t.setAttribute("x", cx));
  }

  private drawLinks() {
    for (const key in this.lviews) {
      const lv = this.lviews[key];
      const A = this.views[lv.data.from];
      const B = this.views[lv.data.to];
      if (!A || !B) {
        lv.path.setAttribute("d", "");
        continue;
      }
      const a = A.cur;
      const b = B.cur;
      const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
      const cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      const p1 = clip(ca, a.w / 2, a.h / 2, cb.x, cb.y, 2);
      const p2 = clip(cb, b.w / 2, b.h / 2, ca.x, ca.y, 5);
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const bend = Math.min(26, len * 0.12);
      const qx = (p1.x + p2.x) / 2 - (dy / len) * bend;
      const qy = (p1.y + p2.y) / 2 + (dx / len) * bend;
      lv.path.setAttribute("d", `M${p1.x},${p1.y} Q${qx},${qy} ${p2.x},${p2.y}`);
      lv.text.setAttribute("x", String(qx));
      lv.text.setAttribute("y", String(qy - 6));
    }
  }
}
