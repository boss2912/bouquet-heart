/* แผงโค้ดสีๆ: ระบายสีตามชนิดคำ (syntax highlight) และพิมพ์ทีละตัว */
'use strict';

/* =====================================================================
   แผงโค้ด: พิมพ์ทีละตัว + ระบายสีตามชนิดคำ
   ===================================================================== */
const KW = new Set('def return for in if else elif import from as while lambda None True False and or not with class yield break continue pass'.split(' '));
const BI = new Set('range len int min max abs enumerate print sum zip sorted list tuple'.split(' '));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function hl(s) {
  const re = /(#.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\*\*|[=+\-*/%<>!]=?)|([()\[\]{}])|([\s\S])/g;
  let out = '', m;
  while ((m = re.exec(s))) {
    const tok = esc(m[0]);
    if (m[1]) out += `<span class="c">${tok}</span>`;
    else if (m[2]) out += `<span class="s">${tok}</span>`;
    else if (m[3]) out += `<span class="n">${tok}</span>`;
    else if (m[4]) {
      if (KW.has(m[4])) out += `<span class="k">${tok}</span>`;
      else if (BI.has(m[4])) out += `<span class="b">${tok}</span>`;
      else if (s[re.lastIndex] === '(') out += `<span class="f">${tok}</span>`;
      else out += tok;
    }
    else if (m[5]) out += `<span class="o">${tok}</span>`;
    else if (m[6]) out += `<span class="p">${tok}</span>`;
    else out += tok;
  }
  return out;
}

const code = { src: '', pos: 0, cps: 100, acc: 0, lineNo: 0, cur: null, text: '' };
function codeNewLine() {
  if (code.cur) {
    code.cur.querySelector('.t').innerHTML = hl(code.text);
    const c = code.cur.querySelector('.cur'); if (c) c.remove();
  }
  const d = document.createElement('div');
  code.lineNo++;
  d.innerHTML = `<span class="ln">${code.lineNo}</span><span class="t"></span><span class="cur"></span>`;
  linesEl.appendChild(d);
  code.cur = d; code.text = '';
  while (linesEl.children.length > 160) linesEl.removeChild(linesEl.firstChild);
}
function codeStart(src, seconds, fileName) {
  code.src = src; code.pos = 0; code.acc = 0; code.cps = src.length / seconds;
  document.getElementById('file').textContent = fileName;
  codeNewLine();
}
function codeTick(dt) {
  if (code.pos >= code.src.length) return;
  code.acc += dt * code.cps;
  let n = code.acc | 0;
  if (!n) return;
  code.acc -= n;
  while (n > 0 && code.pos < code.src.length) {
    const ch = code.src[code.pos++];
    if (ch === '\n') {
      codeNewLine();
      while (code.src[code.pos] === ' ') code.text += code.src[code.pos++];  // ย่อหน้าพิมพ์ทีเดียว
    } else code.text += ch;
    n--;
  }
  code.cur.querySelector('.t').innerHTML = hl(code.text);
  linesEl.scrollTop = linesEl.scrollHeight;
}
