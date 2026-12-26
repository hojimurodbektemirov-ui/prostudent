/* Admin panel: Statistika (grafiklar, reytinglar) va Adminlar boshqaruvi.
   Ma'lumot: KM.api.admin.stats() → { days, students:[{id,n,cid,xp,ls,by:{prefiks:soni},inf,vk,sub,pct}], daily:[{d,p,n}], active:[{d,u}] } */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const api = () => KM.api.admin;
  const COURSES = [
    { k: 'dast', t: 'Dasturlash', v: '--c1' },
    { k: 'inf', t: 'Informatika', v: '--c2' },
    { k: 'off', t: 'Office', v: '--c3' },
    { k: 'ai', t: 'AI', v: '--c4' }
  ];
  const courseOf = p => p === 'inf' ? 'inf' : /^\d+$/.test(p) || /^(html|css|js|loyiha)$/.test(p) ? 'dast' : /^(excel|word|ppt|access)$/.test(p) ? 'off' : p === 'ai' ? 'ai' : null;
  const per = s => { const r = { dast: 0, inf: s.inf || 0, off: 0, ai: 0 }; Object.entries(s.by || {}).forEach(([p, n]) => { const c = courseOf(p); if (c && c !== 'inf') r[c] += n; }); return r; };
  const fmtN = n => Number(n || 0).toLocaleString('ru-RU').replace(/,/g, ' ');
  const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ddmm = k => k.slice(8, 10) + '.' + k.slice(5, 7);
  const nice = m => { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; };
  let tipEl = null;
  function tip(ev, html) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'st-tip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
    if (!html) { tipEl.hidden = true; return; }
    tipEl.innerHTML = html; tipEl.hidden = false;
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight, x = Math.min(innerWidth - w - 8, ev.clientX + 14), y = ev.clientY - h - 12 < 8 ? ev.clientY + 16 : ev.clientY - h - 12;
    tipEl.style.left = Math.max(8, x) + 'px'; tipEl.style.top = y + 'px';
  }
  const bindTips = root => {
    if (root._tips) return; root._tips = true; // sahifa har ochilganda tinglovchi qayta qo'shilmasin
    root.addEventListener('pointermove', ev => { const t = ev.target.closest('[data-tip]'); tip(ev, t ? t.dataset.tip : null); });
    root.addEventListener('pointerleave', () => tip(null, null));
  };
  const head = (title, lead, acts) => '<section class="ahead grid-bg"><div class="wrap"><a class="back" href="#admin">← Admin panel</a><h1>' + title + '</h1><p class="lead">' + lead + '</p>' + (acts || '') + '</div></section>';
  const toast = (t, ok) => { const d = document.createElement('div'); d.className = 'toast' + (ok ? ' ok' : ''); d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); };
  const needSql = x => /km_admin_(stats|admins|create_admin|set_role)|could not find|schema cache|404/i.test(x.message || '');
  const sqlHint = '<div class="panel st-warn"><h2>Bazani yangilash kerak</h2><p>Bu bo\'lim uchun serverda yangi funksiyalar kerak. Supabase saytida <b>SQL Editor</b> ni oching, <code>supabase/v6_admin_stats.sql</code> fayli matnini joylashtirib <b>Run</b> bosing. Keyin sahifani yangilang.</p></div>';

  /* ================= STATISTIKA ================= */
  let state = { g: '', days: 30, tab: 'xp', all: false };
  try { Object.assign(state, JSON.parse(localStorage.getItem('km-stats') || '{}'), { all: false }); } catch (x) {}
  const remember = () => { try { localStorage.setItem('km-stats', JSON.stringify({ g: state.g, days: state.days, tab: state.tab })); } catch (x) {} };
  let cache = null, curRO = null;
  async function page(app, D) {
    app.innerHTML = head('Statistika', 'O\'quvchilar faolligi va natijalari grafiklarda: kim eng faol, qaysi kurs ko\'proq o\'qilmoqda, kim yordamga muhtoj.') + '<section class="band"><div class="wrap"><div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i><i></i></div></div></section>';
    const here = KM.here(), dn = state.days;
    let R;
    try { R = await api().stats(dn); } catch (x) { if (!here()) return; app.innerHTML = head('Statistika', '') + '<section class="band"><div class="wrap">' + (needSql(x) ? sqlHint : '<div class="panel"><p>' + e(x.message) + '</p></div>') + '</div></section>'; return; }
    if (!here() || dn !== state.days) return;
    cache = { R, D }; draw(app);
  }
  function inGroup(D, gid) {
    if (!gid) return () => true;
    const c = D.classes.find(c => c.id === gid); if (!c) return () => true;
    if (c.kind === 'togarak') { const m = new Set(c.member_ids || []); return s => m.has(s.id); }
    return s => s.cid === gid;
  }
  function draw(app) {
    const { R, D } = cache, f = inGroup(D, state.g), S = R.students.filter(f), ids = new Set(S.map(s => s.id));
    const groups = D.classes.slice().sort((a, b) => (a.kind > b.kind ? 1 : -1) || a.grade - b.grade || a.name.localeCompare(b.name));
    const now = Date.now(), seen = s => s.ls ? (now - new Date(s.ls).getTime()) / 864e5 : Infinity;
    const totals = S.map(s => Object.assign({ s, xp: s.xp || 0, vk: s.vk || 0, gs: s.gs != null ? s.gs : Object.values(s.gb || {}).reduce((t, v) => t + v, 0), pct: s.pct }, per(s)));
    // kunlik ma'lumot: guruh filtri faqat o'quvchilar ro'yxatiga ta'sir qiladi; kunlik grafik umumiy bo'lsa ham ko'rsatiladi
    const days = []; for (let i = R.days - 1; i >= 0; i--) days.push(dayKey(new Date(now - i * 864e5)));
    const daily = {}; days.forEach(d => { daily[d] = { dast: 0, inf: 0, off: 0, ai: 0 }; });
    R.daily.forEach(x => { const c = courseOf(x.p); if (c && daily[x.d]) daily[x.d][c] += x.n; });
    const periodDone = days.reduce((t, d) => t + COURSES.reduce((a, c) => a + daily[d][c.k], 0), 0);
    const today = S.filter(s => seen(s) < 1).length, avgXp = S.length ? Math.round(totals.reduce((t, x) => t + x.xp, 0) / S.length) : 0;
    const share = COURSES.map(c => ({ c, n: totals.reduce((t, x) => t + x[c.k], 0) }));
    const act = [['Bugun', seen => seen < 1], ['2–7 kun', s => s >= 1 && s < 7], ['8–30 kun', s => s >= 7 && s < 30], ['30 kundan ko\'p / kirmagan', s => s >= 30]].map(([t, fn]) => ({ t, n: S.filter(s => fn(seen(s))).length }));
    const gstats = groups.map(g => { const fn = inGroup(D, g.id), ss = totals.filter(x => fn(x.s)); return { g, n: ss.length, xp: ss.length ? Math.round(ss.reduce((t, x) => t + x.xp, 0) / ss.length) : 0, ls: ss.length ? Math.round(ss.reduce((t, x) => t + x.dast + x.inf + x.off + x.ai, 0) / ss.length * 10) / 10 : 0 }; }).filter(x => x.n);
    const games = KM.games ? KM.games.list.map(g => { let n = 0, pl = 0; S.forEach(s => { const v = (s.gb || {})[g.id] || 0; n += v; if (v) pl++; }); return { t: g.t, ic: g.ic, n, p: pl, band: ({ b: '1–4-sinf', o: '5–7-sinf', y: '8–11-sinf' })[g.band], sec: g.sec || '' }; }).filter(g => g.n || !/^informatika-/.test(g.sec)).sort((a, b) => b.n - a.n) : [];
    const TABS = [['xp', 'Umumiy XP', null], ['dast', 'Dasturlash', '--c1'], ['inf', 'Informatika', '--c2'], ['off', 'Office', '--c3'], ['ai', 'AI', '--c4'], ['gs', 'O\'yinlar ⭐', null], ['vk', 'Viktorina', null], ['pct', 'Topshiriqlar (%)', null]];
    app.innerHTML = head('Statistika', 'O\'quvchilar faolligi va natijalari grafiklarda: kim eng faol, qaysi kurs ko\'proq o\'qilmoqda, kim yordamga muhtoj.') +
      '<section class="band st"><div class="wrap">' +
      '<div class="st-filters" role="group" aria-label="Filtrlar"><label><span>Guruh</span><select class="inp sm" id="stg"><option value="">Barcha o\'quvchilar</option>' + groups.map(g => '<option value="' + e(g.id) + '"' + (g.id === state.g ? ' selected' : '') + '>' + e(g.name) + (g.kind === 'togarak' ? ' (to\'garak)' : '') + '</option>').join('') + '</select></label>' +
      '<div class="cseg" role="group" aria-label="Davr">' + [7, 30, 90].map(d => '<button class="btn sm' + (state.days === d ? ' on' : '') + '" data-days="' + d + '" aria-pressed="' + (state.days === d) + '">' + d + ' kun</button>').join('') + '</div></div>' +
      '<div class="st-kpis"><div class="st-kpi"><b>' + fmtN(S.length) + '</b><span>o\'quvchi</span></div><div class="st-kpi"><b>' + fmtN(today) + '</b><span>bugun faol</span></div><div class="st-kpi"><b>' + fmtN(periodDone) + '</b><span>' + R.days + ' kunda tugatilgan dars' + (state.g ? ' (hamma guruhlar)' : '') + '</span></div><div class="st-kpi"><b>' + fmtN(avgXp) + '</b><span>o\'rtacha XP</span></div></div>' +
      '<div class="st-grid"><article class="panel st-card st-wide"><div class="st-h"><h2>Kunlik faollik</h2><span class="muted">Har kuni tugatilgan darslar, kurslar bo\'yicha</span></div>' + legend(COURSES.map(c => [c.t, c.v, days.reduce((t, d) => t + daily[d][c.k], 0)])) + '<div class="st-chart" id="ch-daily"></div>' +
      '<details class="st-tbl"><summary>Jadval ko\'rinishi</summary><div class="scroll"><table class="tbl"><thead><tr><th>Sana</th>' + COURSES.map(c => '<th class="r">' + c.t + '</th>').join('') + '<th class="r">Jami</th></tr></thead><tbody>' + days.slice().reverse().filter(d => COURSES.some(c => daily[d][c.k])).map(d => '<tr><td>' + ddmm(d) + '</td>' + COURSES.map(c => '<td class="r">' + daily[d][c.k] + '</td>').join('') + '<td class="r"><b>' + COURSES.reduce((t, c) => t + daily[d][c.k], 0) + '</b></td></tr>').join('') + '</tbody></table></div></details></article>' +
      '<article class="panel st-card"><div class="st-h"><h2>Kurslar ulushi</h2><span class="muted">Jami tugatilgan darslar</span></div><div class="st-donut" id="ch-share"></div></article>' +
      '<article class="panel st-card"><div class="st-h"><h2>Kim qachon kirgan</h2><span class="muted">Oxirgi kirish bo\'yicha o\'quvchilar</span></div><div id="ch-act"></div></article>' +
      '</div>' +
      '<article class="panel st-card st-rank"><div class="st-h"><h2>Reyting</h2><span class="muted">Kim birinchi, kim oxirgi</span></div><div class="st-tabs" role="tablist">' + TABS.map(t => '<button role="tab" class="st-tab' + (state.tab === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '" aria-selected="' + (state.tab === t[0]) + '">' + (t[2] ? '<i style="background:var(' + t[2] + ')"></i>' : '') + t[1] + '</button>').join('') + '</div><div id="rank"></div></article>' +
      (games.length ? '<article class="panel st-card"><div class="st-h"><h2>O\'yinlar: yulduzlar</h2><span class="muted">Har bir o\'yinda to\'plangan yulduzlar va o\'ynaganlar soni</span></div><div id="ch-games"></div></article>' : '') +
      (gstats.length > 1 && !state.g ? '<article class="panel st-card"><div class="st-h"><h2>Guruhlarni taqqoslash</h2><span class="muted">O\'rtacha XP (bir o\'quvchiga)</span></div><div id="ch-groups"></div></article>' : '') +
      '</div></section>';
    $('#stg').onchange = ev => { state.g = ev.target.value; state.all = false; remember(); draw(app); };
    $$('[data-days]').forEach(b => b.onclick = () => { state.days = +b.dataset.days; remember(); page(app, D); });
    $$('.st-tab').forEach(b => b.onclick = () => { state.tab = b.dataset.tab; state.all = false; remember(); $$('.st-tab').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); rank(totals, TABS); });
    const render = () => {
      if (!$('#ch-daily')) return;
      stacked($('#ch-daily'), days, daily);
      donut($('#ch-share'), share);
      hbars($('#ch-act'), act.map((a, i) => ({ t: a.t, n: a.n, v: '--c' + (i === 3 ? 'm' : '1'), op: [1, .75, .5, 1][i] })), { unit: 'o\'quvchi' });
      if ($('#ch-games')) hbars($('#ch-games'), games.map(x => ({ t: x.ic + ' ' + x.t, n: x.n, v: '--c4', sub: x.p + ' o\'quvchi o\'ynagan · ' + x.band })), { unit: 'yulduz' });
      if ($('#ch-groups')) hbars($('#ch-groups'), gstats.sort((a, b) => b.xp - a.xp).map(x => ({ t: x.g.name, n: x.xp, v: '--c1', sub: x.n + ' o\'quvchi · o\'rtacha ' + x.ls + ' dars' })), { unit: 'XP' });
    };
    render(); rank(totals, TABS);
    bindTips(app);
    if (curRO) curRO.disconnect();
    const ro = curRO = new ResizeObserver(() => { clearTimeout(ro.t); ro.t = setTimeout(render, 120); }); ro.observe($('#ch-daily'));
    if (KM.onLeave) KM.onLeave(() => { ro.disconnect(); clearTimeout(ro.t); tip(null, null); });
  }
  const legend = items => '<ul class="st-leg">' + items.map(([t, v, n]) => '<li><i style="background:var(' + v + ')"></i>' + e(t) + (n != null ? ' <b>' + fmtN(n) + '</b>' : '') + '</li>').join('') + '</ul>';

  /* Kunlik: ustunlar ustma-ust (stacked), kurs ranglari, 2px oraliq */
  function stacked(host, days, daily) {
    const W = Math.max(300, host.clientWidth), H = 240, L = 34, Rr = 6, T = 10, B = 26, n = days.length;
    const tot = days.map(d => COURSES.reduce((t, c) => t + daily[d][c.k], 0)), mx = nice(Math.max(4, ...tot));
    const cw = (W - L - Rr) / n, bw = Math.max(2, Math.min(28, cw * 0.66)), y = v => T + (H - T - B) * (1 - v / mx);
    let s = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="Kunlik faollik grafigi">';
    for (let i = 0; i <= 4; i++) { const v = mx * i / 4, yy = y(v); s += '<line class="st-grid-l" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + yy + '" y2="' + yy + '"/><text class="st-ax" x="' + (L - 6) + '" y="' + (yy + 4) + '" text-anchor="end">' + fmtN(Math.round(v)) + '</text>'; }
    const step = Math.ceil(n / Math.max(2, Math.floor((W - L) / 46)));
    days.forEach((d, i) => {
      const x = L + cw * i + (cw - bw) / 2; let acc = 0;
      const segs = COURSES.filter(c => daily[d][c.k] > 0);
      segs.forEach((c, j) => {
        const v = daily[d][c.k], y1 = y(acc + v), y0 = y(acc), top = j === segs.length - 1, hgt = Math.max(1, y0 - y1 - (j ? 2 : 0));
        s += top ? '<path d="' + roundTop(x, y1, bw, hgt, Math.min(4, bw / 2, hgt)) + '" fill="var(' + c.v + ')"/>' : '<rect x="' + x + '" y="' + y1 + '" width="' + bw + '" height="' + hgt + '" fill="var(' + c.v + ')"/>';
        acc += v;
      });
      const tp = '<b>' + ddmm(d) + '</b>' + COURSES.map(c => '<span><i style="background:var(' + c.v + ')"></i>' + c.t + ': ' + daily[d][c.k] + '</span>').join('') + '<span>Jami: <b>' + tot[i] + '</b></span>';
      s += '<rect class="st-hit" x="' + (L + cw * i) + '" y="' + T + '" width="' + cw + '" height="' + (H - T - B) + '" data-tip="' + e(tp) + '"/>';
      if (i % step === 0 || i === n - 1) s += '<text class="st-ax" x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + ddmm(d) + '</text>';
    });
    s += '<line class="st-base" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y(0) + '" y2="' + y(0) + '"/></svg>';
    host.innerHTML = s;
  }
  const roundTop = (x, y, w, h, r) => 'M' + x + ',' + (y + h) + 'V' + (y + r) + 'Q' + x + ',' + y + ' ' + (x + r) + ',' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + 'V' + (y + h) + 'Z';

  function donut(host, share) {
    const tot = share.reduce((t, x) => t + x.n, 0), R0 = 78, r1 = 50, cx = 90, cy = 90;
    if (!tot) { host.innerHTML = '<p class="muted">Hali tugatilgan dars yo\'q.</p>'; return; }
    let a0 = -Math.PI / 2, s = '<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Kurslar ulushi">';
    share.forEach(x => {
      if (!x.n) return; const a1 = a0 + x.n / tot * Math.PI * 2, gap = share.filter(y => y.n).length > 1 ? 0.012 : 0;
      const p = (a, r) => (cx + r * Math.cos(a)).toFixed(2) + ',' + (cy + r * Math.sin(a)).toFixed(2), big = a1 - a0 > Math.PI ? 1 : 0;
      const tp = '<b>' + x.c.t + '</b><span>' + fmtN(x.n) + ' dars · ' + Math.round(x.n / tot * 100) + '%</span>';
      s += x.n === tot ? '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((R0 + r1) / 2) + '" fill="none" stroke="var(' + x.c.v + ')" stroke-width="' + (R0 - r1) + '" data-tip="' + e(tp) + '"/>'
        : '<path d="M' + p(a0 + gap, R0) + 'A' + R0 + ',' + R0 + ' 0 ' + big + ' 1 ' + p(a1 - gap, R0) + 'L' + p(a1 - gap, r1) + 'A' + r1 + ',' + r1 + ' 0 ' + big + ' 0 ' + p(a0 + gap, r1) + 'Z" fill="var(' + x.c.v + ')" data-tip="' + e(tp) + '"/>';
      a0 = a1;
    });
    s += '<text x="90" y="88" text-anchor="middle" class="st-dn">' + fmtN(tot) + '</text><text x="90" y="106" text-anchor="middle" class="st-ax">dars</text></svg>';
    host.innerHTML = s + '<ul class="st-leg col">' + share.map(x => '<li><i style="background:var(' + x.c.v + ')"></i>' + x.c.t + ' <b>' + fmtN(x.n) + '</b> <span class="muted">' + Math.round(x.n / tot * 100) + '%</span></li>').join('') + '</ul>';
  }

  /* Gorizontal ustunlar (HTML, 4px yumaloq uch, qiymat yozuvi matn rangida) */
  function hbars(host, rows, o) {
    const mx = Math.max(1, ...rows.map(r => r.n));
    host.innerHTML = '<ul class="st-hb">' + rows.map(r => '<li data-tip="' + e('<b>' + e(r.t) + '</b><span>' + fmtN(r.n) + ' ' + (o.unit || '') + '</span>' + (r.sub ? '<span>' + e(r.sub) + '</span>' : '')) + '"><span class="st-hb-t">' + e(r.t) + (r.sub ? '<small>' + e(r.sub) + '</small>' : '') + '</span><span class="st-hb-b"><i style="width:' + (r.n ? Math.max(2, r.n / mx * 100) : 0) + '%;background:var(' + r.v + ');opacity:' + (r.op || 1) + '"></i></span><b>' + fmtN(r.n) + '</b></li>').join('') + '</ul>';
  }

  /* Reyting: shohsupa (1–3), hammasi ustunli ro'yxatda, oxirgi o'rin alohida */
  function rank(totals, TABS) {
    const host = $('#rank'), k = state.tab, tb = TABS.find(t => t[0] === k), color = tb[2] || '--c1';
    const unit = k === 'xp' ? 'XP' : k === 'gs' ? 'yulduz' : k === 'vk' ? 'ball' : k === 'pct' ? '%' : 'dars';
    const val = x => k === 'pct' ? x.pct : x[k];
    const list = totals.filter(x => val(x) != null).sort((a, b) => val(b) - val(a) || a.s.n.localeCompare(b.s.n));
    if (!list.length) { host.innerHTML = '<p class="muted st-empty">' + (k === 'pct' ? 'Hali baholangan topshiriq yo\'q.' : 'Ma\'lumot yo\'q.') + '</p>'; return; }
    const placeOf = []; list.forEach((x, i) => { placeOf[i] = i && val(x) === val(list[i - 1]) ? placeOf[i - 1] : i + 1; });
    const zero = list.filter(x => !val(x)).length, last = list[list.length - 1], lastPlace = placeOf[list.length - 1];
    const medal = ['🥇', '🥈', '🥉'], top = list.slice(0, 3);
    const podium = '<div class="st-pod">' + [1, 0, 2].filter(i => top[i]).map(i => '<div class="st-pod-c"><span class="st-pod-m" aria-hidden="true">' + medal[i] + '</span><a href="#admin-oquvchi-' + e(top[i].s.id) + '">' + e(top[i].s.n) + '</a><b>' + fmtN(val(top[i])) + ' ' + unit + '</b><span class="st-pod-bar" style="height:' + [88, 64, 48][i] + 'px;background:var(' + color + ')"><em>' + placeOf[i] + '</em></span></div>').join('') + '</div>';
    const lastBox = list.length > 3 ? '<div class="st-last"><span class="st-last-i" aria-hidden="true">⤵</span><div><b>Oxirgi o\'rin (' + lastPlace + '-o\'rin): ' + e(last.s.n) + '</b><span>' + fmtN(val(last)) + ' ' + unit + (zero > 1 ? ' · yana ' + (zero - 1) + ' ta o\'quvchida ham 0. Bu o\'quvchilarga e\'tibor bering.' : '. Unga e\'tibor bering.') + '</span></div><a class="btn sm" href="#admin-oquvchi-' + e(last.s.id) + '">Ko\'rish</a></div>' : '';
    const mx = Math.max(1, val(list[0]) || 0), show = state.all ? list : list.slice(0, 15);
    host.innerHTML = podium + lastBox + '<ol class="st-rl">' + show.map((x, i) => '<li class="' + (i === list.length - 1 && list.length > 3 ? 'last' : '') + '" data-tip="' + e('<b>' + e(x.s.n) + '</b><span>' + placeOf[i] + '-o\'rin · ' + fmtN(val(x)) + ' ' + unit + '</span>') + '"><span class="st-rl-n">' + (placeOf[i] <= 3 ? medal[placeOf[i] - 1] : placeOf[i]) + '</span><a href="#admin-oquvchi-' + e(x.s.id) + '">' + e(x.s.n) + '</a><span class="st-hb-b"><i style="width:' + (val(x) ? Math.max(2, val(x) / mx * 100) : 0) + '%;background:var(' + color + ')"></i></span><b>' + fmtN(val(x)) + '</b></li>').join('') + '</ol>' +
      (list.length > 15 ? '<div class="acts"><button class="btn sm" id="rall">' + (state.all ? 'Faqat birinchi 15 tasi' : 'Hammasini ko\'rsatish (' + list.length + ')') + '</button></div>' : '');
    const ra = $('#rall'); if (ra) ra.onclick = () => { state.all = !state.all; rank(totals, TABS); };
  }

  /* ================= ADMINLAR ================= */
  async function admins(app, D) {
    if (!KM.isOwner()) { app.innerHTML = head('Adminlar', 'Bu bo\'limni faqat bosh admin ko\'radi.'); return; }
    const here = KM.here();
    let A;
    try { [A] = await Promise.all([api().admins(), KM.pw.load()]); } catch (x) { if (!here()) return; app.innerHTML = head('Adminlar', '') + '<section class="band"><div class="wrap">' + (needSql(x) ? sqlHint : '<div class="panel"><p>' + e(x.message) + '</p></div>') + '</div></section>'; return; }
    if (!here()) return;
    const T = D.teachers || [];
    const siteUrl = location.origin + location.pathname.replace(/index\.html$/, '');
    const cred = r => '<div class="cred"><p class="cred-l"><span>Sayt</span><code>' + e(siteUrl) + '</code></p><p class="cred-l"><span>login</span><code>' + e(r.user.login) + '</code></p><p class="cred-l"><span>parol</span><code>' + e(r.password) + '</code></p><p class="muted">Parolni hozir yozib oling: u boshqa ko\'rsatilmaydi.</p></div>';
    app.innerHTML = head('Adminlar', 'Admin hamma narsani ko\'radi va boshqaradi: sinflar, o\'quvchilar, o\'qituvchilar, sozlamalar. Faqat ishonchli xodimlarni admin qiling. O\'qituvchi esa faqat o\'z guruhlarini ko\'radi.') +
      '<section class="band"><div class="wrap two-col"><div><div class="t-list">' + A.map(a => '<div class="panel t-card" data-id="' + e(a.id) + '"><div class="t-h"><div><h3>' + e(a.full_name) + (a.me ? ' <span class="pill-me">siz</span>' : '') + '</h3><p class="muted">login: <code>' + e(a.login) + '</code> · ' + (KM.pw.html(a) ? KM.pw.html(a) + ' · ' : '') + (a.last_seen ? 'oxirgi kirish ' + new Date(a.last_seen).toLocaleDateString('ru-RU') : 'hali kirmagan') + '</p></div></div>' +
        (a.me ? '' : '<div class="acts"><button class="btn sm" data-a="pw">Yangi parol</button><button class="btn sm" data-a="down">O\'qituvchiga tushirish</button><button class="btn sm" data-a="del">O\'chirish</button></div>') + '<p class="msg" role="status"></p><div class="cred-box"></div></div>').join('') + '</div>' +
      (T.length ? '<div class="panel t-promote"><h2>O\'qituvchini admin qilish</h2><p class="muted">Mavjud o\'qituvchiga to\'liq admin huquqini berish.</p><label class="lab" for="pt">O\'qituvchi</label><select class="inp" id="pt">' + T.map(t => '<option value="' + e(t.id) + '">' + e(t.full_name) + ' (' + e(t.login) + ')</option>').join('') + '</select><div class="acts"><button class="btn" id="pbtn">Admin qilish</button></div><p class="msg" id="pm" role="status"></p></div>' : '') + '</div>' +
      '<form class="panel" id="af"><h2>Yangi admin</h2><label class="lab" for="an">Ism familiya</label><input class="inp" id="an" required maxlength="80" placeholder="Masalan: Jasur Toshev"><label class="lab" for="al">Login <small class="muted">(ixtiyoriy)</small></label><input class="inp" id="al" maxlength="40" placeholder="jasur.toshev" autocomplete="off"><div class="acts"><button class="btn pri">Admin qo\'shish</button></div><p class="msg" id="am" role="status"></p><div id="acred"></div></form></div></section>';
    const msg = (el, t, ok) => { el.textContent = t; el.className = 'msg ' + (ok ? 'ok-t' : 'bad-t'); };
    $('#an').oninput = () => { $('#al').placeholder = KM.translit($('#an').value) || 'jasur.toshev'; };
    $('#af').onsubmit = async ev => {
      ev.preventDefault();
      try { const r = await api().createAdmin($('#an').value.trim(), ($('#al').value.trim() || KM.translit($('#an').value)).toLowerCase()); $('#acred').innerHTML = cred(r); msg($('#am'), r.user.full_name + ' admin qilib qo\'shildi.', true); $('#an').value = $('#al').value = ''; }
      catch (x) { msg($('#am'), needSql(x) ? 'Avval bazani yangilang: supabase/v6_admin_stats.sql' : x.message); }
    };
    $$('.t-card[data-id]').forEach(card => {
      const id = card.dataset.id, m = $('.msg', card), b = a => $('[data-a=' + a + ']', card);
      if (!b('pw')) return;
      b('pw').onclick = async () => { try { $('.cred-box', card).innerHTML = cred(await api().adminPassword(id)); } catch (x) { msg(m, x.message); } };
      KM.ui.confirmBtn(b('down'), 'Rostdan o\'qituvchi qilinsinmi? Yana bosing', async () => { try { await api().setRole(id, 'teacher'); toast('Endi u o\'qituvchi. Unga guruh biriktiring.', true); KM.route(); } catch (x) { msg(m, x.message); } });
      KM.ui.confirmBtn(b('del'), 'Rostdan o\'chirilsinmi? Yana bosing', async () => { try { await api().deleteAdmin(id); toast('Admin o\'chirildi', true); KM.route(); } catch (x) { msg(m, x.message); } });
    });
    const pb = $('#pbtn'); if (pb) KM.ui.confirmBtn(pb, 'Rostdan admin qilinsinmi? Yana bosing', async () => { try { await api().setRole($('#pt').value, 'admin'); toast('O\'qituvchi admin qilindi', true); KM.route(); } catch (x) { msg($('#pm'), x.message); } });
  }

  KM.stats = { page, admins };
})();
