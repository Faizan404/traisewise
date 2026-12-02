/* Tiny Python highlighter: good enough for teaching snippets. */
(function () {
  const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
  const BI = new Set('print len range list dict set tuple str int float bool type isinstance super open enumerate zip map filter sorted sum min max any all iter next self cls object Exception ValueError KeyError TypeError RuntimeError TimeoutError IndexError StopIteration hasattr getattr setattr repr id hash'.split(' '));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const RE = /(#[^\n]*)|([rRbBfFuU]{0,2}"""[\s\S]*?"""|[rRbBfFuU]{0,2}'''[\s\S]*?'''|[rRbBfFuU]{0,2}"(?:\\.|[^"\\\n])*"|[rRbBfFuU]{0,2}'(?:\\.|[^'\\\n])*')|(@[\w.]+)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_]\w*)/g;

  function python(code) {
    let out = '', last = 0, prev = '', m;
    RE.lastIndex = 0;
    while ((m = RE.exec(code))) {
      out += esc(code.slice(last, m.index));
      const t = m[0];
      if (m[1]) out += `<span class="t-com">${esc(t)}</span>`;
      else if (m[2]) out += `<span class="t-str">${esc(t)}</span>`;
      else if (m[3]) out += `<span class="t-dec">${esc(t)}</span>`;
      else if (m[4]) out += `<span class="t-num">${esc(t)}</span>`;
      else {
        const after = code.slice(RE.lastIndex).match(/^\s*\(/);
        if (KW.has(t)) out += `<span class="t-kw">${t}</span>`;
        else if (prev === 'def' || prev === 'class') out += `<span class="t-def">${t}</span>`;
        else if (BI.has(t)) out += `<span class="t-bi">${t}</span>`;
        else if (after) out += `<span class="t-fn">${t}</span>`;
        else out += t;
        prev = t;
        last = RE.lastIndex;
        continue;
      }
      prev = '';
      last = RE.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  function plain(code) {
    return esc(code).replace(/(^|\n)(\s*#[^\n]*)/g, '$1<span class="t-com">$2</span>');
  }

  window.HL = { python, plain, esc, auto: (code, lang) => (lang && lang !== 'python' ? plain(code) : python(code)) };
})();
