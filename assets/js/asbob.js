/* Informatika asboblari: Sanoq sistemalari, Mantiq elementlari, Formula jadvali, Fayl hajmi, Kod izi.
   "Kod izi" kichik Python tarjimonida ishlaydi (internet shart emas): o'zgaruvchi, if/while/for, ro'yxat, print. */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const nf = (x, d) => Number(x).toLocaleString('ru-RU', { maximumFractionDigits: d == null ? 2 : d });

  /* ======================= Sanoq sistemalari ======================= */
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sup = n => String(n).replace(/\d/g, d => SUP[d]), sub = n => String(n).replace(/\d/g, d => SUB[d]);
  function sanoq(h) {
    const B = [[2, 'Ikkilik'], [8, 'Sakkizlik'], [10, 'O\'nlik'], [16, 'O\'n oltilik']], MAX = 0xffffffff; let n = 45, bits = 8, to = 2;
    h.innerHTML = '<div class="as-2"><div class="as-c"><h2>Istalgan katakka yozing</h2>' + B.map(b => '<label class="sn"><span>' + b[1] + ' <i>(' + b[0] + ')</i></span><input class="inp mono" data-b="' + b[0] + '" autocomplete="off" spellcheck="false" autocapitalize="characters"></label>').join('') + '<p class="msg" id="snE" role="alert"></p></div><div class="as-c"><h2>Bitlarni bosing</h2><div class="sn-b" id="snB"></div><p id="snS" class="sn-s"></p></div></div>' +
      '<div class="as-c"><div class="as-h"><h2>Qanday hisoblanadi?</h2><div class="gm-filter">' + [2, 8, 16].map(b => '<button type="button" class="st-tab" data-to="' + b + '">10 → ' + b + '</button>').join('') + '</div></div><div id="snW"></div></div>';
    const I = $$('[data-b]', h);
    function draw(skip) {
      I.forEach(x => { if (x !== skip) x.value = n.toString(+x.dataset.b).toUpperCase(); x.classList.remove('no'); }); $('#snE').textContent = '';
      bits = n > 65535 ? 32 : n > 255 ? 16 : 8;
      $('#snB').innerHTML = Array.from({ length: bits }, (_, i) => { const p = bits - 1 - i, on = Math.floor(n / 2 ** p) % 2; return '<button type="button" data-p="' + p + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + !!on + '" aria-label="' + 2 ** p + '"><small>' + (bits > 16 ? '2' + sup(p) : 2 ** p) + '</small><b>' + on + '</b></button>'; }).join('');
      const w = n.toString(2).split('').map((d, i, a) => d === '1' ? 2 ** (a.length - 1 - i) : 0).filter(Boolean); $('#snS').textContent = n ? w.join(' + ') + ' = ' + n : 'Hamma bit o\'chiq: 0';
      $$('[data-to]', h).forEach(b => b.classList.toggle('on', +b.dataset.to === to));
      const st = []; let x = n; do { st.push([x, Math.floor(x / to), x % to]); x = Math.floor(x / to); } while (x);
      const dg = d => d.toString(16).toUpperCase(), r = n.toString(to).toUpperCase();
      $('#snW').innerHTML = '<div class="as-2"><div><p>Sonni ' + to + ' ga bo\'lib, qoldiqlarni <b>pastdan yuqoriga</b> o\'qiymiz:</p>' + KM.lab.table(['Son', '÷ ' + to, 'Qoldiq'], st.map(s => [s[0], s[1], '<b>' + dg(s[2]) + '</b>' + (s[2] > 9 ? ' (' + s[2] + ')' : '')])) + '</div><div><p>Tekshirish, har bir raqam o\'z darajasiga ko\'paytiriladi:</p><p class="sn-f">' + r.split('').map((d, i) => parseInt(d, 16) + '·' + to + sup(r.length - 1 - i)).join(' + ') + ' = <b>' + n + '</b></p><p class="sn-r">' + n + sub(10) + ' = ' + r + sub(to) + '</p></div></div>';
    }
    h.oninput = ev => { const x = ev.target.closest('[data-b]'); if (!x) return; const b = +x.dataset.b, v = x.value.trim().toUpperCase(), ok = v && v.split('').every(c => { const d = parseInt(c, 36); return d < b; }), q = ok ? parseInt(v, b) : NaN; if (!v) return; if (!ok || q > MAX) { x.classList.add('no'); $('#snE').textContent = ok ? 'Son juda katta: eng ko\'pi 32 bit.' : b + ' lik sanoqda faqat 0–' + (b - 1).toString(b).toUpperCase() + ' belgilar bor.'; return; } n = q; draw(x); };
    h.onclick = ev => { const p = ev.target.closest('[data-p]'), t = ev.target.closest('[data-to]'); if (p) { const v = 2 ** +p.dataset.p; n += Math.floor(n / v) % 2 ? -v : v; const k = p.dataset.p; draw(); const f = $('[data-p="' + k + '"]', h); if (f) f.focus(); } if (t) { to = +t.dataset.to; draw(); } };
    draw();
  }

  /* ======================= Mantiq elementlari ======================= */
  const GT = { VA: ['∧', (a, b) => a & b, 'Ikkalasi ham 1 bo\'lsa, natija 1.'], YOKI: ['∨', (a, b) => a | b, 'Kamida bittasi 1 bo\'lsa, natija 1.'], EMAS: ['¬', a => 1 - a, 'Qiymatni teskarisiga aylantiradi.'], 'VA-EMAS': ['↑', (a, b) => 1 - (a & b), 'VA natijasining teskarisi (NAND).'], 'YOKI-EMAS': ['↓', (a, b) => 1 - (a | b), 'YOKI natijasining teskarisi (NOR).'], XOR: ['⊕', (a, b) => a ^ b, 'Qiymatlar har xil bo\'lsa, natija 1.'] };
  const EN = { VA: 'AND', YOKI: 'OR', EMAS: 'NOT', 'VA-EMAS': 'NAND', 'YOKI-EMAS': 'NOR', XOR: 'XOR' };
  function gate(k, a, b) {
    const f = GT[k][1](a, b), one = k === 'EMAS', neg = /EMAS/.test(k), c = v => v ? '#16a34a' : '#94a3b8';
    const body = one ? 'M120 45L195 90L120 135Z' : /^VA/.test(k) ? 'M115 40H155A50 50 0 0 1 155 140H115Z' : 'M110 40Q150 40 205 90Q150 140 110 140Q135 90 110 40Z';
    return '<svg viewBox="0 0 320 180" role="img" aria-label="' + k + ' elementi"><g fill="none" stroke-width="6" stroke-linecap="round"><path d="M30 ' + (one ? 90 : 65) + 'H122" stroke="' + c(a) + '"/>' + (one ? '' : '<path d="M30 115H122" stroke="' + c(b) + '"/>') + '<path d="M' + (neg ? 220 : 204) + ' 90H262" stroke="' + c(f) + '"/></g><path d="' + body + '" class="gt-b"/>' + (k === 'XOR' ? '<path d="M97 40Q122 90 97 140" class="gt-b" fill="none"/>' : '') + (neg ? '<circle cx="' + (one ? 206 : 213) + '" cy="90" r="9" class="gt-b"/>' : '') + '<circle cx="285" cy="90" r="22" fill="' + (f ? '#facc15' : '#475569') + '"/>' + (f ? '<circle cx="285" cy="90" r="30" fill="#facc15" opacity=".3"/>' : '') + '<text x="150" y="97" text-anchor="middle" class="gt-t">' + EN[k] + '</text></svg>';
  }
  /* Ifoda: (A va B) yoki emas C ; belgilar ham bo'ladi: & | ! ^ -> = */
  function logic(src) {
    const s = src.replace(/[’‘ʻʼ`']/g, '\'').toUpperCase().replace(/<->|<=>|↔|≡/g, '=').replace(/->|=>|→/g, '>').replace(/\bYOKI\b|\bOR\b|∨|\+/g, '|').replace(/\bVA\b|\bAND\b|∧|\*/g, '&').replace(/\bEMAS\b|\bNOT\b|¬/g, '!').replace(/\bXOR\b|⊕/g, '^').replace(/&&/g, '&').replace(/\|\|/g, '|').replace(/\s+/g, '');
    if (!s) throw Error('Ifoda yozing.'); const V = [...new Set(s.match(/[A-Z]+/g) || [])]; if (V.some(v => v.length > 1)) throw Error('«' + V.find(v => v.length > 1) + '» tushunarsiz. O\'zgaruvchi bitta harf bo\'lsin: A, B, C.'); if (V.length > 4) throw Error('Ko\'pi bilan 4 ta o\'zgaruvchi.');
    let i = 0; const L = ['=', '>', '|', '^', '&'], F = { '=': (a, b) => +(a === b), '>': (a, b) => (1 - a) | b, '|': (a, b) => a | b, '^': (a, b) => a ^ b, '&': (a, b) => a & b };
    const bin = k => { if (k === L.length) return un(); let a = bin(k + 1); while (s[i] === L[k]) { i++; const x = a, y = bin(k + 1); a = v => F[L[k]](x(v), y(v)); } return a; };
    const un = () => { const c = s[i++]; if (c === '!') { const x = un(); return v => 1 - x(v); } if (c === '(') { const x = bin(0); if (s[i++] !== ')') throw Error('Qavs yopilmagan.'); return x; } if (/[A-Z]/.test(c || '')) return v => v[c]; if (c === '0' || c === '1') return () => +c; throw Error(c ? '«' + c + '» bu yerda bo\'lmaydi.' : 'Ifoda tugallanmagan.'); };
    const f = bin(0); if (i < s.length) throw Error('«' + s[i] + '» ortiqcha.'); return { V: V.sort(), f };
  }
  function mantiq(h) {
    let k = 'VA', a = 1, b = 0;
    h.innerHTML = '<div class="as-c"><div class="gm-filter" id="gtT">' + Object.keys(GT).map(x => '<button type="button" class="st-tab" data-g="' + x + '">' + GT[x][0] + ' ' + x + '</button>').join('') + '</div><div class="as-2"><div><div id="gtS" class="gt"></div><div class="gt-i"><button type="button" class="btn" data-v="a"></button><button type="button" class="btn" data-v="b"></button><span id="gtO"></span></div></div><div><p id="gtD"></p><div id="gtR"></div></div></div></div>' +
      '<div class="as-c"><h2>O\'z ifodangiz</h2><p class="muted">So\'z yoki belgi bilan yozing: <code>(A va B) yoki emas C</code>, <code>A &amp; !B</code>, <code>A → B</code>, <code>A xor B</code></p><input class="inp mono" id="gtE" value="(A va B) yoki emas C" autocomplete="off" spellcheck="false" aria-label="Mantiqiy ifoda"><div class="gm-filter" style="margin:10px 0">' + ['∧', '∨', '¬', '⊕', '→', '(', ')'].map(x => '<button type="button" class="st-tab" data-s="' + x + '">' + x + '</button>').join('') + '</div><div id="gtX" aria-live="polite"></div></div>';
    const draw = () => {
      const o = k === 'EMAS', f = GT[k][1](a, b); $$('[data-g]', h).forEach(x => x.classList.toggle('on', x.dataset.g === k)); $('#gtS').innerHTML = gate(k, a, b);
      const A = $('[data-v=a]', h), Bb = $('[data-v=b]', h); A.textContent = 'A = ' + a; Bb.textContent = 'B = ' + b; A.classList.toggle('pri', !!a); Bb.classList.toggle('pri', !!b); Bb.hidden = o; $('#gtO').innerHTML = 'Chiqish: <b>' + f + '</b>'; $('#gtD').innerHTML = '<b>' + k + '</b>: ' + GT[k][2];
      $('#gtR').innerHTML = '<table class="xm-t"><thead><tr><th>A</th>' + (o ? '' : '<th>B</th>') + '<th>F</th></tr></thead><tbody>' + (o ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).map(r => '<tr class="' + (r[0] === a && (o || r[1] === b) ? 'hit' : '') + '">' + r.map(x => '<td>' + x + '</td>').join('') + '<td><b>' + GT[k][1](...r) + '</b></td></tr>').join('') + '</tbody></table>';
    };
    const X = $('#gtE'), ex = () => { try { const { V, f } = logic(X.value), n = 1 << V.length, rows = Array.from({ length: n }, (_, i) => { const v = {}; V.forEach((x, j) => { v[x] = i >> (V.length - 1 - j) & 1; }); return [...V.map(x => v[x]), f(v)]; }), t = rows.filter(r => r[r.length - 1]).length; $('#gtX').innerHTML = KM.lab.table([...V, 'F'], rows.map(r => r.map((x, i) => i === r.length - 1 ? '<b class="v' + x + '">' + x + '</b>' : x))) + '<p>' + (t === n ? 'Doim rost (<b>tavtologiya</b>).' : t ? n + ' holatdan ' + t + ' tasida rost.' : 'Doim yolg\'on (<b>ziddiyat</b>).') + '</p>'; } catch (x) { $('#gtX').innerHTML = '<p class="bad-t">' + e(x.message) + '</p>'; } };
    X.oninput = ex;
    h.onclick = ev => { const b2 = ev.target.closest('button'); if (!b2) return; if (b2.dataset.g) k = b2.dataset.g; else if (b2.dataset.v === 'a') a = 1 - a; else if (b2.dataset.v === 'b') b = 1 - b; else if (b2.dataset.s) { const p = X.selectionStart, s = ' ' + b2.dataset.s + ' '; X.setRangeText(s, p, X.selectionEnd, 'end'); X.focus(); return ex(); } draw(); };
    draw(); ex();
  }

  /* ======================= Formula jadvali ======================= */
  const FS = [
    ['Baholar', { grid: [['O\'quvchi', '1-ish', '2-ish', '3-ish', 'O\'rtacha'], ['Ali', 5, 4, 5, '=AVERAGE(B2:D2)'], ['Laylo', 4, 5, 5, ''], ['Jasur', 3, 4, 4, ''], ['Nodira', 5, 5, 4, '']], head: 1 }, 'E2 dagi formulani pastga nusxalang: katakni tanlab, burchagidagi nuqtani torting.'],
    ['Karra jadvali', { grid: [['×', 1, 2, 3, 4, 5], [1, '=$A2*B$1'], [2], [3], [4], [5]], head: 1 }, 'B2 dagi bitta formulani butun jadvalga nusxalang. $ belgilariga e\'tibor bering.'],
    ['Kurs', { grid: [['Mahsulot', 'Narx, $', 'So\'mda', '', 'Kurs'], ['Fleshka', 8, '=B2*$E$2', '', 12600], ['Sichqoncha', 12], ['Klaviatura', 25]], head: 1 }, '$E$2 qotgan: C2 ni pastga nusxalasangiz ham kurs o\'zgarmaydi.'],
    ['Bo\'sh jadval', { grid: [] }, '= belgisidan boshlab formula yozing: =A1+B1, =SUM(A1:A5), =IF(A1>3;"ha";"yo\'q").']
  ];
  function formula(h) {
    let i = 0; h.innerHTML = '<div class="gm-filter">' + FS.map((f, k) => '<button type="button" class="st-tab" data-f="' + k + '">' + e(f[0]) + '</button>').join('') + '</div><p id="fsT"></p><div class="as-x" id="fsH"></div>';
    const draw = () => { $$('[data-f]', h).forEach((b, k) => b.classList.toggle('on', k === i)); $('#fsT').textContent = FS[i][2]; $('#fsH').innerHTML = ''; KM.xl.make($('#fsH'), FS[i][1], null, () => {}); };
    h.onclick = ev => { const b = ev.target.closest('[data-f]'); if (b) { i = +b.dataset.f; draw(); } }; draw();
  }

  /* ======================= Fayl hajmi ======================= */
  const FH = {
    rasm: ['🖼️ Rasm', [['w', 'Eni (piksel)', 1920], ['h', 'Bo\'yi (piksel)', 1080], ['d', 'Rang chuqurligi (bit)', 24]], v => [v.w * v.h * v.d, v.w + ' × ' + v.h + ' × ' + v.d]],
    ovoz: ['🎵 Ovoz', [['f', 'Chastota (Gs)', 44100], ['b', 'Bit chuqurligi', 16], ['c', 'Kanallar', 2], ['t', 'Vaqt (soniya)', 60]], v => [v.f * v.b * v.c * v.t, v.f + ' × ' + v.b + ' × ' + v.c + ' × ' + v.t]],
    video: ['🎬 Video', [['w', 'Eni (piksel)', 1280], ['h', 'Bo\'yi (piksel)', 720], ['d', 'Rang chuqurligi (bit)', 24], ['f', 'Kadr/soniya', 25], ['t', 'Vaqt (soniya)', 10]], v => [v.w * v.h * v.d * v.f * v.t, v.w + ' × ' + v.h + ' × ' + v.d + ' × ' + v.f + ' × ' + v.t]],
    matn: ['📝 Matn', [['n', 'Belgilar soni', 3000], ['b', 'Bitta belgi (bit)', 16]], v => [v.n * v.b, v.n + ' × ' + v.b]]
  };
  function hajm(h) {
    let k = 'rasm'; h.innerHTML = '<div class="gm-filter">' + Object.entries(FH).map(([x, f]) => '<button type="button" class="st-tab" data-k="' + x + '">' + f[0] + '</button>').join('') + '</div><div class="as-2"><div class="as-c" id="fhI"></div><div class="as-c" id="fhO" aria-live="polite"></div></div>';
    const calc = () => {
      const v = {}; $$('#fhI input', h).forEach(x => { v[x.name] = Math.max(0, +x.value || 0); }); const [b, s] = FH[k][2](v), by = b / 8, sec = v.sp ? b / (v.sp * 1e6) : 0;
      $('#fhO').innerHTML = '<h2>Siqilmagan hajmi</h2><p class="fh-b">' + (by >= 1024 ** 3 ? nf(by / 1024 ** 3) + ' GB' : by >= 1024 ** 2 ? nf(by / 1024 ** 2) + ' MB' : by >= 1024 ? nf(by / 1024) + ' KB' : nf(by) + ' bayt') + '</p><ol class="fh-s"><li>' + s + ' = <b>' + nf(b) + ' bit</b></li><li>÷ 8 = <b>' + nf(by) + ' bayt</b></li><li>÷ 1024 = <b>' + nf(by / 1024) + ' KB</b></li><li>÷ 1024 = <b>' + nf(by / 1024 ** 2, 3) + ' MB</b></li></ol>' + (sec ? '<p>⏱ ' + v.sp + ' Mbit/s tezlikda: <b>' + (sec >= 60 ? Math.floor(sec / 60) + ' daqiqa ' + Math.round(sec % 60) + ' soniya' : nf(sec) + ' soniya') + '</b></p>' : '') + '<p class="muted">JPG, MP3 va MP4 kabi formatlar faylni siqadi, shuning uchun haqiqiy fayl ancha kichik bo\'ladi.</p>';
    };
    const draw = () => { $$('[data-k]', h).forEach(b => b.classList.toggle('on', b.dataset.k === k)); $('#fhI').innerHTML = FH[k][1].concat([['sp', 'Internet tezligi (Mbit/s)', 20]]).map(f => '<label class="lab">' + f[1] + '<input class="inp" type="number" min="0" name="' + f[0] + '" value="' + f[2] + '"></label>').join(''); calc(); };
    h.oninput = calc; h.onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) { k = b.dataset.k; draw(); } }; draw();
  }

  /* ======================= Kod izi: kichik Python ======================= */
  class Fl { constructor(v) { this.v = v; } }
  class PyE extends Error { constructor(m, l) { super(m); this.line = l; } }
  const num = x => x instanceof Fl ? x.v : x === true ? 1 : x === false ? 0 : x, isN = x => x instanceof Fl || typeof x === 'number' || typeof x === 'boolean';
  const repr = (x, top) => x === null ? 'None' : x === true ? 'True' : x === false ? 'False' : x instanceof Fl ? (Number.isInteger(x.v) && Math.abs(x.v) < 1e16 ? x.v + '.0' : String(x.v)) : Array.isArray(x) ? '[' + x.map(y => repr(y)).join(', ') + ']' : typeof x === 'string' ? (top ? x : '\'' + x.replace(/\n/g, '\\n') + '\'') : String(x);
  const truth = x => x instanceof Fl ? x.v !== 0 : Array.isArray(x) || typeof x === 'string' ? x.length > 0 : !!x;
  const same = (a, b) => isN(a) && isN(b) ? num(a) === num(b) : Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a === b;
  function lex(s, ln) {
    const T = [], re = /\s*(?:(\d+\.\d*|\.\d+|\d+)|([fF]?)("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|([A-Za-z_]\w*)|(\*\*=?|\/\/=?|[-+*/%]=|[<>=!]=|[-+*/%<>=()[\],:.])|(#.*)|(\S))/gy; let m;
    while (re.lastIndex < s.length && (m = re.exec(s))) { if (m[6]) break; if (m[7]) throw new PyE('«' + m[7] + '» belgisi tushunarsiz', ln); if (m[1]) T.push({ t: 'n', v: /\./.test(m[1]) ? new Fl(+m[1]) : +m[1] }); else if (m[3]) T.push({ t: m[2] ? 'f' : 's', v: m[3].slice(1, -1).replace(/\\(.)/g, (_, c) => c === 'n' ? '\n' : c === 't' ? '\t' : c) }); else if (m[4]) T.push({ t: 'w', v: m[4] }); else T.push({ t: 'o', v: m[5] }); }
    return T;
  }
  const KW = ['if', 'elif', 'else', 'while', 'for', 'in', 'and', 'or', 'not', 'break', 'continue', 'pass', 'True', 'False', 'None', 'def', 'return', 'import', 'class', 'from', 'try', 'with', 'lambda'];
  function parser(T, ln) {
    let i = 0; const is = v => T[i] && T[i].t !== 's' && T[i].t !== 'f' && T[i].v === v, eat = v => is(v) && ++i, need = v => { if (!eat(v)) throw new PyE('«' + v + '» kutilgan edi', ln); };
    const bin = (ops, nx) => () => { let a = nx(); while (T[i] && T[i].t === 'o' && ops.includes(T[i].v)) { const o = T[i++].v; a = { k: 'bin', o, a, b: nx() }; } return a; };
    const atom = () => {
      const t = T[i++]; if (!t) throw new PyE('Qator tugallanmagan', ln);
      if (t.t === 'n' || t.t === 's') return { k: 'c', v: t.v };
      if (t.t === 'f') return { k: 'f', p: t.v.split(/(\{[^{}]*\})/).filter(Boolean).map(x => /^\{.*\}$/.test(x) ? parser(lex(x.slice(1, -1), ln), ln).all() : x) };
      if (t.t === 'w') { if (t.v === 'True' || t.v === 'False') return { k: 'c', v: t.v === 'True' }; if (t.v === 'None') return { k: 'c', v: null }; if (KW.includes(t.v)) throw new PyE('«' + t.v + '» bu yerda bo\'lmaydi', ln); return { k: 'v', n: t.v }; }
      if (t.v === '(') { const x = ex(); need(')'); return x; } if (t.v === '[') return { k: 'l', a: args(']') };
      throw new PyE('«' + t.v + '» bu yerda bo\'lmaydi', ln);
    };
    const args = end => { const a = []; while (!is(end)) { if (T[i] && T[i].t === 'w' && T[i + 1] && T[i + 1].v === '=' && T[i + 1].t === 'o') { const n = T[i].v; i += 2; a.push({ k: 'kw', n, v: ex() }); } else a.push(ex()); if (!eat(',')) break; } need(end); return a; };
    const post = () => { let a = atom(); for (;;) { if (eat('(')) a = { k: 'call', f: a, a: args(')') }; else if (eat('[')) { const x = ex(); need(']'); a = { k: 'ix', a, x }; } else if (eat('.')) { const t = T[i++]; a = { k: 'at', a, n: t && t.v }; } else return a; } };
    const pow = () => { const a = post(); return eat('**') ? { k: 'bin', o: '**', a, b: un() } : a; }, un = () => eat('-') ? { k: 'neg', a: un() } : eat('+') ? un() : pow();
    const mul = bin(['*', '/', '//', '%'], un), sum = bin(['+', '-'], mul);
    const cmp = () => { const a = sum(), L = []; for (;;) { let o = null; if (T[i] && T[i].t === 'o' && ['<', '>', '<=', '>=', '==', '!='].includes(T[i].v)) o = T[i++].v; else if (is('in')) { i++; o = 'in'; } else if (is('not') && T[i + 1] && T[i + 1].v === 'in') { i += 2; o = 'not in'; } if (!o) break; L.push([o, sum()]); } return L.length ? { k: 'cmp', a, L } : a; };
    const not = () => eat('not') ? { k: 'not', a: not() } : cmp(), and = () => { let a = not(); while (eat('and')) a = { k: 'and', a, b: not() }; return a; }, ex = () => { let a = and(); while (eat('or')) a = { k: 'or', a, b: and() }; return a; };
    return { ex, eat, is, need, all() { const x = ex(); if (i < T.length) throw new PyE('«' + (T[i].v instanceof Fl ? T[i].v.v : T[i].v) + '» ortiqcha', ln); return x; }, end() { if (i < T.length) throw new PyE('«' + (T[i].v instanceof Fl ? T[i].v.v : T[i].v) + '» ortiqcha', ln); }, peek: () => T[i] };
  }
  function parse(src) {
    const L = src.replace(/\t/g, '    ').split('\n').map((t, i) => ({ n: i + 1, ind: t.match(/^ */)[0].length, s: t.trim() })).filter(l => l.s && l.s[0] !== '#'); let i = 0;
    const stmt = (P, l) => {
      const w = P.peek(); if (w.t === 'w' && ['break', 'continue', 'pass'].includes(w.v)) { P.eat(w.v); P.end(); return { k: w.v, n: l.n }; }
      if (w.t === 'w' && KW.includes(w.v) && !['True', 'False', 'None', 'not'].includes(w.v)) throw new PyE('«' + w.v + '» bu asbobda ishlamaydi. Python maydonidan foydalaning', l.n);
      const a = P.ex(), o = P.peek(); if (o && o.t === 'o' && /^([-+*/%]|\*\*|\/\/)?=$/.test(o.v)) { if (a.k !== 'v' && a.k !== 'ix') throw new PyE('Bu qiymatga yozib bo\'lmaydi', l.n); P.eat(o.v); const v = P.ex(); P.end(); return { k: 'set', to: a, v: o.v === '=' ? v : { k: 'bin', o: o.v.slice(0, -1), a, b: v }, n: l.n }; }
      P.end(); return { k: 'ex', v: a, n: l.n };
    };
    const block = ind => {
      const B = []; if (!L[i] || L[i].ind !== ind) throw new PyE('Bo\'sh joylar soni noto\'g\'ri', L[i] ? L[i].n : 0);
      while (L[i] && L[i].ind >= ind) {
        const l = L[i]; if (l.ind > ind) throw new PyE('Ortiqcha bo\'sh joy (surilish)', l.n);
        const P = parser(lex(l.s, l.n), l.n), body = () => { P.need(':'); if (P.peek()) return i++, [stmt(P, l)]; i++; if (!L[i] || L[i].ind <= ind) throw new PyE('«:» dan keyin ichki qator 4 ta bo\'sh joy bilan yoziladi', l.n); return block(L[i].ind); };
        if (P.eat('while')) B.push({ k: 'while', c: P.ex(), b: body(), n: l.n });
        else if (P.eat('for')) { const v = P.peek(); if (!v || v.t !== 'w') throw new PyE('for dan keyin o\'zgaruvchi nomi kerak', l.n); P.eat(v.v); P.need('in'); B.push({ k: 'for', v: v.v, it: P.ex(), b: body(), n: l.n }); }
        else if (P.eat('if')) { const s = { k: 'if', br: [], n: l.n }; s.br.push([P.ex(), body(), l.n]); while (L[i] && L[i].ind === ind && /^(elif|else)\b/.test(L[i].s)) { const m = L[i], Q = parser(lex(m.s, m.n), m.n), el = Q.eat('else'); if (!el) Q.eat('elif'); const c = el ? null : Q.ex(); Q.need(':'); let b; if (Q.peek()) { i++; b = [stmt(Q, m)]; } else { i++; if (!L[i] || L[i].ind <= ind) throw new PyE('Ichki qator yozilmagan', m.n); b = block(L[i].ind); } s.br.push([c, b, m.n]); if (el) break; } B.push(s); }
        else if (P.is('elif') || P.is('else')) throw new PyE('Bundan oldin if yo\'q', l.n);
        else { B.push(stmt(P, l)); i++; }
      }
      return B;
    };
    const r = L.length ? block(L[0].ind) : []; if (i < L.length) throw new PyE('Bo\'sh joylar soni noto\'g\'ri', L[i].n); return r;
  }
  function run(src, max) {
    const V = Object.create(null), S = []; let out = '', ln = 0, cnt = 0; const bad = m => { throw new PyE(m, ln); };
    const snap = note => { if (S.length >= (max || 400)) { const x = new PyE('Dastur ' + (max || 400) + ' qadamdan oshdi. Cheksiz sikl emasmi?', ln); throw x; } S.push({ line: ln, vars: Object.fromEntries(Object.keys(V).map(k => [k, repr(V[k])])), out, note: note || '' }); };
    const ar = (o, a, b) => {
      if (o === '+' && typeof a === 'string' && typeof b === 'string') return a + b; if (o === '+' && Array.isArray(a) && Array.isArray(b)) return a.concat(b);
      if (o === '*' && (typeof a === 'string' || Array.isArray(a)) && Number.isInteger(b)) { if (a.length * b > 5000) bad('Natija juda katta'); return typeof a === 'string' ? a.repeat(Math.max(0, b)) : [].concat(...Array(Math.max(0, b)).fill(a)); } if (o === '*' && Number.isInteger(a) && typeof b === 'string') return ar(o, b, a);
      if (!isN(a) || !isN(b)) bad('Matn va sonni «' + o + '» bilan birlashtirib bo\'lmaydi. str() yoki int() ishlating');
      const f = a instanceof Fl || b instanceof Fl, x = num(a), y = num(b); if (/[/%]/.test(o) && y === 0) bad('Nolga bo\'lish mumkin emas');
      const r = o === '+' ? x + y : o === '-' ? x - y : o === '*' ? x * y : o === '/' ? x / y : o === '//' ? Math.floor(x / y) : o === '%' ? x - y * Math.floor(x / y) : x ** y; if (!isFinite(r)) bad('Son juda katta'); return f || o === '/' || (o === '**' && y < 0) ? new Fl(r) : r;
    };
    const idx = (a, i) => { if (typeof a !== 'string' && !Array.isArray(a)) bad('Bu qiymatda indeks yo\'q'); if (!Number.isInteger(i)) bad('Indeks butun son bo\'lishi kerak'); const k = i < 0 ? a.length + i : i; if (k < 0 || k >= a.length) bad('Indeks chegaradan chiqdi: ' + i + ' (uzunlik ' + a.length + ')'); return k; };
    const FN = {
      print: (a, kw) => { out += a.map(x => repr(x, true)).join(kw.sep != null ? kw.sep : ' ') + (kw.end != null ? kw.end : '\n'); if (out.length > 8000) bad('Chiqish juda uzun'); return null; }, len: a => a[0].length != null ? a[0].length : bad('len() matn yoki ro\'yxat uchun'),
      range: a => { if (!a.length || a.some(x => !Number.isInteger(x))) bad('range() ichida butun son bo\'lishi kerak'); const [s, t, d] = a.length === 1 ? [0, a[0], 1] : [a[0], a[1], a[2] == null ? 1 : a[2]]; if (!d) bad('range() qadami 0 bo\'lmaydi'); const r = []; for (let i = s; d > 0 ? i < t : i > t; i += d) { r.push(i); if (r.length > 5000) bad('range() juda katta'); } return r; },
      int: a => { const v = typeof a[0] === 'string' ? (/^\s*[-+]?\d+\s*$/.test(a[0]) ? +a[0] : NaN) : Math.trunc(num(a[0])); return isNaN(v) ? bad('«' + a[0] + '» butun son emas') : v; }, float: a => { const v = typeof a[0] === 'string' ? (a[0].trim() ? +a[0] : NaN) : num(a[0]); return isNaN(v) ? bad('«' + a[0] + '» son emas') : new Fl(v); }, str: a => repr(a[0], true),
      abs: a => a[0] instanceof Fl ? new Fl(Math.abs(a[0].v)) : Math.abs(num(a[0])), round: a => a[1] == null ? Math.round(num(a[0])) : new Fl(+num(a[0]).toFixed(a[1])), list: a => a.length ? [...a[0]] : [], sorted: a => [...a[0]].sort((x, y) => num(x) < num(y) ? -1 : num(x) > num(y) ? 1 : 0),
      sum: a => a[0].reduce((x, y) => ar('+', x, y), 0), max: a => { const l = a.length === 1 ? a[0] : a; if (!l.length) bad('Ro\'yxat bo\'sh'); return [...l].reduce((x, y) => num(y) > num(x) ? y : x); }, min: a => { const l = a.length === 1 ? a[0] : a; if (!l.length) bad('Ro\'yxat bo\'sh'); return [...l].reduce((x, y) => num(y) < num(x) ? y : x); }
    };
    const MT = { append: (o, a) => (o.push(a[0]), null), pop: (o, a) => { if (!o.length) bad('Ro\'yxat bo\'sh'); return o.splice(a.length ? idx(o, a[0]) : o.length - 1, 1)[0]; }, sort: o => { const s = FN.sorted([o]); o.splice(0, o.length, ...s); return null; }, reverse: o => (o.reverse(), null), upper: o => o.toUpperCase(), lower: o => o.toLowerCase(), count: (o, a) => Array.isArray(o) ? o.filter(x => same(x, a[0])).length : o.split(a[0]).length - 1 };
    const ev = x => {
      if (++cnt > 200000) bad('Hisob juda uzoq davom etdi');
      switch (x.k) {
        case 'c': return x.v; case 'f': return x.p.map(p => typeof p === 'string' ? p : repr(ev(p), true)).join('');
        case 'v': if (!(x.n in V)) bad('«' + x.n + '» hali yaratilmagan'); return V[x.n];
        case 'l': return x.a.map(ev); case 'neg': { const a = ev(x.a); if (!isN(a)) bad('Matnning ishorasi bo\'lmaydi'); return a instanceof Fl ? new Fl(-a.v) : -num(a); }
        case 'not': return !truth(ev(x.a)); case 'and': { const a = ev(x.a); return truth(a) ? ev(x.b) : a; } case 'or': { const a = ev(x.a); return truth(a) ? a : ev(x.b); }
        case 'bin': return ar(x.o, ev(x.a), ev(x.b)); case 'ix': { const a = ev(x.a); return a[idx(a, ev(x.x))]; }
        case 'cmp': { let a = ev(x.a); for (const [o, y] of x.L) { const b = ev(y); let r; if (o === '==' || o === '!=') r = same(a, b) === (o === '=='); else if (/in/.test(o)) { if (typeof b === 'string' ? typeof a !== 'string' : !Array.isArray(b)) bad('in faqat matn yoki ro\'yxat bilan ishlaydi'); r = (typeof b === 'string' ? b.includes(a) : b.some(z => same(z, a))) === (o === 'in'); } else { if (isN(a) !== isN(b)) bad('Matn bilan sonni solishtirib bo\'lmaydi'); const p = num(a), q = num(b); r = o === '<' ? p < q : o === '>' ? p > q : o === '<=' ? p <= q : p >= q; } if (!r) return false; a = b; } return true; }
        case 'call': { const kw = {}, a = []; x.a.forEach(z => { if (z.k === 'kw') kw[z.n] = ev(z.v); else a.push(ev(z)); });
          if (x.f.k === 'at') { const o = ev(x.f.a), m = MT[x.f.n], ls = Array.isArray(o); if (!Object.prototype.hasOwnProperty.call(MT, x.f.n) || (!ls && typeof o !== 'string') || (['append', 'pop', 'sort', 'reverse'].includes(x.f.n) && !ls) || (['upper', 'lower'].includes(x.f.n) && ls)) bad('.' + x.f.n + '() bu yerda ishlamaydi'); return m(o, a); }
          if (x.f.k === 'v' && x.f.n === 'input') bad('input() bu asbobda yo\'q. Qiymatni to\'g\'ridan-to\'g\'ri yozing: n = 5'); if (x.f.k !== 'v' || !Object.prototype.hasOwnProperty.call(FN, x.f.n)) bad('«' + (x.f.n || '?') + '()» funksiyasi bu asbobda yo\'q'); if (!a.length && !['print', 'list', 'range'].includes(x.f.n)) bad(x.f.n + '() ichi bo\'sh'); if (['len', 'sum', 'list', 'sorted'].includes(x.f.n) && a.length && typeof a[0] !== 'string' && !Array.isArray(a[0])) bad(x.f.n + '() matn yoki ro\'yxat uchun'); return FN[x.f.n](a, kw); }
        default: return bad('Bu yozuv qo\'llab-quvvatlanmaydi');
      }
    };
    const exec = B => { for (const s of B) {
      ln = s.n;
      if (s.k === 'set') { const v = ev(s.v); if (s.to.k === 'v') V[s.to.n] = v; else { const a = ev(s.to.a); if (!Array.isArray(a)) bad('Faqat ro\'yxat elementini o\'zgartirsa bo\'ladi'); a[idx(a, ev(s.to.x))] = v; } snap(); }
      else if (s.k === 'ex') { ev(s.v); snap(); } else if (s.k === 'pass') snap(); else if (s.k === 'break' || s.k === 'continue') { snap(s.k === 'break' ? 'Sikldan chiqildi' : 'Keyingi takrorlashga o\'tildi'); return s.k; }
      else if (s.k === 'if') { for (const [c, b, n] of s.br) { ln = n; const t = c === null || truth(ev(c)); if (c !== null) snap('Shart: ' + (t ? 'rost' : 'yolg\'on')); if (t) { const r = exec(b); if (r) return r; break; } } }
      else if (s.k === 'while') { for (;;) { ln = s.n; const t = truth(ev(s.c)); snap('Shart: ' + (t ? 'rost, takrorlanadi' : 'yolg\'on, sikl tugadi')); if (!t || exec(s.b) === 'break') break; } }
      else if (s.k === 'for') { const it = ev(s.it); if (typeof it !== 'string' && !Array.isArray(it)) bad('for faqat ro\'yxat, matn yoki range() bo\'ylab yuradi'); let br = false; for (const v of [...it]) { ln = s.n; V[s.v] = v; snap(s.v + ' = ' + repr(v)); if (exec(s.b) === 'break') { br = true; break; } } if (!br) { ln = s.n; snap('Sikl tugadi'); } }
    } return null; };
    try { exec(parse(src)); return { S, err: null }; } catch (x) { if (!(x instanceof PyE)) x = new PyE('Bu kod bu asbobda ishlamaydi', ln); return { S, err: { m: x.message, line: x.line || ln } }; }
  }
  const EXS = [['Yig\'indi', 's = 0\nfor i in range(1, 6):\n    s = s + i\nprint("Yig\'indi:", s)'], ['Eng kattasi', 'sonlar = [7, 12, 5, 19, 3]\nkatta = sonlar[0]\nfor x in sonlar:\n    if x > katta:\n        katta = x\nprint(katta)'], ['Ikkilikka o\'girish', 'n = 13\njavob = ""\nwhile n > 0:\n    javob = str(n % 2) + javob\n    n = n // 2\nprint(javob)'], ['Pufakcha saralash', 'a = [4, 2, 3, 1]\nfor i in range(len(a) - 1):\n    for j in range(len(a) - 1 - i):\n        if a[j] > a[j + 1]:\n            t = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = t\nprint(a)'], ['EKUB', 'a = 48\nb = 18\nwhile b != 0:\n    q = a % b\n    a = b\n    b = q\nprint("EKUB =", a)']];
  function iz(h) {
    let R = null, k = 0, tm = null, src = EXS[0][1];
    const stop = () => { clearInterval(tm); tm = null; };
    const edit = () => {
      stop(); R = null;
      h.innerHTML = '<div class="gm-filter">' + EXS.map((x, i) => '<button type="button" class="st-tab" data-e="' + i + '">' + e(x[0]) + '</button>').join('') + '</div><textarea class="inp mono iz-t" id="izT" rows="10" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python kodi"></textarea><p class="msg bad-t" id="izE" role="alert"></p><div class="acts"><button type="button" class="btn pri" data-go>▶ Qadamlab kuzatish</button><span class="muted">print, if, while, for, ro\'yxat va range() ishlaydi. To\'liq Python: <a href="#python">Python maydoni</a></span></div>';
      const t = $('#izT'); t.value = src; t.oninput = () => { src = t.value; }; t.onkeydown = ev => { if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); src = t.value; } };
    };
    const view = () => {
      const L = src.replace(/\s+$/, '').split('\n'), names = [...new Set(R.S.flatMap(s => Object.keys(s.vars)))];
      h.innerHTML = '<div class="iz"><div class="gd-code iz-c">' + L.map((t, i) => '<div class="gd-l" data-l="' + (i + 1) + '"><span>' + (i + 1) + '</span><code>' + (KM.hl(t, 'js') || ' ') + '</code></div>').join('') + '</div><div class="iz-r"><p class="iz-n" id="izN" aria-live="polite"></p><div id="izV" class="iz-v"></div><b>Ekranda</b><pre class="iz-o" id="izO"></pre></div></div><div class="acts iz-a"><button type="button" class="btn" data-m="0" aria-label="Boshiga">⏮</button><button type="button" class="btn" data-m="-">◀ Orqaga</button><button type="button" class="btn pri" data-m="+">Keyingi qadam ▶</button><button type="button" class="btn" data-m="p">⏵ Avto</button><button type="button" class="btn" data-ed>✏️ Kodni o\'zgartirish</button></div><input type="range" id="izS" min="0" max="' + R.S.length + '" value="0" aria-label="Qadam"><details class="iz-d" open><summary>Iz jadvali</summary><div class="scroll iz-w"><table class="xm-t"><thead><tr><th>Qadam</th><th>Qator</th>' + names.map(n => '<th>' + e(n) + '</th>').join('') + '<th>Izoh</th></tr></thead><tbody></tbody></table></div></details>';
      $('#izS').oninput = ev => { stop(); k = +ev.target.value; draw(); };
      function draw() {
        const s = R.S[k - 1], p = R.S[k - 2], last = k === R.S.length; $$('.iz-c .gd-l', h).forEach(x => x.classList.toggle('now', !!s && +x.dataset.l === s.line)); $$('.iz-c .gd-l', h).forEach(x => x.classList.toggle('er', !!R.err && last && +x.dataset.l === R.err.line));
        $('#izN').innerHTML = k ? '<b>' + k + ' / ' + R.S.length + '-qadam</b>, ' + s.line + '-qator bajarildi. ' + e(s.note) + (last ? R.err ? ' <span class="bad-t">' + R.err.line + '-qatorda xato: ' + e(R.err.m) + '.</span>' : ' <b class="ok-t">Dastur tugadi.</b>' : '') : 'Boshlash uchun <b>Keyingi qadam</b> ni bosing.';
        $('#izV').innerHTML = s && Object.keys(s.vars).length ? Object.entries(s.vars).map(([n, v]) => '<div class="' + (!p || p.vars[n] !== v ? 'new' : '') + '"><small>' + e(n) + '</small><b>' + e(v) + '</b></div>').join('') : '<span class="muted">O\'zgaruvchi hali yo\'q</span>';
        $('#izO').textContent = s ? s.out : ''; $('#izS').value = k; $('[data-m="+"]', h).disabled = last; $('[data-m="-"]', h).disabled = !k; $('[data-m="p"]', h).textContent = tm ? '⏸ To\'xtatish' : '⏵ Avto';
        $('tbody', h).innerHTML = R.S.slice(0, k).map((x, i) => '<tr class="' + (i === k - 1 ? 'hit' : '') + '"><td>' + (i + 1) + '</td><td>' + x.line + '</td>' + names.map(n => '<td' + (x.vars[n] != null && (!i || R.S[i - 1].vars[n] !== x.vars[n]) ? ' class="new"' : '') + '>' + e(x.vars[n] == null ? '' : x.vars[n]) + '</td>').join('') + '<td>' + e(x.note) + '</td></tr>').join(''); const w = $('.iz-w', h); w.scrollTop = w.scrollHeight;
      }
      h._draw = draw; draw();
    };
    h.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.e) { src = EXS[+b.dataset.e][1]; return edit(); } if (b.hasAttribute('data-ed')) return edit();
      if (b.hasAttribute('data-go')) { const r = run(src); if (!r.S.length) { $('#izE').textContent = r.err ? r.err.line + '-qator: ' + r.err.m + '.' : 'Avval kod yozing.'; return; } R = r; k = 0; return view(); }
      const m = b.dataset.m; if (!m) return; if (m !== 'p') stop(); if (m === '0') k = 0; if (m === '-') k = Math.max(0, k - 1); if (m === '+') k = Math.min(R.S.length, k + 1);
      if (m === 'p') { if (tm) stop(); else { if (k >= R.S.length) k = 0; tm = setInterval(() => { k++; if (k >= R.S.length) stop(); h._draw(); }, 900); } } h._draw();
    };
    KM.onLeave(stop); edit();
  }

  const LIST = [
    { id: 'sanoq', ic: '01', t: 'Sanoq sistemalari', d: 'Ikkilik, sakkizlik, o\'nlik, o\'n oltilik: yechim qadamlari bilan', f: sanoq },
    { id: 'mantiq', ic: '⊃', t: 'Mantiq elementlari', d: 'Kirishlarni bosing, rostlik jadvalini ko\'ring', f: mantiq },
    { id: 'formula', ic: '▦', t: 'Formula jadvali', d: 'Formula yozing va nusxalab ko\'ring', f: formula },
    { id: 'hajm', ic: '⚖', t: 'Fayl hajmi', d: 'Rasm, ovoz, video va matn hajmi, yuklash vaqti', f: hajm },
    { id: 'iz', ic: '</>', t: 'Kod izi', d: 'Python kodini qadamlab kuzating', f: iz }
  ];
  KM.asbob = { list: LIST, run, logic };
})();
