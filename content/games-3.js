/* O'yinlar: 8–11-sinf. Mantiqiy sxemalar, xatoni top, saralash algoritmi, sanoq tizimlari. */
{
const { U } = KM.games, e = KM.esc;

/* 11. Mantiqiy sxema */
const GT = { AND: ['VA', 'AND', (a, b) => a & b], OR: ['YOKI', 'OR', (a, b) => a | b], NOT: ['EMAS', 'NOT', a => 1 - a], XOR: ['XOR', 'XOR', (a, b) => a ^ b], NAND: ['VA-EMAS', 'NAND', (a, b) => 1 - (a & b)], NOR: ['YOKI-EMAS', 'NOR', (a, b) => 1 - (a | b)] };
KM.games.add({ id: 'mantiq', t: 'Mantiqiy sxema', d: 'Kirishlarni yoqib, chiqishdagi chiroqni yondirish', band: 'y', skill: 'Mantiq algebrasi', ic: '🔌', c1: '#a5f3fc', c2: '#0891b2', levels: 5,
  how: lv => lv === 4 ? 'Jadvalga qarang: qaysi mantiqiy element shunday ishlaydi?' : 'Chapdagi kirishlarni (0/1) bosing. Chiqish <b>berilgan qiymatga</b> teng bo\'lsin, keyin <b>Tekshirish</b>.',
  play(host, lv, api) {
    const R = 4; let r = 0, busy = false;
    const pool = [['AND', 'OR'], ['AND', 'OR', 'NOT'], ['AND', 'OR', 'NOT', 'XOR'], null, ['AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR']][lv - 1];
    const nGates = [1, 2, 2, 1, 3][lv - 1];
    function build() {
      let inputs = 0; const mk = depthLeft => {
        if (depthLeft <= 0) return { k: 'in', i: inputs++ };
        const g = U.pick(pool, 1)[0]; if (g === 'NOT') return { k: g, c: [mk(depthLeft - 1)] };
        const split = depthLeft - 1, a = Math.ceil(split / 2), b = split - a;
        return { k: g, c: Math.random() < .5 ? [mk(a), mk(b)] : [mk(b), mk(a)] };
      };
      const t = mk(nGates); return { t, n: inputs };
    }
    const ev = (n, x) => n.k === 'in' ? x[n.i] : GT[n.k][2](...n.c.map(c => ev(c, x)));
    host.innerHTML = '<div class="gl"><div class="gl-q" id="glq"></div><div class="gl-svg" id="gls"></div><div class="gl-o" id="glo"></div><div class="acts" id="gla"></div><p class="gl-msg" id="glm" aria-live="polite"></p></div>';
    const Q = host.querySelector('#glq'), Sv = host.querySelector('#gls'), O = host.querySelector('#glo'), A = host.querySelector('#gla'), msg = t => { host.querySelector('#glm').innerHTML = t; };
    let T, X, target;
    function layout(t) {
      const nodes = [], edges = []; let leaf = 0;
      const walk = n => { if (n.k === 'in') { n.x = 0; n.y = leaf++; } else { n.c.forEach(walk); n.x = 1 + Math.max(...n.c.map(c => c.x)); n.y = n.c.reduce((s, c) => s + c.y, 0) / n.c.length; n.c.forEach(c => edges.push([c, n])); } nodes.push(n); };
      walk(t); return { nodes, edges, cols: t.x + 1, rows: leaf };
    }
    function draw() {
      const L = layout(T.t), CW = 164, RH = 66, W = L.cols * CW + 90, H = Math.max(1, L.rows) * RH + 10, px = n => 20 + n.x * CW, py = n => 10 + n.y * RH + 22;
      const val = n => ev(n, X);
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="Mantiqiy sxema">';
      L.edges.forEach(([c, p], k) => { const x1 = px(c) + (c.k === "in" ? 56 : 104), y1 = py(c), x2 = px(p), y2 = py(p) + (p.c.length > 1 ? (p.c.indexOf(c) ? 9 : -9) : 0), on = val(c); s += '<path class="gl-w' + (on ? ' on' : '') + '" d="M' + x1 + ',' + y1 + ' C' + (x1 + 30) + ',' + y1 + ' ' + (x2 - 30) + ',' + y2 + ' ' + x2 + ',' + y2 + '"/>'; });
      const root = T.t, rx = px(root) + 104, ry = py(root), ro = val(root);
      s += '<path class="gl-w' + (ro ? ' on' : '') + '" d="M' + rx + ',' + ry + ' H' + (rx + 30) + '"/><circle class="gl-lamp' + (ro ? ' on' : '') + '" cx="' + (rx + 48) + '" cy="' + ry + '" r="17"/><text class="gl-lt" x="' + (rx + 48) + '" y="' + (ry + 5) + '" text-anchor="middle">' + ro + '</text>';
      L.nodes.forEach(n => {
        if (n.k === 'in') s += '<g class="gl-in' + (X[n.i] ? ' on' : '') + '" data-i="' + n.i + '" tabindex="0" role="button" aria-label="Kirish ' + String.fromCharCode(65 + n.i) + ': ' + X[n.i] + '"><rect x="' + px(n) + '" y="' + (py(n) - 18) + '" width="56" height="36" rx="18"/><text x="' + (px(n) + 28) + '" y="' + (py(n) + 5) + '" text-anchor="middle">' + String.fromCharCode(65 + n.i) + '=' + X[n.i] + '</text></g>';
        else s += '<g class="gl-g"><rect x="' + px(n) + '" y="' + (py(n) - 24) + '" width="104" height="48" rx="10"/><text x="' + (px(n) + 52) + '" y="' + (py(n) - 2) + '" text-anchor="middle" class="gl-gn">' + GT[n.k][0] + '</text><text x="' + (px(n) + 52) + '" y="' + (py(n) + 15) + '" text-anchor="middle" class="gl-gs">' + GT[n.k][1] + '</text></g>';
      });
      Sv.innerHTML = s + '</svg>';
    }
    function round() {
      api.step(r, R); busy = false; msg(''); O.innerHTML = ''; A.innerHTML = '';
      if (lv === 4) {
        const k = U.pick(['AND', 'OR', 'XOR', 'NAND', 'NOR'], 1)[0], f = GT[k][2];
        Q.innerHTML = 'Bu jadval qaysi elementniki?'; Sv.innerHTML = '<table class="tbl gl-tt"><thead><tr><th>A</th><th>B</th><th>Chiqish</th></tr></thead><tbody>' + [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => '<tr><td>' + a + '</td><td>' + b + '</td><td><b>' + f(a, b) + '</b></td></tr>').join('') + '</tbody></table>';
        O.innerHTML = U.shuffle(['AND', 'OR', 'XOR', 'NAND', 'NOR']).slice(0, 5).map(g => '<button class="btn" data-g="' + g + '">' + GT[g][0] + ' (' + g + ')</button>').join('');
        O.onclick = ev => { const b = ev.target.closest('[data-g]'); if (!b || busy) return; if (b.dataset.g === k) { busy = true; api.ok(b); msg('To\'g\'ri: <b>' + GT[k][0] + ' (' + k + ')</b>'); setTimeout(nextR, 1000); } else api.miss(b); };
        return;
      }
      for (let tries = 0; tries < 50; tries++) {
        T = build(); X = Array.from({ length: T.n }, () => U.rint(0, 1)); target = U.rint(0, 1);
        const combos = Array.from({ length: 1 << T.n }, (_, m) => Array.from({ length: T.n }, (_, i) => (m >> i) & 1));
        if (ev(T.t, X) !== target && combos.some(c => ev(T.t, c) === target)) break;
      }
      Q.innerHTML = 'Chiqish <b class="gl-tg' + (target ? ' on' : '') + '">' + target + '</b> bo\'lsin' + (target ? ' (chiroq yonsin)' : ' (chiroq o\'chsin)');
      draw();
      A.innerHTML = '<button class="btn pri" id="glc">Tekshirish</button>';
      A.querySelector('#glc').onclick = () => { if (busy) return; if (ev(T.t, X) === target) { busy = true; api.ok(Sv); msg('✓ ' + X.map((v, i) => String.fromCharCode(65 + i) + '=' + v).join(', ')); setTimeout(nextR, 900); } else { api.miss(Sv); msg('Chiqish hozir <b>' + ev(T.t, X) + '</b>. Kirishlarni o\'zgartiring.'); } };
    }
    Sv.onclick = ev2 => { const g = ev2.target.closest('.gl-in'); if (!g || busy) return; const i = +g.dataset.i; X[i] = 1 - X[i]; api.tap(); draw(); };
    Sv.onkeydown = ev2 => { if ((ev2.key === 'Enter' || ev2.key === ' ') && ev2.target.closest('.gl-in')) { ev2.preventDefault(); Sv.onclick(ev2); const i = ev2.target.dataset.i; const g = Sv.querySelector('.gl-in[data-i="' + i + '"]'); if (g) g.focus(); } };
    function nextR() { r++; if (r >= R) { api.step(1, 1); api.done(); } else round(); }
    round();
  } });

/* 12. Xatoni top (debugging) */
const BUGS = [
  [{ l: 'py', c: ['ism = input("Ismingiz: ")', 'print("Salom, " + ism', 'print("Xush kelibsiz!")'], b: [1], w: 'Qavs yopilmagan: print("Salom, " + ism)' },
   { l: 'py', c: ['a = 5', 'b = 3', 'Print(a + b)'], b: [2], w: 'Python katta-kichik harfni farqlaydi: print kichik harf bilan.' },
   { l: 'py', c: ['yosh = 12', 'if yosh >= 12', '    print("Kirish mumkin")'], b: [1], w: 'if qatori oxirida ikki nuqta (:) kerak.' },
   { l: 'py', c: ['son = input("Son: ")', 'natija = son * 2 + 1', 'print(natija)'], b: [0, 1], w: 'input() matn qaytaradi. Son uchun int(input(...)) kerak.' }],
  [{ l: 'py', c: ['# 1 dan 5 gacha chiqarish', 'for i in range(1, 5):', '    print(i)'], b: [1], w: 'range(1, 5) 4 da to\'xtaydi. range(1, 6) bo\'lishi kerak.' },
   { l: 'py', c: ['ballar = [5, 4, 3]', 'ortacha = sum(ballar) / 2', 'print(ortacha)'], b: [1], w: 'O\'rtacha uchun len(ballar) ga bo\'lish kerak, 2 ga emas.' },
   { l: 'py', c: ['x = 10', 'if x = 10:', '    print("o\'n")'], b: [1], w: 'Taqqoslash == bilan yoziladi, = bu qiymat berish.' },
   { l: 'py', c: ['def kvadrat(n):', '    n * n', 'print(kvadrat(4))'], b: [1], w: 'Funksiya natijani qaytarmayapti: return n * n kerak.' }],
  [{ l: 'js', c: ['const ism = "Ali";', 'ism = "Vali";', 'console.log(ism);'], b: [1], w: 'const qiymatini o\'zgartirib bo\'lmaydi. let ishlating.' },
   { l: 'js', c: ['let a = [1, 2, 3];', 'for (let i = 0; i <= a.length; i++) {', '  console.log(a[i]);', '}'], b: [1], w: 'i <= a.length oxirida undefined chiqaradi. i < a.length bo\'lsin.' },
   { l: 'js', c: ['function qosh(a, b) {', '  return a + b;', '}', 'console.log(qosh(2));'], b: [3], w: 'Ikkinchi argument berilmagan: natija NaN.' },
   { l: 'js', c: ['let x = "5";', 'if (x === 5) {', '  console.log("besh");', '}'], b: [0, 1], w: '"5" matn, 5 esa son. === turni ham solishtiradi.' }],
  [{ l: 'html', c: ['<h1>Sarlavha</h1>', '<p>Matn<p>', '<img src="rasm.png" alt="Rasm">'], b: [1], w: 'Yopuvchi teg </p> bo\'lishi kerak.' },
   { l: 'html', c: ['<ul>', '  <li>Olma</li>', '  <li>Nok</ul>', '</ul>'], b: [2], w: '<li> </li> bilan yopiladi.' },
   { l: 'css', c: ['p {', '  color: red', '  font-size: 18px;', '}'], b: [1], w: 'Har xususiyat oxirida nuqtali vergul (;) kerak.' },
   { l: 'css', c: ['h1 {', '  colour: blue;', '}'], b: [1], w: 'CSS da xususiyat nomi color.' }]
];
KM.games.add({ id: 'bug', t: 'Xatoni top', d: 'Python, JavaScript va HTML/CSS koddagi xato qatorni topish', band: 'y', skill: 'Dasturlash', ic: '🐞', c1: '#fde68a', c2: '#b45309', levels: 4,
  how: lv => ['Python asoslari', 'Python: mantiqiy xatolar', 'JavaScript', 'HTML va CSS'][lv - 1] + ': kodda bitta xato bor. Xato qatorni bosing.',
  play(host, lv, api) {
    const list = U.shuffle(BUGS[lv - 1]); let i = 0, busy = false;
    host.innerHTML = '<div class="gd"><div class="gd-code" id="gdc"></div><p class="gd-why" id="gdw" aria-live="polite"></p></div>';
    const C = host.querySelector('#gdc'), W = host.querySelector('#gdw');
    const show = () => { const s = list[i]; api.step(i, list.length); W.textContent = ''; C.innerHTML = '<div class="gd-h">' + ({ py: 'Python', js: 'JavaScript', html: 'HTML', css: 'CSS' })[s.l] + '</div>' + s.c.map((t, k) => '<button class="gd-l" data-k="' + k + '"><span>' + (k + 1) + '</span><code>' + KM.hl(t, s.l === 'py' ? 'js' : s.l) + '</code></button>').join(''); };
    C.onclick = ev => {
      const b = ev.target.closest('.gd-l'); if (!b || busy) return; const s = list[i];
      if (s.b.includes(+b.dataset.k)) { busy = true; b.classList.add('ok'); api.ok(b); W.innerHTML = '✓ ' + e(s.w); setTimeout(() => { busy = false; i++; if (i >= list.length) { api.step(1, 1); api.done(); } else show(); }, 2200); }
      else api.miss(b);
    };
    show();
  } });

/* 13. Saralash (pufakcha usuli) */
KM.games.add({ id: 'saralash', t: 'Saralash ustasi', d: 'Qo\'shni elementlarni almashtirib, ro\'yxatni eng kam qadamda tartiblash', band: 'y', skill: 'Algoritmlar', ic: '📊', c1: '#c4b5fd', c2: '#6d28d9', levels: 5,
  how: lv => (lv < 5 ? 'Ustunlarni <b>kichikdan kattaga</b>' : 'Endi <b>kattadan kichikka</b>') + ' tartiblang. Ikki qo\'shni ustun orasidagi ⇄ tugmasi ularni almashtiradi. Ortiqcha almashtirish xato hisoblanadi.',
  play(host, lv, api) {
    const n = [5, 6, 7, 8, 7][lv - 1], desc = lv === 5, R = 2; let r = 0, a, swaps, inv;
    host.innerHTML = '<div class="gq"><div class="gq-bars" id="gqb"></div><p class="gq-info" id="gqi" aria-live="polite"></p></div>';
    const Bx = host.querySelector('#gqb'), info = host.querySelector('#gqi');
    const bad = (x, y) => desc ? x < y : x > y;
    const sorted = () => a.every((v, i) => i === 0 || !bad(a[i - 1], v));
    const count = () => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (bad(a[i], a[j])) c++; return c; };
    const mx = () => Math.max(...a);
    const draw = (hi) => { Bx.innerHTML = a.map((v, i) => (i ? '<button class="gq-sw" data-i="' + (i - 1) + '" aria-label="' + a[i - 1] + ' va ' + v + ' ni almashtirish">⇄</button>' : '') + '<div class="gq-b' + (hi && hi.includes(i) ? ' hi' : '') + '"><i style="height:' + Math.round(v / mx() * 100) + '%"></i><b>' + v + '</b></div>').join(''); info.innerHTML = 'Almashtirishlar: <b>' + swaps + '</b> · eng kami: <b>' + inv + '</b>'; };
    function round() { api.step(r, R); do { a = U.shuffle(Array.from({ length: n }, () => U.rint(1, 30))); } while (sorted() || new Set(a).size < n - 1); swaps = 0; inv = count(); draw(); }
    let busy = false;
    Bx.onclick = ev => {
      const b = ev.target.closest('.gq-sw'); if (!b || busy) return; const i = +b.dataset.i;
      const useful = bad(a[i], a[i + 1]); [a[i], a[i + 1]] = [a[i + 1], a[i]]; swaps++;
      if (useful) api.tap(); else api.miss(b);
      draw([i, i + 1]);
      if (sorted()) { busy = true; api.ok(Bx); info.innerHTML = '✓ Tartiblandi: ' + swaps + ' ta almashtirish (eng kami ' + inv + '). Bu <b>pufakcha saralash</b> (bubble sort) g\'oyasi.'; setTimeout(() => { busy = false; r++; if (r >= R) { api.step(1, 1); api.done(); } else round(); }, 1600); }
    };
    round();
  } });

/* 14. Sanoq tizimlari poygasi */
KM.games.add({ id: 'sanoq', t: 'Sanoq tizimlari', d: 'Ikkilik, o\'nlik va o\'n oltilik sonlarni tez o\'girish', band: 'y', skill: 'Sanoq tizimlari', ic: '🔢', c1: '#bae6fd', c2: '#0284c7', levels: 5,
  how: lv => ['Ikkilik → o\'nlik', 'O\'nlik → ikkilik', 'O\'n oltilik → o\'nlik', 'O\'nlik → o\'n oltilik', 'Ikkilikda qo\'shish'][lv - 1] + ': to\'g\'ri javobni tanlang.',
  play(host, lv, api) {
    const N = 8; let i = 0, busy = false;
    const bin = x => x.toString(2), hex = x => x.toString(16).toUpperCase();
    function q() {
      let ask, ans, fmt = String, x;
      if (lv === 1) { x = U.rint(3, 31); ask = '<code>' + bin(x) + '</code>₂ = ?₁₀'; ans = x; }
      else if (lv === 2) { x = U.rint(3, 63); ask = x + '₁₀ = ?₂'; ans = x; fmt = bin; }
      else if (lv === 3) { x = U.rint(10, 255); ask = '<code>' + hex(x) + '</code>₁₆ = ?₁₀'; ans = x; }
      else if (lv === 4) { x = U.rint(10, 255); ask = x + '₁₀ = ?₁₆'; ans = x; fmt = hex; }
      else { const p = U.rint(2, 15), r = U.rint(2, 15); ask = '<code>' + bin(p) + '</code>₂ + <code>' + bin(r) + '</code>₂ = ?₂'; ans = p + r; fmt = bin; }
      const opts = new Set([ans]); const deltas = lv === 3 || lv === 4 ? [1, -1, 16, -16, 6, -6, 10, -10] : [1, -1, 2, -2, 4, -4, 8, -8];
      while (opts.size < 4) { const v = ans + U.pick(deltas, 1)[0]; if (v > 0) opts.add(v); }
      return { ask, ans, fmt, opts: U.shuffle([...opts]) };
    }
    host.innerHTML = '<div class="gn"><div class="gn-q" id="gnq"></div><div class="gn-o" id="gno"></div><p class="gn-h" id="gnh" aria-live="polite"></p></div>';
    const Q = host.querySelector('#gnq'), O = host.querySelector('#gno'), H = host.querySelector('#gnh');
    let cur;
    const show = () => { cur = q(); api.step(i, N); H.textContent = ''; Q.innerHTML = cur.ask; O.innerHTML = cur.opts.map(v => '<button class="btn gn-b" data-v="' + v + '"><code>' + cur.fmt(v) + '</code></button>').join(''); };
    O.onclick = ev => {
      const b = ev.target.closest('[data-v]'); if (!b || busy) return;
      if (+b.dataset.v === cur.ans) { busy = true; api.ok(b); setTimeout(() => { busy = false; i++; if (i >= N) { api.step(1, 1); api.done(); } else show(); }, 600); }
      else { api.miss(b); b.disabled = true; H.innerHTML = lv === 1 || lv === 5 ? 'Maslahat: ikkilik sonning har bir xonasi o\'ngdan 1, 2, 4, 8, 16… qiymatga ega.' : lv === 2 ? 'Maslahat: sonni 2 ga ketma-ket bo\'lib, qoldiqlarni pastdan yuqoriga yozing.' : 'Maslahat: A=10, B=11, C=12, D=13, E=14, F=15. Chapdagi raqam 16 ga ko\'paytiriladi.'; }
    };
    show();
  } });
}
