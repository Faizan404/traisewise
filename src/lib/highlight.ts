/** Small Python highlighter for teaching snippets. Returns escaped HTML. */
const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" "));
const BI = new Set("print len range list dict set tuple str int float bool type isinstance super open enumerate zip map filter sorted sum min max any all iter next self cls object Exception ValueError KeyError TypeError RuntimeError TimeoutError IndexError StopIteration hasattr getattr setattr repr id hash".split(" "));
const RE = /(#[^\n]*)|([rRbBfFuU]{0,2}"""[\s\S]*?"""|[rRbBfFuU]{0,2}'''[\s\S]*?'''|[rRbBfFuU]{0,2}"(?:\\.|[^"\\\n])*"|[rRbBfFuU]{0,2}'(?:\\.|[^'\\\n])*')|(@[\w.]+)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;

export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlightPython(code: string): string {
  let out = "";
  let last = 0;
  let prev = "";
  const re = new RegExp(RE.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    out += escapeHtml(code.slice(last, m.index));
    const t = m[0];
    if (m[5]) {
      const call = /^\s*\(/.test(code.slice(re.lastIndex));
      if (KW.has(t)) out += `<span class="t-kw">${t}</span>`;
      else if (prev === "def" || prev === "class") out += `<span class="t-def">${t}</span>`;
      else if (BI.has(t)) out += `<span class="t-bi">${t}</span>`;
      else if (call) out += `<span class="t-fn">${t}</span>`;
      else out += t;
      prev = t;
    } else {
      const cls = m[1] ? "t-com" : m[2] ? "t-str" : m[3] ? "t-dec" : "t-num";
      out += `<span class="${cls}">${escapeHtml(t)}</span>`;
      prev = "";
    }
    last = re.lastIndex;
  }
  return out + escapeHtml(code.slice(last));
}

export function highlightPlain(code: string): string {
  return escapeHtml(code).replace(/(^|\n)(\s*#[^\n]*)/g, '$1<span class="t-com">$2</span>');
}

export const highlight = (code: string, lang?: string) => (lang && lang !== "python" ? highlightPlain(code) : highlightPython(code));
