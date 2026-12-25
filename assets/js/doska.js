/* Elektron doska: qalam, marker, o'chirg'ich, shakllar, matn, jadval, lazer, parda, sahifalar.
   Chizmalar vektor ko'rinishida (1600×900) shu qurilmada saqlanadi, serverga yuborilmaydi. */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const W = 1600, H = 900, MAXB = 12;
  const COL = ['#111827', '#dc2626', '#2563eb', '#16a34a', '#ea580c', '#9333ea', '#ffffff'], WID = [4, 8, 16];
  const BG = [['oq', 'Oq'], ['katak', 'Katak'], ['chiziq', 'Chiziqli'], ['doska', 'Yashil doska']];
  const TOOLS = [['pen', '✏️', 'Qalam (P)', 'p'], ['mark', '🖍️', 'Marker (M)', 'm'], ['er', '🧽', 'O\'chirg\'ich (E)', 'e'], ['line', '╱', 'Chiziq (L)', 'l'], ['arr', '➚', 'Strelka (A)', 'a'], ['rect', '▭', 'To\'rtburchak (R)', 'r'], ['ell', '◯', 'Ellips (O)', 'o'], ['text', 'T', 'Matn (T)', 't'], ['table', '▦', 'Jadval (J)', 'j'], ['laser', '🔴', 'Lazer (Z)', 'z']];
  const key = () => 'km-doska-' + ((KM.session && KM.session.user.id) || 'x');
  const load = () => { try { const x = JSON.parse(localStorage.getItem(key()) || '[]'); return Array.isArray(x) ? x : []; } catch (x) { return []; } };
  const MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const blank = () => { const d = new Date(); return { id: Date.now().toString(36), t: 'Doska, ' + d.getDate() + '-' + MON[d.getMonth()], at: Date.now(), bg: 'oq', p: [[]] }; };

  /* ---------- chizish ---------- */
  function paintBg(c, bg) {
    c.fillStyle = bg === 'doska' ? '#14532d' : '#ffffff'; c.fillRect(0, 0, W, H);
    if (bg === 'katak' || bg === 'chiziq') { c.strokeStyle = '#d5deee'; c.lineWidth = 1.5; c.beginPath(); for (let y = 50; y < H; y += 50) { c.moveTo(0, y); c.lineTo(W, y); } if (bg === 'katak') for (let x = 50; x < W; x += 50) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke(); }
  }
  function paint(c, o, bg) {
    /* Yashil doskada qora qalam ko'rinmaydi: oq bo'r, oq qog'ozda esa oq qalam qora */
    const col = bg === 'doska' && o.c === '#111827' ? '#ffffff' : bg !== 'doska' && o.c === '#ffffff' ? '#111827' : o.c;
    c.save(); c.strokeStyle = c.fillStyle = col; c.lineWidth = o.w; c.lineCap = c.lineJoin = 'round';
    const p = o.p, [x1, y1] = p, x2 = p[p.length - 2], y2 = p[p.length - 1];
    if (o.k === 'mark') { c.globalAlpha = .35; c.lineWidth = o.w * 4; }
    c.beginPath();
    if (o.k === 'pen' || o.k === 'mark') { c.moveTo(x1, y1); if (p.length === 2) c.lineTo(x1 + .1, y1); for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); if (p.length > 2) c.lineTo(x2, y2); c.stroke(); }
    else if (o.k === 'line' || o.k === 'arr') { c.moveTo(x1, y1); c.lineTo(x2, y2); if (o.k === 'arr') { const a = Math.atan2(y2 - y1, x2 - x1), l = 14 + o.w * 2.5; c.moveTo(x2 - l * Math.cos(a - .5), y2 - l * Math.sin(a - .5)); c.lineTo(x2, y2); c.lineTo(x2 - l * Math.cos(a + .5), y2 - l * Math.sin(a + .5)); } c.stroke(); }
    else if (o.k === 'rect') { c.rect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); c.stroke(); }
    else if (o.k === 'ell') { c.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 2, 0, 0, 7); c.stroke(); }
    else if (o.k === 'table') { const X = Math.min(x1, x2), Y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1); for (let i = 0; i <= o.r; i++) { c.moveTo(X, Y + h * i / o.r); c.lineTo(X + w, Y + h * i / o.r); } for (let i = 0; i <= o.n; i++) { c.moveTo(X + w * i / o.n, Y); c.lineTo(X + w * i / o.n, Y + h); } c.stroke(); }
    else if (o.k === 'text') { c.font = '600 ' + o.s + 'px Manrope, sans-serif'; c.textBaseline = 'top'; o.t.split('\n').forEach((t, i) => c.fillText(t, x1, y1 + i * o.s * 1.25)); }
    c.restore();
  }
  const dist = (px, py, a, b, c, d) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((px - a) * (c - a) + (py - b) * (d - b)) / l)) : 0; return Math.hypot(px - a - t * (c - a), py - b - t * (d - b)); };
  function hit(o, x, y) {
    const r = 14 + o.w, p = o.p;
    if (o.k === 'text') { const L = o.t.split('\n'); return x > p[0] - 8 && y > p[1] - 8 && x < p[0] + Math.max(...L.map(t => t.length)) * o.s * .6 + 8 && y < p[1] + L.length * o.s * 1.25 + 8; }
    if (o.k === 'pen' || o.k === 'mark' || o.k === 'line' || o.k === 'arr') { if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) < r; for (let i = 0; i < p.length - 2; i += 2) if (dist(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) < r) return true; return false; }
    const [a, b, c, d] = [Math.min(p[0], p[2]), Math.min(p[1], p[3]), Math.max(p[0], p[2]), Math.max(p[1], p[3])];
    if (o.k === 'table') return x > a - r && x < c + r && y > b - r && y < d + r;
    if (o.k === 'ell') { const rx = (c - a) / 2 || 1, ry = (d - b) / 2 || 1, q = Math.hypot((x - (a + c) / 2) / rx, (y - (b + d) / 2) / ry); return Math.abs(q - 1) * Math.min(rx, ry) < r; }
    return [[a, b, c, b], [c, b, c, d], [c, d, a, d], [a, d, a, b]].some(s => dist(x, y, ...s) < r);
  }

  function page(app) {
    const all = load(); let B = all[0] || blank(), pg = 0, tool = 'pen', col = COL[0], wid = WID[0], cur = null, undo = [], redo = [], timer = null, pid = null, saveErr = false;
    app.innerHTML = '<section class="dk" id="dk"><div class="dk-top"><a class="back" href="#informatika">← Informatika</a><input class="dk-t" id="dkT" maxlength="60" aria-label="Doska nomi"><button type="button" class="dk-b" id="dkList" aria-expanded="false">' + KM.ic('📚') + ' Doskalarim</button><button type="button" class="dk-b" id="dkPng">' + KM.ic('⬇') + ' Rasm</button><button type="button" class="dk-b" id="dkFs">' + KM.ic('⛶') + ' To\'liq ekran</button></div>' +
      '<div class="dk-m"><div class="dk-tools" role="toolbar" aria-label="Doska asboblari">' + TOOLS.map(t => '<button type="button" data-t="' + t[0] + '" title="' + e(t[2]) + '" aria-label="' + e(t[2]) + '">' + KM.ic(t[1]) + '</button>').join('') + '<hr>' + COL.map(c => '<button type="button" class="dk-c" data-c="' + c + '" style="--c:' + c + '" aria-label="Rang ' + c + '"></button>').join('') + '<hr>' + WID.map((w, i) => '<button type="button" class="dk-w" data-w="' + w + '" aria-label="Qalinlik ' + (i + 1) + '"><i style="width:' + (5 + i * 5) + 'px;height:' + (5 + i * 5) + 'px"></i></button>').join('') + '</div>' +
      '<div class="dk-area"><div class="dk-p"><canvas id="dkC" width="' + W + '" height="' + H + '" aria-label="Doska"></canvas><canvas id="dkL" width="' + W + '" height="' + H + '" aria-hidden="true"></canvas><div class="dk-cur" id="dkCur" hidden><span>Parda: pastga suring</span></div></div></div></div>' +
      '<div class="dk-bot"><button type="button" class="dk-b" id="dkU" title="Ctrl+Z">' + KM.ic('↶') + ' Bekor</button><button type="button" class="dk-b" id="dkR" title="Ctrl+Y">' + KM.ic('↷') + ' Qaytar</button><select class="dk-b" id="dkBg" aria-label="Fon">' + BG.map(b => '<option value="' + b[0] + '">' + b[1] + '</option>').join('') + '</select><button type="button" class="dk-b" id="dkPar" aria-pressed="false">' + KM.ic('🪟') + ' Parda</button><button type="button" class="dk-b" id="dkClr">' + KM.ic('🗑') + ' Tozalash</button><span class="dk-sp"></span><button type="button" class="dk-b" id="dkPrev" aria-label="Oldingi sahifa">‹</button><b id="dkN"></b><button type="button" class="dk-b" id="dkNext" aria-label="Keyingi sahifa">›</button><button type="button" class="dk-b" id="dkAdd">＋ Sahifa</button><button type="button" class="dk-b" id="dkDel" title="Sahifani o\'chirish" aria-label="Sahifani o\'chirish">✕</button><span class="dk-s" id="dkS" aria-live="polite"></span></div><div class="dk-list" id="dkLs" hidden></div></section>';
    const C = $('#dkC'), c = C.getContext('2d'), L = $('#dkL'), l = L.getContext('2d'), P = () => B.p[pg];
    const empty = () => B.p.every(x => !x.length);
    const save = () => { clearTimeout(timer); timer = null; const r = load().filter(x => x.id !== B.id); if (!empty()) { B.at = Date.now(); r.unshift(B); } try { localStorage.setItem(key(), JSON.stringify(r.slice(0, MAXB))); saveErr = false; } catch (x) { saveErr = true; } const s = $('#dkS'); if (s) s.textContent = saveErr ? 'Joy yetmadi: rasm qilib yuklab oling' : 'Saqlandi'; };
    const soon = () => { clearTimeout(timer); timer = setTimeout(save, 700); const s = $('#dkS'); if (s) s.textContent = ''; };
    const draw = () => { paintBg(c, B.bg); P().forEach(o => paint(c, o, B.bg)); $('#dkN').textContent = (pg + 1) + ' / ' + B.p.length; $('#dkU').disabled = !undo.length; $('#dkR').disabled = !redo.length; $('#dkPrev').disabled = !pg; $('#dkNext').disabled = pg >= B.p.length - 1; };
    const snap = () => { undo.push([pg, P().slice()]); if (undo.length > 60) undo.shift(); redo = []; };
    const swap = (a, b) => { const s = a.pop(); if (!s) return; pg = Math.min(s[0], B.p.length - 1); b.push([pg, P().slice()]); B.p[pg] = s[1]; draw(); soon(); };
    const open = b => { B = b; pg = 0; undo = []; redo = []; $('#dkT').value = B.t; $('#dkBg').value = B.bg; draw(); };
    const ui = () => { $$('[data-t]').forEach(b => { b.classList.toggle('on', b.dataset.t === tool); b.setAttribute('aria-pressed', b.dataset.t === tool); }); $$('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === col)); $$('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === wid)); L.style.cursor = tool === 'text' ? 'text' : tool === 'er' ? 'cell' : 'crosshair'; };
    const pos = ev => { const r = L.getBoundingClientRect(); return [Math.round((ev.clientX - r.left) / r.width * W), Math.round((ev.clientY - r.top) / r.height * H)]; };

    function typing(x, y) {
      const old = $('.dk-in'); if (old) { old.blur(); return; }
      const t = document.createElement('textarea'), s = wid === WID[0] ? 36 : wid === WID[1] ? 52 : 80, k = L.getBoundingClientRect().width / W; let end = false;
      t.className = 'dk-in'; t.rows = 1; t.setAttribute('aria-label', 'Matn'); t.placeholder = 'Yozing…'; t.style.cssText = 'left:' + x / W * 100 + '%;top:' + y / H * 100 + '%;font-size:' + Math.max(16, s * k) + 'px;color:' + (B.bg === 'doska' ? '#fff' : col === '#ffffff' ? '#111827' : col);
      const put = () => { if (end) return; end = true; const v = t.value.trim(); t.remove(); if (v && C.isConnected) { snap(); P().push({ k: 'text', c: col, w: wid, s, t: v.slice(0, 600), p: [x, y] }); draw(); soon(); } };
      t.onblur = put; t.oninput = () => { t.rows = t.value.split('\n').length; }; t.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Escape') { t.value = ''; put(); } if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); put(); } };
      $('.dk-p').append(t); setTimeout(() => t.focus(), 0);
    }
    let er = false, dots = [], raf = 0;
    const laser = () => { raf = 0; const now = performance.now(); dots = dots.filter(d => now - d[2] < 700); l.clearRect(0, 0, W, H); dots.forEach((d, i) => { l.globalAlpha = 1 - (now - d[2]) / 700; l.fillStyle = '#ef4444'; l.beginPath(); l.arc(d[0], d[1], i === dots.length - 1 ? 13 : 7, 0, 7); l.fill(); }); l.globalAlpha = 1; if (dots.length) raf = requestAnimationFrame(laser); };
    const erase = (x, y) => { const k = P().filter(o => !hit(o, x, y)); if (k.length !== P().length) { if (!er) { snap(); er = true; } B.p[pg] = k; draw(); } };
    L.onpointerdown = ev => {
      if (pid !== null || ev.button > 0) return; ev.preventDefault(); const [x, y] = pos(ev);
      if (tool === 'text') return typing(x, y);
      pid = ev.pointerId; try { L.setPointerCapture(pid); } catch (z) {}
      if (tool === 'er') { er = false; return erase(x, y); }
      if (tool === 'laser') { dots.push([x, y, performance.now()]); if (!raf) laser(); return; }
      cur = { k: tool, c: col, w: wid, p: tool === 'pen' || tool === 'mark' ? [x, y] : [x, y, x, y] }; if (tool === 'table') { cur.r = 3; cur.n = 4; }
      paint(l, cur, B.bg);
    };
    L.onpointermove = ev => {
      if (tool === 'laser' && (pid === ev.pointerId || (pid === null && ev.pointerType === 'mouse'))) { const [x, y] = pos(ev); dots.push([x, y, performance.now()]); if (!raf) laser(); return; }
      if (pid !== ev.pointerId) return;
      const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [], list = evs.length ? evs : [ev];
      if (tool === 'er') return list.forEach(z => erase(...pos(z)));
      if (!cur) return;
      if (cur.k === 'pen' || cur.k === 'mark') list.forEach(z => { const [x, y] = pos(z), n = cur.p.length; if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) > 2.5) cur.p.push(x, y); });
      else { let [x, y] = pos(ev); if (ev.shiftKey) { const dx = x - cur.p[0], dy = y - cur.p[1], m = Math.max(Math.abs(dx), Math.abs(dy)); if (cur.k === 'line' || cur.k === 'arr') { if (Math.abs(dx) > Math.abs(dy)) y = cur.p[1]; else x = cur.p[0]; } else { x = cur.p[0] + Math.sign(dx) * m; y = cur.p[1] + Math.sign(dy) * m; } } cur.p[2] = x; cur.p[3] = y; }
      l.clearRect(0, 0, W, H); paint(l, cur, B.bg);
    };
    const up = ev => {
      if (pid !== ev.pointerId) return; pid = null; if (tool === 'er') { if (er) soon(); return; }
      if (!cur) return; const o = cur; cur = null; l.clearRect(0, 0, W, H);
      if (o.k !== 'pen' && o.k !== 'mark' && Math.hypot(o.p[2] - o.p[0], o.p[3] - o.p[1]) < 6) return;
      snap(); P().push(o); draw(); soon();
    };
    L.onpointerup = up; L.onpointercancel = up;

    $('.dk-tools').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.t) tool = b.dataset.t; if (b.dataset.c) { col = b.dataset.c; if (tool === 'er' || tool === 'laser') tool = 'pen'; } if (b.dataset.w) wid = +b.dataset.w; ui(); };
    $('#dkU').onclick = () => swap(undo, redo); $('#dkR').onclick = () => swap(redo, undo);
    $('#dkBg').onchange = ev => { B.bg = ev.target.value; draw(); soon(); };
    $('#dkT').oninput = ev => { B.t = ev.target.value.trim() || 'Nomsiz doska'; soon(); };
    $('#dkClr').onclick = () => { if (!P().length) return; snap(); B.p[pg] = []; draw(); soon(); };
    $('#dkPrev').onclick = () => { pg--; draw(); }; $('#dkNext').onclick = () => { pg++; draw(); };
    $('#dkAdd').onclick = () => { if (B.p.length >= 30) return; B.p.splice(pg + 1, 0, []); pg++; undo = []; redo = []; draw(); soon(); };
    KM.ui.confirmBtn($('#dkDel'), 'O\'chirilsinmi?', () => { B.p.splice(pg, 1); if (!B.p.length) B.p.push([]); pg = Math.min(pg, B.p.length - 1); undo = []; redo = []; draw(); soon(); });
    $('#dkPng').onclick = () => C.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = B.t.replace(/[\\/:*?"<>|]/g, '') + ' ' + (pg + 1) + '.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
    $('#dkFs').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : $('#dk').requestFullscreen(); } catch (x) {} };
    /* Parda: doskaning pastki qismini yopadi, surilganda ochiladi */
    const cu = $('#dkCur'); let cy = 12;
    const setCu = () => { cu.style.top = cy + '%'; };
    $('#dkPar').onclick = ev => { cu.hidden = !cu.hidden; cy = 12; setCu(); ev.currentTarget.setAttribute('aria-pressed', !cu.hidden); };
    cu.onpointerdown = ev => { try { cu.setPointerCapture(ev.pointerId); } catch (z) {} cu.onpointermove = z => { const r = L.getBoundingClientRect(); cy = Math.max(0, Math.min(94, (z.clientY - r.top) / r.height * 100 - 2)); setCu(); }; }; cu.onpointerup = cu.onpointercancel = () => { cu.onpointermove = null; };

    const LS = $('#dkLs'), lb = $('#dkList');
    const list = () => { save(); const a = load(); LS.innerHTML = '<button type="button" class="btn pri sm" data-new>＋ Yangi doska</button>' + (a.length ? a.map(b => '<div class="dk-li' + (b.id === B.id ? ' on' : '') + '"><button type="button" data-o="' + e(b.id) + '"><b>' + e(b.t) + '</b><small>' + b.p.length + ' sahifa · ' + new Date(b.at).toLocaleDateString('ru-RU') + '</small></button><button type="button" class="dk-x" data-x="' + e(b.id) + '" aria-label="' + e(b.t) + ': o\'chirish">✕</button></div>').join('') : '<p class="muted">Saqlangan doska yo\'q.</p>') + '<small class="muted">Oxirgi ' + MAXB + ' ta doska shu qurilmada saqlanadi.</small>'; $$('[data-x]', LS).forEach(b => KM.ui.confirmBtn(b, 'Ha', () => { const id = b.dataset.x; try { localStorage.setItem(key(), JSON.stringify(load().filter(x => x.id !== id))); } catch (z) {} if (id === B.id) open(blank()); list(); })); };
    lb.onclick = () => { LS.hidden = !LS.hidden; lb.setAttribute('aria-expanded', !LS.hidden); if (!LS.hidden) list(); };
    LS.onclick = ev => { const o = ev.target.closest('[data-o]'); if (ev.target.closest('[data-new]')) open(blank()); else if (o) { const b = load().find(x => x.id === o.dataset.o); if (b) open(b); } else return; LS.hidden = true; lb.setAttribute('aria-expanded', false); };
    const kd = ev => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return; const k = ev.key.toLowerCase();
      if (ev.ctrlKey || ev.metaKey) { if (k === 'z') { ev.preventDefault(); ev.shiftKey ? swap(redo, undo) : swap(undo, redo); } else if (k === 'y') { ev.preventDefault(); swap(redo, undo); } return; }
      const t = TOOLS.find(x => x[3] === k); if (t) { tool = t[0]; ui(); }
    };
    document.addEventListener('keydown', kd); document.body.classList.add('dk-on');
    KM.onLeave(() => { document.removeEventListener('keydown', kd); document.body.classList.remove('dk-on'); if (raf) cancelAnimationFrame(raf); if (timer) save(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); });
    open(B); ui();
  }
  KM.doska = { page };
})();
