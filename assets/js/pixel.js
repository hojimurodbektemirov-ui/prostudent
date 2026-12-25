/* Piksel qatlam: sahna (kechki informatika xonasi) va qisqa effektlar.
   Effekt rasmlari assets/img/px/ ichida: pixelfx kutubxonasidan (MIT, Patch va Hugo Duprez) eksport qilingan.
   Sahna shu faylda chiziladi, rasm yuklamaydi. Soniyasiga 10 kadr: kuchsiz kompyuterda ham yengil.
   "Ko'zni asrash" rejimi yoki "Harakatni kamaytirish" yoqilgan bo'lsa bitta qimirlamas kadr chiqadi, effektlar o\'ynamaydi. */
(function () {
  const SHEET = {"olov": {"w": 61, "h": 96, "n": 30, "c": 30, "f": 15.0, "x": 31, "y": 81, "loop": 1}, "sandiq": {"w": 160, "h": 70, "n": 70, "c": 12, "f": 15.0, "x": 82, "y": 60, "loop": 0}, "daraja": {"w": 154, "h": 128, "n": 49, "c": 12, "f": 15.0, "x": 77, "y": 108, "loop": 0}, "konfetti": {"w": 153, "h": 82, "n": 52, "c": 13, "f": 15.0, "x": 76, "y": 80, "loop": 0}, "zarba": {"w": 154, "h": 79, "n": 18, "c": 12, "f": 30.0, "x": 66, "y": 47, "loop": 0}, "bulut": {"w": 81, "h": 70, "n": 25, "c": 24, "f": 15.0, "x": 37, "y": 42, "loop": 0}, "yurak": {"w": 35, "h": 42, "n": 18, "c": 18, "f": 15.0, "x": 17, "y": 40, "loop": 1}, "tanga": {"w": 31, "h": 32, "n": 16, "c": 16, "f": 10.0, "x": 15, "y": 30, "loop": 1}};
  const DIR = 'assets/img/px/', V = '?v=1', cache = {};
  const still = () => document.documentElement.dataset.theme === 'eye' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const load = n => cache[n] || (cache[n] = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = DIR + n + '.png' + V; }));

  /* ---------- Kichik belgilar: har bir harf bitta piksel ---------- */
  const PAL = { k: '#7a2e0b', o: '#f07a1a', y: '#ffc83d', w: '#fff3c4', r: '#e5484d', R: '#a32632', p: '#ff9a9d', g: '#b87908', x: '#8b949e', X: '#6b7280', l: '#c3c9d1' };
  const ICON = {
    olov: ['....o.....', '....oo....', '...ooo..o.', '..ooyo.oo.', '.ooyyooyo.', '.oyyyyyyoo', 'ooyywwyyoo', 'ooywwwwyoo', '.oywwwwyo.', '..ooyyoo..'],
    yurak: ['.rr...rr..', 'rpprrrrrr.', 'rpprrrrrR.', 'rrrrrrrrR.', 'rrrrrrrRR.', '.rrrrrRR..', '..rrrRR...', '...rRR....', '....R.....'],
    tanga: ['...yyyy...', '.yywwwyyg.', '.ywyyyyyg.', 'ywyyggyyyg', 'ywyygyyyyg', 'yyyygyyyyg', 'yyyyggyyyg', '.yyyyyyyg.', '.yyyyyygg.', '...gggg...']
  };
  const GREY = { o: 'x', y: 'l', w: 'l', k: 'X', r: 'x', R: 'X', p: 'l', g: 'X' };
  function icon(n, off) {
    const rows = ICON[n]; let s = '';
    rows.forEach((r, y) => { for (let x = 0; x < r.length;) { const c = r[x]; let k = 1; while (r[x + k] === c) k++; if (c !== '.') s += '<path fill="' + PAL[off ? GREY[c] : c] + '" d="M' + x + ' ' + y + 'h' + k + 'v1h-' + k + 'z"/>'; x += k; } });
    return '<svg class="px-i" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- Effektlar ---------- */
  function sheetCanvas(n, scale) {
    const m = SHEET[n], c = document.createElement('canvas'); c.width = m.w; c.height = m.h; c.className = 'px-fx'; c.setAttribute('aria-hidden', 'true');
    c.style.width = m.w * scale + 'px'; c.style.height = m.h * scale + 'px'; return c;
  }
  function run(c, n, from, to, end) {
    const m = SHEET[n], g = c.getContext('2d');
    load(n).then(img => {
      let t0 = 0, last = -1;
      const put = k => { g.clearRect(0, 0, m.w, m.h); g.drawImage(img, k % m.c * m.w, (k / m.c | 0) * m.h, m.w, m.h, 0, 0, m.w, m.h); };
      put(from);
      const step = t => {
        if (!c.isConnected) return;
        t0 = t0 || t; const k = from + Math.floor((t - t0) / 1000 * m.f);
        if (k >= to && !m.loop) { if (end) end(put); return; }
        const kk = m.loop ? k % m.n : k; if (kk !== last) put(last = kk);
        requestAnimationFrame(step);
      };
      if (!still()) requestAnimationFrame(step); else if (end) end(put);
    }).catch(() => { if (end) end(() => {}); });
  }
  /* Bir martalik effekt. at: element (o'rtasida) yoki { x, y } (oynadagi nuqta). Bosishga xalaqit bermaydi. */
  function play(n, at, o) {
    if (still() || !SHEET[n]) return null;
    o = o || {}; const m = SHEET[n], s = o.scale || 2, c = sheetCanvas(n, s);
    const b = at && at.getBoundingClientRect ? at.getBoundingClientRect() : null;
    const x = b ? b.left + b.width * (o.ax == null ? .5 : o.ax) : at ? at.x : innerWidth / 2, y = b ? b.top + b.height * (o.ay == null ? .5 : o.ay) : at ? at.y : innerHeight / 2;
    c.classList.add('px-once'); c.style.left = Math.round(x - m.x * s) + 'px'; c.style.top = Math.round(y - m.y * s) + 'px';
    document.body.appendChild(c); run(c, n, 0, m.n, () => c.remove()); return c;
  }
  /* Yangi daraja: ekran bir lahza xiralashadi, bosilsa darhol yopiladi */
  function levelUp(lv) {
    if (still()) return;
    const d = document.createElement('div'), s = innerWidth < 700 ? 2 : 4; d.className = 'px-lv'; d.setAttribute('role', 'status'); d.innerHTML = '<b>' + lv + '-daraja</b>';
    const c = sheetCanvas('daraja', s), off = () => d.remove(); d.prepend(c); d.onclick = off; document.body.appendChild(d); run(c, 'daraja', 0, SHEET.daraja.n, off);
  }
  /* Sahifadagi joy: <span data-px="olov" data-s="2"></span> */
  const slot = (n, s, cls) => '<span class="px-s ' + (cls || '') + '" data-px="' + n + '" data-s="' + (s || 2) + '"></span>';

  /* Kataklar: har bir dars yoki 5 XP bitta katak */
  const cells = (d, n, cls) => '<span class="cells ' + (cls || '') + '" role="img" aria-label="' + d + ' / ' + n + '">' + Array.from({ length: n }, (_, i) => '<i' + (i < d ? ' class="d"' : i === d ? ' class="n"' : '') + '></i>').join('') + '</span>';

  /* ---------- Sahna ---------- */
  const H = 116, seedR = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const CODE = [['#8ab4ff', 5], ['#34d399', 9, 2], ['#ffc83d', 6, 2], ['#34d399', 11, 4], ['#ff9a5a', 7, 4], ['#8ab4ff', 8, 2], ['#34d399', 4], ['#e6fff5', 10], ['#ffc83d', 5, 2], ['#34d399', 9, 2], ['#8ab4ff', 6, 4], ['#34d399', 3]];
  function scene(g, W, f, winter, ox) {
    const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.translate(ox, 0); W -= ox;
    const desk = 82, floor = 108;
    const code = (x, y, c, a) => { for (let i = 0; i < 4; i++) { r(x + 3 - i, y + i, 2, 1, c); r(x + i, y + 3 + i, 2, 1, c); r(x + 11 + i, y + i, 2, 1, c); r(x + 14 - i, y + 3 + i, 2, 1, c); } for (let i = 0; i < 7; i++) r(x + 9 - (i >> 1), y + i, 2, 1, a); };
    /* Oyna: tun, oy, maktab va shahar chiroqlari */
    const wx = 92, wy = 14;
    r(wx - 3, wy - 3, 58, 54, '#071c16'); r(wx - 2, wy - 2, 56, 52, '#5b7d70'); r(wx - 2, wy - 2, 56, 1, '#86a89a');
    r(wx, wy, 52, 48, '#14234a'); r(wx, wy + 18, 52, 30, '#1b2f5e'); r(wx, wy + 32, 52, 16, '#274273');
    r(wx + 37, wy + 6, 6, 8, '#ffeebb'); r(wx + 36, wy + 7, 8, 6, '#ffeebb'); r(wx + 39, wy + 8, 2, 2, '#e4cd8c'); r(wx + 37, wy + 11, 1, 1, '#e4cd8c');
    [[4, 5], [12, 12], [21, 4], [29, 15], [47, 19], [8, 22]].forEach((s, i) => r(wx + s[0], wy + s[1], 1, 1, (f + i * 7) % 40 < 5 ? '#6f86bd' : '#dfe8ff'));
    r(wx, wy + 38, 9, 10, '#0e1a38'); r(wx + 7, wy + 34, 9, 14, '#101f42'); r(wx + 41, wy + 36, 11, 12, '#0e1a38');
    r(wx + 18, wy + 33, 22, 15, '#0b1730'); r(wx + 26, wy + 28, 6, 5, '#0b1730'); r(wx + 28, wy + 25, 2, 3, '#0b1730'); r(wx + 29, wy + 21, 1, 4, '#5b7d70'); r(wx + 30, wy + 21, 4, 2, '#34d399');
    for (let i = 0; i < 4; i++) { r(wx + 20 + i * 5, wy + 36, 3, 3, i === 2 ? '#1c2c55' : '#ffd97a'); r(wx + 20 + i * 5, wy + 42, 3, 3, i % 2 ? '#ffd97a' : '#1c2c55'); }
    r(wx + 10, wy + 37, 2, 2, '#ffd97a'); r(wx + 3, wy + 41, 2, 2, '#ffd97a'); r(wx + 45, wy + 39, 2, 2, '#ffd97a');
    if (winter) for (let i = 0; i < 26; i++) { const sp = 1 + (i % 3), y = Math.floor(seedR(i) * 48 + f * sp * .28) % 48, x = Math.floor(seedR(i + 50) * 52 + Math.sin(f / 9 + i) * 1.6 + 52) % 52; r(wx + x, wy + y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, i % 3 ? '#ffffff' : '#b9c9ee'); }
    r(wx + 25, wy, 2, 48, '#5b7d70'); r(wx, wy + 22, 52, 2, '#5b7d70'); r(wx - 4, wy + 50, 60, 3, '#86a89a'); r(wx - 4, wy + 53, 60, 1, '#3c5a4f');
    if (winter) { r(wx - 1, wy + 47, 14, 1, '#fff'); r(wx + 34, wy + 47, 17, 1, '#fff'); }
    /* Devordagi javon */
    const sx = 172; r(sx, 44, 54, 3, '#9a6540'); r(sx, 47, 54, 1, '#5f3b2a');
    [['#e5484d', 4, 15], ['#ffc83d', 3, 13], ['#8ab4ff', 5, 17], ['#34d399', 3, 12], ['#f4efe2', 4, 15]].reduce((x, b) => { r(x, 44 - b[2], b[1], b[2], b[0]); r(x, 46 - b[2], b[1], 1, 'rgba(0,0,0,.28)'); r(x + b[1] - 1, 44 - b[2], 1, b[2], 'rgba(0,0,0,.2)'); return x + b[1]; }, sx + 3);
    r(sx + 32, 40, 12, 4, '#c4713f'); r(sx + 33, 39, 10, 1, '#dd8a55'); r(sx + 37, 30, 2, 9, '#2f9e6d'); r(sx + 33, 31, 4, 3, '#34d399'); r(sx + 39, 28, 5, 3, '#34d399'); r(sx + 35, 26, 3, 3, '#5ee0ae'); r(sx + 40, 33, 3, 2, '#2f9e6d');
    /* Pol va stol */
    const A = -ox, w = W + ox; r(A, floor, w, 1, '#1d4a3c'); r(A, floor + 1, w, H - floor, '#08201a');
    r(A, desk, w, 3, '#b98055'); r(A, desk, w, 1, '#d9a274'); r(A, desk + 3, w, 4, '#7d4f34'); r(A, desk + 7, w, 1, '#4a2d20');
    for (let x = 8 - 74 * Math.ceil(ox / 74); x < W; x += 74) { r(x, desk + 8, 5, floor - desk - 8, '#5f3b2a'); r(x, desk + 8, 1, floor - desk - 8, '#7d4f34'); }
    /* Monitor */
    const mx = 26, my = 36;
    r(mx + 22, my + 39, 12, 5, '#3b4654'); r(mx + 15, my + 44, 26, 2, '#566375');
    r(mx - 3, my - 3, 62, 43, '#0d141c'); r(mx - 2, my - 2, 60, 41, '#3b4654'); r(mx - 2, my - 2, 60, 1, '#66758a'); r(mx, my, 56, 36, '#06261d'); r(mx, my, 56, 5, '#0d3d30');
    r(mx + 2, my + 2, 1, 1, '#ff5f57'); r(mx + 4, my + 2, 1, 1, '#febc2e'); r(mx + 6, my + 2, 1, 1, '#28c840');
    const T = f % 150, sum = CODE.reduce((a, c) => a + c[1], 0), typed = Math.min(sum, Math.floor(T * .9)); let left = typed, cy = my + 8, cx = mx + 4;
    for (const c of CODE) { if (left <= 0) break; const k = Math.min(left, c[1]); cx = mx + 4 + (c[2] || 0) * 2; for (let i = 0; i < k; i++) if (i % 4 !== 3) r(cx + i * 2, cy, 2, 1, c[0]); cx += k * 2; left -= k; if (left > 0) cy += 2; }
    if (f % 8 < 5) r(cx + 1, cy - 1, 2, 2, '#fff');
    /* Ekran nuri */
    g.globalAlpha = .07; r(mx - 14, my - 12, 84, 58, '#5ee0ae'); r(mx - 8, my - 7, 72, 50, '#5ee0ae'); g.globalAlpha = 1;
    /* Stol ustidagi buyumlar */
    r(96, desk - 9, 9, 9, '#f4efe2'); r(96, desk - 9, 9, 1, '#fff'); r(104, desk - 9, 1, 9, '#cfc6b2'); r(105, desk - 7, 3, 1, '#f4efe2'); r(107, desk - 6, 1, 3, '#f4efe2'); r(105, desk - 3, 3, 1, '#f4efe2'); r(99, desk - 6, 3, 3, '#10b981');
    for (let i = 0; i < 3; i++) { const a = (f * .5 + i * 5) % 15; g.globalAlpha = .55 * (1 - a / 15); r(99 + Math.round(Math.sin(a / 2 + i)) + i, desk - 12 - Math.floor(a), 1, 2, '#e9fff7'); } g.globalAlpha = 1;
    r(118, desk - 4, 24, 4, '#8ab4ff'); r(118, desk - 3, 23, 1, '#f4efe2'); r(121, desk - 8, 22, 4, '#e5484d'); r(121, desk - 7, 21, 1, '#f4efe2');
    /* Robot: o'zi yasalgan, chirog'i yonib turadi */
    const bx = 186, hop = f % 60 < 4 ? 1 : 0, by = desk - 25 - hop;
    r(bx + 8, by - 4, 1, 4, '#9fb0ac'); r(bx + 7, by - 6, 3, 2, f % 12 < 6 ? '#ff6b6b' : '#7a2f33');
    r(bx, by, 17, 12, '#c9d6d1'); r(bx, by, 17, 1, '#fff'); r(bx + 16, by, 1, 12, '#8ba39a'); r(bx + 2, by + 3, 13, 6, '#0c2b23');
    const bl = f % 34 < 2; r(bx + 4, by + (bl ? 6 : 4), 3, bl ? 1 : 3, '#5ee0ae'); r(bx + 10, by + (bl ? 6 : 4), 3, bl ? 1 : 3, '#5ee0ae');
    r(bx + 2, by + 13, 13, 8, '#a9bcb5'); r(bx + 2, by + 13, 13, 1, '#dfe9e5'); r(bx + 6, by + 15, 5, 3, '#ffc83d'); r(bx - 2, by + 14, 3, 6, '#8ba39a'); r(bx + 16, by + 14 - (f % 60 < 14 ? 4 : 0), 3, 6, '#8ba39a');
    r(bx + 1, desk - 4, 6, 4, '#34403c'); r(bx + 10, desk - 4, 6, 4, '#34403c');
    /* Uzoqdagi qism: ikkinchi monitor va kitoblar (keng ekranda ko'rinadi) */
    for (let x = 250; x < W; x += 92) { r(x + 16, desk - 5, 10, 3, '#3b4654'); r(x + 10, desk - 2, 22, 2, '#566375'); r(x - 2, desk - 36, 46, 31, '#3b4654'); r(x, desk - 34, 42, 27, '#0a2f25'); code(x + 13, desk - 25, '#dff7ec', f % 10 < 6 ? '#34d399' : '#1f7a5c'); }
    /* O'quvchi: orqadan, klaviaturada yozyapti */
    const bob = f % 24 < 12 ? 0 : 1, ty = T < sum / .9 ? f % 2 : 0, px = 40, py = 54 + bob;
    r(38, desk - 2, 34, 2, '#1b2430'); r(39, desk - 2, 32, 1, '#66758a');
    r(px + 6, py - 1, 16, 2, '#2b1a14'); r(px + 4, py + 1, 20, 14, '#3a241b'); r(px + 5, py, 18, 3, '#543526'); r(px + 7, py + 1, 7, 1, '#74503a'); r(px + 3, py + 5, 1, 8, '#2b1a14'); r(px + 24, py + 5, 1, 8, '#2b1a14');
    r(px + 2, py + 9, 2, 4, '#e2a884'); r(px + 24, py + 9, 2, 4, '#e2a884'); r(px + 7, py + 15, 14, 2, '#2b1a14'); r(px + 10, py + 16, 8, 3, '#e2a884');
    r(px + 1, py + 19, 26, 3, '#ffd766'); r(px - 2, py + 21, 32, 27, '#f2b92e'); r(px + 6, py + 19, 16, 5, '#d99a1f'); r(px + 8, py + 20, 12, 3, '#b87a12'); r(px - 2, py + 21, 1, 24, '#ffe491'); r(px + 29, py + 21, 1, 24, '#b87a12');
    r(px - 6, py + 25 - ty, 5, 10, '#f2b92e'); r(px + 29, py + 24 + ty, 5, 10, '#d99a1f'); r(px - 5, py + 23 - ty, 4, 3, '#e2a884'); r(px + 29, py + 22 + ty, 4, 3, '#e2a884');
code(px + 6, py + 28, '#0c2b23', '#0b7a5f');
    /* Stul suyanchig'i */
    r(px - 4, py + 43, 36, 3, '#2f5a4b'); r(px - 4, py + 46, 36, 20, '#214437'); r(px - 4, py + 43, 36, 1, '#4d8370');
  }

  const live = new Set(); let tick = 0, timer = 0;
  function frame() {
    tick++; const st = still();
    live.forEach(c => { if (!c.isConnected) { live.delete(c); if (c._ro) c._ro.disconnect(); return; } if (!st && !document.hidden && c._vis) scene(c.getContext('2d'), c.width, tick, winter, c._ox); });
    if (!live.size) { clearInterval(timer); timer = 0; }
  }
  const mo = new Date().getMonth(), winter = mo > 10 || mo < 2;
  function mountScene(el) {
    if (el._px) return; el._px = 1;
    const c = document.createElement('canvas'); c.className = 'px-scene'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Kechki informatika xonasi: o\'quvchi kompyuterda kod yozyapti, derazada tun'); el.appendChild(c); c._vis = true;
    const fit = () => { const w = el.clientWidth || 300, s = Math.max(2, +el.dataset.scale || (w > 1100 ? 5 : w > 700 ? 4 : 3)); c.width = Math.ceil(w / s); c._ox = el.hasAttribute('data-px-mid') ? Math.max(0, Math.round((w - 1180) / 2 / s) - 18) : 0; c.height = H; c.style.width = c.width * s + 'px'; c.style.height = H * s + 'px'; scene(c.getContext('2d'), c.width, tick || 70, winter, c._ox); };
    fit(); if (window.ResizeObserver) { c._ro = new ResizeObserver(fit); c._ro.observe(el); }
    if (window.IntersectionObserver) new IntersectionObserver(x => { c._vis = x[0].isIntersecting; }).observe(c);
    live.add(c); if (!tick) tick = 70; if (!timer) timer = setInterval(frame, 100);
  }
  function mount(root) {
    root.querySelectorAll('[data-px]:empty').forEach(el => { const n = el.dataset.px; if (!SHEET[n]) return; const c = sheetCanvas(n, +el.dataset.s); el.appendChild(c); run(c, n, 0, SHEET[n].n); });
    root.querySelectorAll('[data-px-scene]').forEach(mountScene);
  }
  new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches('[data-px],[data-px-scene]') || n.querySelector('[data-px],[data-px-scene]'))))) mount(document.body); }).observe(document.documentElement, { childList: true, subtree: true });

  if (document.body) mount(document.body);
  window.KM = window.KM || {};
  KM.px = { icon, cells, levelUp, slot, play, load, sheetCanvas, run, SHEET, still };
})();
