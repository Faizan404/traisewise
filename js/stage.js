/*
 * Stage: a step-by-step visualizer driven by data.
 * A scenario = { name, code, steps: [{ line, say, out, hl, do: [ops] }] }
 * Ops (tuples):
 *   ['box', id, x, y, label, w?, sub?]     value box
 *   ['var', id, x, y, label, w?]           variable name tag
 *   ['chip', id, x, y, label, w?]          small token / message
 *   ['note', id, x, y, text]               plain text (\n for new line)
 *   ['frame', id, x, y, w, h, title]       container
 *   ['set', id, {label,x,y,w,h,sub,cls}]   update a node
 *   ['move', id, x, y]
 *   ['del', 'id1 id2']                     remove nodes (+ their links)
 *   ['link', from, to, label?, cls?]       arrow
 *   ['unlink', from, to]
 *   ['cls', 'id1 id2', 'ok'|'err'|'hl'|'dim'|'warn'|'']
 *   ['clear']
 * step.hl = 'id1 id2' highlights only during that step.
 * The canvas uses a 680 x 420 coordinate space.
 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 680, H = 420, CH = 8.4;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const autoW = (label, k) => {
    const longest = String(label).split('\n').reduce((a, s) => Math.max(a, s.length), 0);
    const base = k === 'chip' ? 16 : 24;
    return Math.max(k === 'chip' ? 30 : 44, Math.round(longest * CH + base));
  };
  const autoH = (label, k) => {
    const lines = String(label).split('\n').length;
    if (k === 'chip') return 26;
    return 38 + (lines - 1) * 18;
  };

  function applyOp(st, op) {
    if (!op) return;
    if (Array.isArray(op[0])) { op.forEach((o) => applyOp(st, o)); return; }
    const [t, ...a] = op;
    switch (t) {
      case 'box': case 'var': case 'chip': {
        const [id, x, y, label, w, sub] = a;
        st.n[id] = { id, k: t, x, y, label: String(label), w: Math.max(w || 0, autoW(label, t)), fixedW: w || 0, h: autoH(label, t), sub: sub == null ? '' : String(sub), cls: '' };
        break;
      }
      case 'note': {
        const [id, x, y, text] = a;
        st.n[id] = { id, k: 'note', x, y, label: String(text), w: 10, h: 10, cls: '' };
        break;
      }
      case 'frame': {
        const [id, x, y, w, h, title] = a;
        st.n[id] = { id, k: 'frame', x, y, w, h, label: title || '', cls: '' };
        break;
      }
      case 'set': {
        const n = st.n[a[0]]; if (!n) break;
        const patch = { ...a[1] };
        if (patch.label != null) {
          patch.label = String(patch.label);
          if (patch.w == null && n.k !== 'frame' && n.k !== 'note') patch.w = Math.max(n.fixedW || 0, autoW(patch.label, n.k));
          if (patch.h == null && n.k !== 'frame' && n.k !== 'note') patch.h = autoH(patch.label, n.k);
        }
        Object.assign(n, patch);
        break;
      }
      case 'move': { const n = st.n[a[0]]; if (n) { n.x = a[1]; n.y = a[2]; } break; }
      case 'del': {
        String(a[0]).split(' ').forEach((id) => {
          delete st.n[id];
          for (const k in st.l) if (st.l[k].from === id || st.l[k].to === id) delete st.l[k];
        });
        break;
      }
      case 'link': st.l[a[0] + '>' + a[1]] = { from: a[0], to: a[1], label: a[2] || '', cls: a[3] || '' }; break;
      case 'unlink': delete st.l[a[0] + '>' + a[1]]; break;
      case 'cls': String(a[0]).split(' ').forEach((id) => { if (st.n[id]) st.n[id].cls = a[1] || ''; }); break;
      case 'clear': st.n = {}; st.l = {}; break;
    }
  }

  function clip(c, hw, hh, tx, ty, pad = 3) {
    const dx = tx - c.x, dy = ty - c.y;
    if (!dx && !dy) return { x: c.x, y: c.y };
    const t = Math.min(dx ? (hw + pad) / Math.abs(dx) : Infinity, dy ? (hh + pad) / Math.abs(dy) : Infinity);
    return { x: c.x + dx * t, y: c.y + dy * t };
  }

  let uid = 0;

  class Stage {
    constructor(root, scenarios, opts = {}) {
      this.root = root;
      this.scenarios = scenarios || [];
      this.opts = Object.assign({ controls: true, autoplay: false, loop: false, interval: 2100, compact: false }, opts);
      this.si = 0; this.k = 0; this.views = {}; this.lviews = {}; this.timer = null;
      this.id = 'stg' + (++uid);
      this.build();
      this.load(0);
    }

    build() {
      const r = this.root;
      r.classList.add('stage');
      if (this.opts.compact) r.classList.add('stage--compact');
      const tabs = this.scenarios.length > 1 && this.opts.controls
        ? `<div class="stage-tabs" role="tablist" aria-label="Scenarios">${this.scenarios.map((s, i) => `<button role="tab" class="stage-tab" data-i="${i}" aria-selected="${i === 0}">${HL.esc(s.name)}</button>`).join('')}</div>`
        : (this.opts.controls && this.scenarios[0] ? `<div class="stage-tabs"><span class="stage-tab is-solo">${HL.esc(this.scenarios[0].name)}</span></div>` : '');
      r.innerHTML = `
        ${tabs}
        <div class="stage-body">
          <div class="stage-left">
            <div class="stage-code"><div class="stage-hl"></div><div class="stage-lines"></div></div>
            <div class="stage-out" aria-label="Program output"><div class="stage-out-title">Output</div><pre class="stage-out-text"></pre></div>
          </div>
          <div class="stage-right">
            <svg class="stage-svg" viewBox="${this.opts.vb || `0 0 ${W} ${H}`}" role="img" aria-label="Visualization">
              <defs>
                <marker id="${this.id}-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker>
                <marker id="${this.id}-ah-hl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah ah-hl"/></marker>
              </defs>
              <g class="L-frames"></g><g class="L-links"></g><g class="L-nodes"></g>
            </svg>
            <p class="stage-caption" aria-live="polite"></p>
          </div>
        </div>
        ${this.opts.controls ? `
        <div class="stage-controls">
          <button class="sc-btn" data-a="reset" aria-label="Restart"><svg viewBox="0 0 20 20"><path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="sc-btn" data-a="prev" aria-label="Previous step"><svg viewBox="0 0 20 20"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <button class="sc-btn sc-play" data-a="play" aria-label="Play"><svg class="i-play" viewBox="0 0 20 20"><path d="M6.5 4.5v11l9-5.5z" fill="currentColor"/></svg><svg class="i-pause" viewBox="0 0 20 20"><path d="M6 4.5h2.8v11H6zM11.2 4.5H14v11h-2.8z" fill="currentColor"/></svg></button>
          <button class="sc-btn" data-a="next" aria-label="Next step"><svg viewBox="0 0 20 20"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <div class="sc-track" aria-hidden="true"><div class="sc-fill"></div></div>
          <span class="sc-count"></span>
        </div>` : ''}`;
      this.$ = (s) => r.querySelector(s);
      this.svg = this.$('.stage-svg');
      this.layers = { frame: this.$('.L-frames'), link: this.$('.L-links'), node: this.$('.L-nodes') };
      r.addEventListener('click', (e) => {
        const tab = e.target.closest('.stage-tab[data-i]');
        if (tab) { this.load(+tab.dataset.i); return; }
        const b = e.target.closest('.sc-btn');
        if (!b) return;
        const a = b.dataset.a;
        if (a === 'next') { this.pause(); this.next(); }
        if (a === 'prev') { this.pause(); this.go(this.k - 1); }
        if (a === 'reset') { this.pause(); this.go(0); }
        if (a === 'play') this.timer ? this.pause() : this.play();
      });
      r.tabIndex = -1;
      r.addEventListener('keydown', (e) => {
        if (e.target.closest('input,textarea')) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); this.pause(); this.next(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); this.pause(); this.go(this.k - 1); }
      });
    }

    load(i) {
      this.pause();
      this.si = i;
      this.root.querySelectorAll('.stage-tab[data-i]').forEach((t) => t.setAttribute('aria-selected', +t.dataset.i === i));
      const sc = this.scenarios[i];
      const lines = sc.code.replace(/\n$/, '').split('\n');
      this.$('.stage-lines').innerHTML = lines.map((l, n) => `<div class="sl"><span class="sl-n">${n + 1}</span><code>${HL.python(l) || ' '}</code></div>`).join('');
      for (const id in this.views) this.views[id].g.remove();
      for (const id in this.lviews) this.lviews[id].g.remove();
      this.views = {}; this.lviews = {};
      this.k = -1;
      this.go(0, true);
      if (this.opts.autoplay) this.play();
    }

    compute(k) {
      const st = { n: {}, l: {} }, out = [];
      const steps = this.scenarios[this.si].steps;
      for (let i = 0; i <= k; i++) {
        (steps[i].do || []).forEach((op) => applyOp(st, op));
        if (steps[i].out != null) out.push(steps[i].out);
      }
      const hl = (steps[k].hl || '').split(' ').filter(Boolean);
      hl.forEach((id) => { if (st.n[id]) st.n[id].hlNow = true; });
      return { st, out };
    }

    next() {
      const n = this.scenarios[this.si].steps.length;
      if (this.k < n - 1) this.go(this.k + 1);
      else if (this.opts.loop) this.go(0);
    }

    play() {
      const n = this.scenarios[this.si].steps.length;
      if (this.k >= n - 1) this.go(0);
      this.root.classList.add('is-playing');
      const b = this.$('.sc-play'); if (b) b.setAttribute('aria-label', 'Pause');
      const tick = () => {
        const steps = this.scenarios[this.si].steps;
        if (this.k >= steps.length - 1 && !this.opts.loop) { this.pause(); return; }
        this.next();
        this.timer = setTimeout(tick, (steps[this.k] && steps[this.k].wait) || this.opts.interval);
      };
      this.timer = setTimeout(tick, this.opts.interval * 0.6);
    }

    pause() {
      clearTimeout(this.timer); this.timer = null;
      this.root.classList.remove('is-playing');
      const b = this.$('.sc-play'); if (b) b.setAttribute('aria-label', 'Play');
    }

    go(k, instant) {
      const steps = this.scenarios[this.si].steps;
      k = Math.max(0, Math.min(steps.length - 1, k));
      const back = k < this.k;
      this.k = k;
      const D = reduce || instant ? 0 : back ? 0.35 : 0.6;
      const { st, out } = this.compute(k);
      const step = steps[k];

      // code highlight
      const lines = this.$('.stage-lines').children;
      const bar = this.$('.stage-hl');
      Array.from(lines).forEach((l) => l.classList.remove('is-on'));
      if (step.line) {
        const [a, b] = Array.isArray(step.line) ? step.line : [step.line, step.line];
        const first = lines[a - 1], last = lines[b - 1] || first;
        if (first) {
          for (let i = a - 1; i <= b - 1 && lines[i]; i++) lines[i].classList.add('is-on');
          const top = first.offsetTop + first.parentElement.offsetTop, h = last.offsetTop + last.offsetHeight - first.offsetTop;
          gsap.to(bar, { y: top, height: h, opacity: 1, duration: D * 0.7, ease: 'power2.out' });
          const box = this.$('.stage-code');
          if (top < box.scrollTop || top + h > box.scrollTop + box.clientHeight) box.scrollTo({ top: top - 20, behavior: reduce ? 'auto' : 'smooth' });
        }
      } else gsap.to(bar, { opacity: 0, duration: D * 0.5 });

      // caption
      const cap = this.$('.stage-caption');
      cap.innerHTML = step.say || '';
      if (D) gsap.fromTo(cap, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });

      // output
      const o = this.$('.stage-out-text');
      const sc = this.scenarios[this.si];
      const text = out.join(sc.outJoin != null ? sc.outJoin : '\n');
      if (o.textContent !== text) {
        o.textContent = text;
        o.parentElement.classList.toggle('has-out', !!text);
        if (D && step.out != null) gsap.fromTo(o, { backgroundColor: 'rgba(242,179,61,.25)' }, { backgroundColor: 'rgba(242,179,61,0)', duration: 0.9 });
      }
      o.parentElement.classList.toggle('has-out', !!text);

      // controls
      const cnt = this.$('.sc-count');
      if (cnt) cnt.textContent = `Step ${k + 1} of ${steps.length}`;
      const fill = this.$('.sc-fill');
      if (fill) gsap.to(fill, { scaleX: (k + 1) / steps.length, duration: D * 0.6 });

      this.render(st, D);
    }

    render(st, D) {
      // remove nodes
      for (const id in this.views) {
        if (!st.n[id]) {
          const v = this.views[id];
          delete this.views[id];
          gsap.killTweensOf(v.inner); gsap.to(v.inner, { opacity: 0, scale: 0.85, duration: D * 0.6, transformOrigin: '50% 50%', smoothOrigin: false, onComplete: () => v.g.remove() });
        }
      }
      for (const id in st.n) {
        const n = st.n[id];
        let v = this.views[id];
        if (!v) {
          v = this.views[id] = this.create(n);
          v.cur = { x: n.x, y: n.y, w: n.w, h: n.h };
          this.place(v);
          gsap.fromTo(v.inner, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: D * 0.9, ease: 'back.out(1.6)', transformOrigin: '50% 50%', smoothOrigin: false, clearProps: 'transform' });
        } else {
          gsap.killTweensOf(v.cur);
          gsap.to(v.cur, { x: n.x, y: n.y, w: n.w, h: n.h, duration: D, ease: 'power2.inOut', onUpdate: () => this.place(v) });
          if (D === 0) { Object.assign(v.cur, { x: n.x, y: n.y, w: n.w, h: n.h }); this.place(v); }
        }
        this.update(v, n, D);
      }
      // links
      for (const key in this.lviews) {
        if (!st.l[key]) {
          const lv = this.lviews[key];
          delete this.lviews[key];
          gsap.to(lv.g, { opacity: 0, duration: D * 0.5, onComplete: () => lv.g.remove() });
        }
      }
      for (const key in st.l) {
        const L = st.l[key];
        let lv = this.lviews[key];
        const fresh = !lv;
        if (!lv) {
          const g = el('g', { class: 'lk' }, this.layers.link);
          lv = this.lviews[key] = { g, path: el('path', { class: 'lk-p' }, g), text: el('text', { class: 'lk-t' }, g) };
        }
        lv.data = L;
        lv.g.setAttribute('class', 'lk ' + (L.cls ? 'is-' + L.cls : ''));
        lv.path.setAttribute('marker-end', `url(#${this.id}-ah${L.cls === 'hl' ? '-hl' : ''})`);
        lv.text.textContent = L.label;
        lv.fresh = fresh;
      }
      this.drawLinks();
      for (const key in this.lviews) {
        const lv = this.lviews[key];
        if (lv.fresh && D) {
          const len = lv.path.getTotalLength ? lv.path.getTotalLength() : 100;
          gsap.fromTo(lv.path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: D, ease: 'power2.out', delay: D * 0.3, onComplete: () => { lv.path.style.strokeDasharray = ''; } });
          gsap.fromTo(lv.text, { opacity: 0 }, { opacity: 1, duration: D, delay: D * 0.6 });
        }
        lv.fresh = false;
      }
      if (D) gsap.to({}, { duration: D + 0.05, onUpdate: () => this.drawLinks() });
    }

    create(n) {
      const layer = n.k === 'frame' ? this.layers.frame : this.layers.node;
      const g = el('g', {}, layer);
      const inner = el('g', {}, g);
      const v = { g, inner, k: n.k };
      if (n.k === 'note') {
        v.text = el('text', { class: 'nd-note' }, inner);
      } else if (n.k === 'frame') {
        v.rect = el('rect', { class: 'nd-frame', rx: 12 }, inner);
        v.text = el('text', { class: 'nd-frame-t', x: 14, y: 22 }, inner);
      } else {
        v.rect = el('rect', { class: 'nd-' + n.k, rx: n.k === 'var' || n.k === 'chip' ? 13 : 7 }, inner);
        v.text = el('text', { class: 'nd-t nd-t-' + n.k, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, inner);
        v.sub = el('text', { class: 'nd-sub', 'text-anchor': 'middle' }, inner);
      }
      return v;
    }

    update(v, n, D) {
      const cls = ['nd', 'k-' + n.k, n.cls ? 'is-' + n.cls : '', n.hlNow ? 'is-hl' : ''].join(' ');
      v.g.setAttribute('class', cls);
      const changed = v.label !== n.label;
      v.label = n.label;
      if (n.k === 'note' || n.k === 'frame') {
        if (changed) {
          v.text.textContent = '';
          n.label.split('\n').forEach((line, i) => {
            const ts = el('tspan', { x: n.k === 'frame' ? 14 : 0, dy: i === 0 ? 0 : '1.35em' }, v.text);
            ts.textContent = line;
          });
        }
      } else {
        if (changed) {
          v.text.textContent = '';
          const lines = n.label.split('\n');
          lines.forEach((line, i) => {
            const ts = el('tspan', { dy: i === 0 ? `${-(lines.length - 1) * 0.65}em` : '1.3em' }, v.text);
            ts.textContent = line;
          });
          if (D && v.seen) gsap.fromTo(v.text, { opacity: 0 }, { opacity: 1, duration: D * 0.8 });
        }
        v.sub.textContent = n.sub || '';
      }
      v.seen = true;
      if (n.hlNow && D) gsap.fromTo(v.inner, { scale: 1 }, { scale: 1.06, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: '50% 50%', smoothOrigin: false, clearProps: 'transform', delay: D * 0.5, overwrite: 'auto' });
    }

    place(v) {
      const c = v.cur;
      v.g.setAttribute('transform', `translate(${c.x},${c.y})`);
      if (v.k === 'note') { v.text.setAttribute('y', 14); return; }
      v.rect.setAttribute('width', Math.max(0, c.w));
      v.rect.setAttribute('height', Math.max(0, c.h));
      if (v.k !== 'frame') {
        v.text.setAttribute('x', c.w / 2);
        v.text.setAttribute('y', c.h / 2);
        v.sub.setAttribute('x', c.w / 2);
        v.sub.setAttribute('y', c.h + 15);
        v.text.querySelectorAll('tspan').forEach((t) => t.setAttribute('x', c.w / 2));
      }
    }

    drawLinks() {
      for (const key in this.lviews) {
        const lv = this.lviews[key], L = lv.data;
        const A = this.views[L.from], B = this.views[L.to];
        if (!A || !B) { lv.path.setAttribute('d', ''); continue; }
        const a = A.cur, b = B.cur;
        const ca = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, cb = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
        const p1 = clip(ca, a.w / 2, a.h / 2, cb.x, cb.y, 2);
        const p2 = clip(cb, b.w / 2, b.h / 2, ca.x, ca.y, 5);
        const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
        const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
        const bend = Math.min(26, len * 0.12);
        const qx = mx - (dy / len) * bend, qy = my + (dx / len) * bend;
        lv.path.setAttribute('d', `M${p1.x},${p1.y} Q${qx},${qy} ${p2.x},${p2.y}`);
        lv.text.setAttribute('x', qx);
        lv.text.setAttribute('y', qy - 6);
      }
    }

    destroy() { this.pause(); }
  }

  /* Helpers for writing scenarios */
  const V = {
    row(prefix, x, y, values, o = {}) {
      const w = o.w || 52, gap = o.gap == null ? 6 : o.gap;
      return values.map((v, i) => ['box', prefix + i, x + i * (w + gap), y, v, w, o.sub === false ? '' : (o.sub ? o.sub[i] : i)]);
    },
    ids(prefix, n, start = 0) { return Array.from({ length: n }, (_, i) => prefix + (i + start)).join(' '); },
  };

  window.Stage = Stage;
  window.V = V;
})();
