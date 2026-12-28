/* Admin: So'nggi faollik. Kim qachon kirdi, nima ochdi va nimani tugatdi (sinflar kesimida, lenta, soatlar bo'yicha).
   Ma'lumot: KM.api.admin.activity(kun) → { students:[{id,n,cid,ls,st,done}], feed:[{u,t,l,s,at}] }
   feed.t: done (dars tugatildi), infdone (Informatika), open (ochildi: "tur:id"), sub (topshiriq), vik (viktorina), seen (kirdi) */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const api = () => KM.api.admin;
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } };
  const cache = {};
  async function load(days, force) {
    const c = cache[days];
    if (!force && c && Date.now() - c.t < 60000) return c.r;
    const r = await api().activity(days); cache[days] = { t: Date.now(), r }; return r;
  }
  KM.activityInvalidate = () => { Object.keys(cache).forEach(k => delete cache[k]); };

  /* ---------- matnlar ---------- */
  const OFFICE = { excel: ['🟩', 'Excel'], word: ['🟦', 'Word'], ppt: ['🟧', 'PowerPoint'], access: ['🟥', 'Access'] };
  function lessonInfo(id) {
    const L = KM.lesson(id), p = String(id).split('-')[0];
    let ic = '💻', c = 'Dasturlash';
    if (OFFICE[p]) { ic = OFFICE[p][0]; c = OFFICE[p][1]; }
    else if (p === 'ai') { ic = '🤖'; c = 'Sun\'iy intellekt'; }
    else if (/^\d+$/.test(p)) c = 'Dasturlash ' + p + '-daraja';
    else if (L && L.g.kurs) c = L.g.t + (p === 'loyiha' ? '' : ' kursi');
    return { ic, c, x: L ? L.i + '. ' + L.l.t : id };
  }
  function infInfo(id) { const L = KM.infLesson && KM.infLesson(id); return { ic: '📘', c: 'Informatika' + (L ? ' ' + L.g.n + '-sinf' : ''), x: L ? L.l.n + '. ' + L.l.t : id }; }
  const STEP = { nazariya: 'nazariyasini o\'qidi', test: 'testini yechdi', amaliyot: 'amaliyotida ishladi' };
  function describe(ev) {
    if (ev.t === 'done') { const i = lessonInfo(ev.l); return { ic: i.ic, c: i.c, v: 'darsni tugatdi', x: i.x, k: OFFICE[String(ev.l).split('-')[0]] ? 'off' : 'les', good: true }; }
    if (ev.t === 'infdone') { const i = infInfo(ev.l); return { ic: i.ic, c: i.c, v: 'darsni tugatdi', x: i.x, k: 'les', good: true }; }
    if (ev.t === 'sub') return { ic: '📝', c: 'Topshiriq', v: 'topshiriqni yubordi', x: ev.l, k: 'work', good: true };
    if (ev.t === 'vik') return { ic: '🎯', c: 'Viktorina', v: 'viktorinada qatnashdi', x: ev.l + (ev.s ? ' · ' + ev.s + ' ball' : ''), k: 'work' };
    if (ev.t === 'seen') return { ic: '👋', c: 'Sayt', v: 'saytga kirdi', x: '', k: 'seen' };
    const [kind, ...rest] = String(ev.l || '').split(':'), id = rest.join(':');
    if (kind === 'dars') { const i = lessonInfo(id); return { ic: i.ic, c: i.c, v: STEP[ev.s] || 'darsni ochdi', x: i.x, k: OFFICE[id.split('-')[0]] ? 'off' : 'les' }; }
    if (kind === 'inf') { const i = infInfo(id); return { ic: i.ic, c: i.c, v: 'darsini o\'qidi', x: i.x, k: 'les' }; }
    if (kind === 'oyin') { const g = KM.games && KM.games.list.find(x => x.id === id); return { ic: '🎮', c: 'O\'yinlar', v: 'o\'yinini o\'ynadi', x: (g ? g.t : id) + (ev.s ? ' · ' + ev.s + '-bosqich' : ''), k: 'game' }; }
    if (kind === 'olimp') { const g = KM.olymp && KM.olymp.grades.find(x => String(x.n) === id); return { ic: '🏅', c: 'Olimpiada', v: 'olimpiadaga tayyorlandi', x: id + '-sinf' + (g ? ': ' + g.t : ''), k: 'game' }; }
    if (kind === 'cyber') { const l = KM.cyber && KM.cyber.lesson(id); return { ic: '🛡️', c: 'Cyber bilim', v: 'darsini o\'qidi', x: l ? l.t : id, k: 'les' }; }
    if (kind === 'tezyozish') return { ic: '⌨️', c: 'Tez yozish', v: 'mashq qildi', x: ev.s || '', k: 'les' };
    if (kind === 'python') return { ic: '🐍', c: 'Python', v: 'Python maydonida ishladi', x: '', k: 'les' };
    if (kind === 'maydon') return { ic: '🧩', c: 'Kod maydoni', v: 'o\'z loyihasi ustida ishladi', x: '', k: 'les' };
    return { ic: '•', c: kind, v: 'faol bo\'ldi', x: id, k: 'les' };
  }
  const pad = n => String(n).padStart(2, '0');
  const hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function rel(t) {
    if (!t) return 'hech kirmagan';
    const d = new Date(t), m = (Date.now() - d.getTime()) / 6e4;
    if (m < 2) return 'hozirgina'; if (m < 60) return Math.round(m) + ' daqiqa oldin'; if (m < 300) return Math.round(m / 60) + ' soat oldin';
    const today = dayKey(new Date()), y = dayKey(new Date(Date.now() - 864e5));
    if (dayKey(d) === today) return 'bugun ' + hm(d); if (dayKey(d) === y) return 'kecha ' + hm(d);
    if (m < 7 * 1440) return Math.round(m / 1440) + ' kun oldin';
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear();
  }
  const full = t => { const d = new Date(t); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + hm(d); };
  function status(t) {
    if (!t) return ['never', 'Hech kirmagan'];
    const m = (Date.now() - new Date(t).getTime()) / 6e4;
    if (m <= 5) return ['on', 'Hozir onlayn']; if (dayKey(new Date(t)) === dayKey(new Date())) return ['today', 'Bugun kirgan'];
    if (m < 7 * 1440) return ['week', 'Shu hafta']; return ['old', '7 kundan ko\'p kirmagan'];
  }

  /* Har o'quvchining oxirgi faolligi: lentadagi eng so'nggi mazmunli voqea, bo'lmasa kirish vaqti */
  function lastOf(R) {
    const m = {}, seen = {};
    R.feed.forEach(ev => { if (ev.t === 'seen') { if (!seen[ev.u]) seen[ev.u] = ev; } else if (!m[ev.u]) m[ev.u] = ev; });
    Object.keys(seen).forEach(u => { if (!m[u] || Date.parse(seen[u].at) > Date.parse(m[u].at) + 36e5) m[u] = seen[u]; });
    return m;
  }
  const latest = (s, L) => { const a = L[s.id] ? Date.parse(L[s.id].at) : 0, b = s.ls ? Date.parse(s.ls) : 0; return Math.max(a, b) || 0; };

  /* ---------- Bosh panel: «So'nggi faollik» ro'yxatiga nima qilgani ---------- */
  async function fillDash() {
    const slots = $$('[data-act]'); if (!slots.length) return;
    try {
      const R = await load(7), L = lastOf(R);
      slots.forEach(el => { const ev = L[el.dataset.act]; if (!ev) return; const d = describe(ev); el.innerHTML = '<span aria-hidden="true">' + d.ic + '</span> ' + e(d.c) + (d.x ? ': ' + e(d.x) : '') + ' <em>' + e(d.v) + '</em>'; el.title = full(ev.at); });
    } catch (x) { /* server yangilanmagan: oddiy ro'yxat qoladi */ }
  }

  /* ---------- Sahifa ---------- */
  const st = { g: ls('km-act-g') || '', days: +(ls('km-act-d') || 7), q: '', f: 'all', more: 50 };
  async function page(app, D) {
    const head = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><a class="back" href="#admin">← Panel</a><h1>So\'nggi faollik</h1><p class="lead">Kim qachon kirdi, qaysi darsni ochdi, Office yoki o\'yinda ishladimi, nimani tugatdi. Sinflar kesimida va soatlar bo\'yicha.</p></div>' +
      '<button class="btn ghost" id="actr" title="Yangilash">↻ Yangilash</button></div></section>';
    app.innerHTML = head + '<section class="band"><div class="wrap"><div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i><i></i></div></div></section>';
    const here = KM.here();
    let R;
    try { R = await load(st.days); }
    catch (x) { if (!here()) return; app.innerHTML = head + '<section class="band"><div class="wrap"><div class="panel st-warn"><h2>' + (/km_admin_activity|could not find|schema cache|404/i.test(x.message) ? 'Bazani yangilash kerak' : 'Ma\'lumot yuklanmadi') + '</h2><p>' + (/km_admin_activity|could not find|schema cache|404/i.test(x.message) ? 'Supabase → SQL Editor da <code>supabase/v9_faollik.sql</code> faylini Run qiling, keyin sahifani yangilang.' : e(x.message)) + '</p></div></div></section>'; return; }
    if (here()) draw(app, D, R);
  }
  function draw(app, D, R) {
    const byId = {}; (D.students || []).forEach(s => { byId[s.id] = s; });
    const grp = D.classes.find(c => c.id === st.g);
    const inG = s => !st.g || (grp && (grp.kind === 'togarak' ? (grp.member_ids || []).includes(s.id) : s.cid === st.g));
    const q = st.q.trim().toLowerCase();
    const S = R.students.filter(s => inG(s) && (!q || s.n.toLowerCase().includes(q)));
    const ids = new Set(S.map(s => s.id)), L = lastOf(R);
    const F = R.feed.filter(ev => ids.has(ev.u)).map(ev => Object.assign({ d: describe(ev) }, ev)).filter(ev => st.f === 'all' || ev.d.k === st.f || (st.f === 'les' && ev.d.k === 'off'));
    const cnt = k => S.filter(s => status(s.ls)[0] === k).length;
    const sorted = S.slice().sort((a, b) => latest(b, L) - latest(a, L));
    const first = sorted.find(s => latest(s, L)), last = sorted.length > 1 ? sorted[sorted.length - 1] : null;
    const face = s => KM.stk.face(Object.assign({ full_name: s.n }, byId[s.id] || {}));
    const cls = s => (byId[s.id] && byId[s.id].class_name) || (D.classes.find(c => c.id === s.cid) || {}).name || 'Sinfsiz';
    const lastLine = s => { const ev = L[s.id]; if (!ev) return s.ls ? '👋 saytga kirdi' : 'hali hech narsa qilmagan'; const d = describe(ev); return d.ic + ' ' + (d.x ? d.c + ': ' + d.x : d.c) + ' · ' + d.v; };
    const spot = (s, k) => !s ? '' : '<a class="act-spot ' + (k === 'top' ? 's-top' : k) + '" href="#admin-oquvchi-' + e(s.id) + '"><span class="act-spot-k">' + (k === 'top' ? '🥇 Eng so\'nggi faol' : '⏳ Eng uzoq kirmagan') + '</span><span class="act-spot-b"><span class="fc">' + face(s) + '</span><span><b>' + e(s.n) + '</b><small>' + e(cls(s)) + ' · ' + rel(latest(s, L) ? new Date(latest(s, L)).toISOString() : null) + '</small><span class="act-spot-x">' + e(lastLine(s)) + '</span></span></span></a>';
    // soatlar bo'yicha (kirishlardan tashqari mazmunli voqealar)
    const hours = Array(24).fill(0); F.filter(ev => ev.t !== 'seen').forEach(ev => { hours[new Date(ev.at).getHours()]++; });
    const hmx = Math.max(1, ...hours);
    // lenta kunlar bo'yicha
    const today = dayKey(new Date()), yest = dayKey(new Date(Date.now() - 864e5));
    /* Ketma-ket bir xil ishlarni bitta qatorga yig'amiz: «Informatika: 12 ta dars tugatdi» */
    const G = [];
    F.forEach(ev => {
      const g = G[G.length - 1];
      if (g && g.u === ev.u && g.t === ev.t && g.d.c === ev.d.c && g.d.v === ev.d.v && ev.t !== 'seen' && Date.parse(g.items[g.items.length - 1].at) - Date.parse(ev.at) < 45 * 6e4 && dayKey(new Date(g.at)) === dayKey(new Date(ev.at))) g.items.push(ev);
      else G.push(Object.assign({ items: [ev] }, ev));
    });
    let lastDay = '', feedHtml = '';
    G.slice(0, st.more).forEach(ev => {
      const dk = dayKey(new Date(ev.at));
      if (dk !== lastDay) { lastDay = dk; feedHtml += '<li class="act-day">' + (dk === today ? 'Bugun' : dk === yest ? 'Kecha' : dk.split('-').reverse().join('.')) + '</li>'; }
      const s = byId[ev.u] || {}, n = (R.students.find(x => x.id === ev.u) || {}).n || s.full_name || '—';
      feedHtml += '<li class="act-ev k-' + ev.d.k + (ev.d.good ? ' good' : '') + '"><span class="act-ic" aria-hidden="true">' + ev.d.ic + '</span><div><p><a href="#admin-oquvchi-' + e(ev.u) + '"><b>' + e(n) + '</b></a> <span class="act-cls">' + e(s.class_name || 'Sinfsiz') + '</span></p><p class="act-what">' + (ev.t === 'seen' ? 'saytga kirdi' : ev.items.length > 1 ? e(ev.d.c) + ': <b>' + ev.items.length + ' ta ' + (ev.t === 'open' ? 'mashg\'ulot' : 'dars') + '</b> — ' + e(ev.d.v.replace('darsni ', '').replace('darsini ', '')) : e(ev.d.c) + (ev.d.x ? ': <b>' + e(ev.d.x) + '</b>' : '') + ' — ' + e(ev.d.v)) + '</p>' + (ev.items.length > 1 ? '<details class="act-more"><summary>Ro\'yxat</summary><ul>' + ev.items.map(x => '<li>' + e(x.d.x || x.d.c) + ' <time title="' + full(x.at) + '">' + hm(new Date(x.at)) + '</time></li>').join('') + '</ul></details>' : '') + '</div><time datetime="' + e(ev.at) + '" title="' + full(ev.at) + '">' + rel(ev.at) + '</time></li>';
    });
    // sinflar
    const groups = (st.g ? [grp] : D.classes.filter(c => c.kind === 'sinf').concat(S.some(s => !s.cid) ? [{ id: '', name: 'Sinfsiz', kind: 'sinf' }] : [])).filter(Boolean);
    const groupHtml = groups.map(c => {
      const mem = sorted.filter(s => c.kind === 'togarak' ? (c.member_ids || []).includes(s.id) : (s.cid || '') === c.id); if (!mem.length) return '';
      const td = mem.filter(s => ['on', 'today'].includes(status(s.ls)[0])).length, wk = mem.filter(s => status(s.ls)[0] !== 'old' && status(s.ls)[0] !== 'never').length;
      return '<details class="act-grp"' + (st.g || groups.length < 3 ? ' open' : '') + '><summary><b>' + e(c.name) + '</b><span class="act-grp-n">bugun <b>' + td + '</b>/' + mem.length + ' · haftada ' + wk + '</span><span class="act-grp-bar"><i style="width:' + Math.round(td / mem.length * 100) + '%"></i></span></summary><ol class="act-rows">' +
        mem.map(s => { const [k, t] = status(s.ls); return '<li><span class="act-dot ' + k + '" title="' + t + '"></span><a href="#admin-oquvchi-' + e(s.id) + '">' + e(s.n) + '</a><span class="act-when">' + rel(latest(s, L) ? new Date(latest(s, L)).toISOString() : s.ls) + '</span><span class="act-last">' + e(lastLine(s)) + '</span></li>'; }).join('') + '</ol></details>';
    }).join('');
    const FT = [['all', 'Hammasi'], ['les', 'Darslar'], ['off', 'Office'], ['game', 'O\'yinlar'], ['work', 'Topshiriq va viktorina'], ['seen', 'Kirishlar']];
    const wrap = app.querySelector('.band') || app;
    const head = app.querySelector('.ahead');
    app.innerHTML = head.outerHTML + '<section class="band act"><div class="wrap">' +
      '<div class="act-filters"><label><span>Guruh</span><select class="inp sm" id="actg"><option value="">Barcha o\'quvchilar</option>' + D.classes.map(c => '<option value="' + e(c.id) + '"' + (c.id === st.g ? ' selected' : '') + '>' + e(c.name) + (c.kind === 'togarak' ? ' (to\'garak)' : '') + '</option>').join('') + '</select></label>' +
      '<div class="cseg st-filters" role="group" aria-label="Davr">' + [[1, 'Bugun'], [7, '7 kun'], [30, '30 kun']].map(([d, t]) => '<button class="btn sm' + (st.days === d ? ' on' : '') + '" data-d="' + d + '" aria-pressed="' + (st.days === d) + '">' + t + '</button>').join('') + '</div>' +
      '<label class="act-q"><span>Qidirish</span><input class="inp sm" id="actq" placeholder="Ism…" value="' + e(st.q) + '"></label></div>' +
      '<div class="st-kpis act-kpis"><div class="st-kpi"><b><i class="act-dot on"></i>' + cnt('on') + '</b><span>hozir onlayn</span></div><div class="st-kpi"><b><i class="act-dot today"></i>' + (cnt('on') + cnt('today')) + '</b><span>bugun kirgan</span></div><div class="st-kpi"><b><i class="act-dot week"></i>' + (cnt('on') + cnt('today') + cnt('week')) + '</b><span>7 kun ichida</span></div><div class="st-kpi"><b><i class="act-dot old"></i>' + (cnt('old') + cnt('never')) + '</b><span>7 kundan ko\'p / hech kirmagan</span></div></div>' +
      '<div class="act-spots">' + spot(first, 'top') + spot(last, 'low') + '</div>' +
      '<div class="act-grid"><article class="panel act-feed"><div class="st-h"><h2>Faollik lentasi</h2><span class="muted">' + (st.days === 1 ? 'bugun' : 'oxirgi ' + st.days + ' kun') + ' · ' + F.length + ' ta voqea</span></div><div class="act-ft" role="group" aria-label="Turi">' + FT.map(([k, t]) => '<button class="st-tab' + (st.f === k ? ' on' : '') + '" data-f="' + k + '" aria-pressed="' + (st.f === k) + '">' + t + '</button>').join('') + '</div>' +
        (F.length ? '<ol class="act-list">' + feedHtml + '</ol>' + (G.length > st.more ? '<div class="acts"><button class="btn sm" id="actm">Yana ko\'rsatish (' + (G.length - st.more) + ')</button></div>' : '') : '<p class="muted act-empty">Bu davrda faollik yo\'q.</p>') + '</article>' +
      '<aside class="act-side"><article class="panel"><div class="st-h"><h2>Soatlar bo\'yicha</h2><span class="muted">qachon ko\'proq o\'qishadi</span></div><div class="act-hours" role="img" aria-label="Soatlar bo\'yicha faollik">' + hours.map((n, h) => '<span class="act-h' + (n === hmx && n ? ' mx' : '') + '" title="' + pad(h) + ':00 — ' + n + ' ta voqea"><i style="height:' + Math.round(n / hmx * 100) + '%"></i></span>').join('') + '</div><div class="act-hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div></article>' +
        '<article class="panel"><div class="st-h"><h2>Sinflar</h2><span class="muted">kim qachon kirgan</span></div>' + (groupHtml || '<p class="muted">O\'quvchi yo\'q.</p>') + '<p class="act-legend"><span><i class="act-dot on"></i>onlayn</span><span><i class="act-dot today"></i>bugun</span><span><i class="act-dot week"></i>shu hafta</span><span><i class="act-dot old"></i>7+ kun</span><span><i class="act-dot never"></i>kirmagan</span></p></article></aside></div>' +
      '</div></section>';
    $('#actg').onchange = ev => { st.g = ev.target.value; ls('km-act-g', st.g); draw(app, D, R); };
    $$('[data-d]', app).forEach(b => b.onclick = async () => { st.days = +b.dataset.d; ls('km-act-d', String(st.days)); st.more = 50; const here = KM.here(), dn = st.days; try { const r = await load(dn); if (here() && dn === st.days) draw(app, D, r); } catch (x) {} });
    $$('[data-f]', app).forEach(b => b.onclick = () => { st.f = b.dataset.f; st.more = 50; draw(app, D, R); });
    let tm; $('#actq').oninput = ev => { clearTimeout(tm); tm = setTimeout(() => { st.q = ev.target.value; draw(app, D, R); const i = $('#actq'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250); };
    const mb = $('#actm'); if (mb) mb.onclick = () => { st.more += 100; draw(app, D, R); };
    $('#actr').onclick = async () => { const b = $('#actr'), here = KM.here(); b.disabled = true; try { const r = await load(st.days, true); if (here()) draw(app, D, r); } catch (x) { b.disabled = false; } };
  }

  KM.activity = { page, fillDash, describe, rel, status, full, dayKey };
})();
