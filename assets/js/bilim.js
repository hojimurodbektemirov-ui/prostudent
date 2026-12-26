/* O'qituvchi: Bilim tahlili (#admin-bilim, #admin-bilim-GURUH). Kim qaysi mavzuni bilmaydi, qaysi savol qiyin.
   Ma'lumot: KM.api.admin.knowledge(guruh) → { students:[{id,n}], rows:[[o'quvchi tartibi, dars, savol, 1/0, javob xeshi, ms, sekund]], cut }
   Faqat dars testlaridagi birinchi javoblar. Model: bilim-model.js */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const MIN = 3, LOW = .6, HIGH = .8, FAST = 2000, COLS = 12;
  const pct = x => Math.round(x * 100) + '%';
  const head = (back, title, lead, acts) => '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><a class="back" href="#' + back[0] + '">← ' + e(back[1]) + '</a><h1>' + title + '</h1><p class="lead">' + lead + '</p></div>' + (acts ? '<div class="acts">' + acts + '</div>' : '') + '</div></section>';
  const band = h => '<section class="band"><div class="wrap bl" id="blv">' + h + '</div></section>';
  const LEAD = 'Dars testlaridagi birinchi javoblar bo\'yicha: kimga qaysi mavzuda yordam kerak.';
  const needSql = x => /km_admin_knowledge|could not find|schema cache|does not exist|404/i.test(x.message || '');

  /* ---------- Dars va savollar ---------- */
  function info(l) {
    const id = l.slice(1), L = l[0] === 'i' ? KM.infLesson(id) : KM.lesson(id);
    if (!L) return { s: id, t: id, c: '' };
    return l[0] === 'i' ? { s: L.g.n + '.' + L.l.n, t: L.l.t, c: 'Informatika ' + L.g.n + '-sinf, ' + L.l.n + '-dars', q: L.l.quiz || [] }
      : { s: id, t: L.l.t, c: (typeof L.g.n === 'number' ? 'Dasturlash ' + L.g.n + '-daraja' : L.g.t) + ', ' + L.i + '-dars', q: (L.l.quiz || []).concat((KM.moreQuiz || {})[id] || []) };
  }
  const banks = new Map();
  function bank(l) {
    if (!banks.has(l)) banks.set(l, new Map((info(l).q || []).map(q => [KM.quiz.itemId(q[0], q[1]), { q: q[0], o: q[1], a: q[1][q[2]], why: q[3] || '' }])));
    return banks.get(l);
  }
  const optOf = (Q, h) => Q && Q.o.find(x => KM.quiz.hash(x) === h);

  /* ---------- Hisob ---------- */
  function analyse(R) {
    const rows = R.rows.map(r => { const Q = bank(r[1]).get(r[2]); return { u: r[0], l: r[1], i: r[2], c: r[3], a: r[4], ms: r[5], at: r[6], Q, g: 1 / (Q ? Q.o.length : 3) }; });
    const m = KM.bilimModel.run(rows), week = Date.now() / 1000 - 7 * 86400;
    const L = new Map(), I = new Map(), st = R.students.map((s, k) => ({ k, id: s.id, n: s.n, rows: 0, ok: 0, week: 0, timed: 0, fast: 0, les: new Map() }));
    rows.forEach(r => {
      const s = st[r.u], x = s.les.get(r.l) || { n: 0, ok: 0, rows: [] };
      x.n++; x.ok += r.c; x.rows.push(r); s.les.set(r.l, x);
      s.rows++; s.ok += r.c; if (r.at > week) s.week++; if (r.ms != null) { s.timed++; if (r.ms < FAST) s.fast++; }
      const y = L.get(r.l) || { l: r.l, at: 0, n: 0 }; y.at = Math.max(y.at, r.at); y.n++; L.set(r.l, y);
      const ik = r.l + '/' + r.i, z = I.get(ik) || { l: r.l, Q: r.Q, n: 0, ok: 0, w: {} }; z.n++; z.ok += r.c; if (!r.c && r.a) z.w[r.a] = (z.w[r.a] || 0) + 1; I.set(ik, z);
    });
    st.forEach(s => {
      s.les.forEach((x, l) => { x.p = m.mastery(s.k, l); const q = Math.round(x.p * 100) / 100; x.lv = x.n < MIN ? 'few' : q < LOW ? 'low' : q < HIGH ? 'mid' : 'high'; });
      const known = [...s.les.values()].filter(x => x.lv !== 'few');
      s.avg = known.length ? known.reduce((t, x) => t + x.p, 0) / known.length : null;
      s.weak = [...s.les].filter(([, x]) => x.lv === 'low').sort((a, b) => a[1].p - b[1].p);
      s.rush = s.timed >= 10 && s.fast / s.timed >= .3;
    });
    const lessons = [...L.values()].sort((a, b) => b.at - a.at);
    lessons.forEach(y => { const v = st.map(s => s.les.get(y.l)).filter(x => x && x.lv !== 'few'); y.avg = v.length ? v.reduce((t, x) => t + x.p, 0) / v.length : null; });
    const hard = [...I.values()].filter(z => z.Q && z.n >= 5 && z.ok / z.n <= LOW).sort((a, b) => a.ok / a.n - b.ok / b.n || b.n - a.n).slice(0, 10);
    const auc = rows.length >= 200 ? KM.bilimModel.auc(rows.map(r => r.c), m.pred) : null;
    return { rows, st, lessons, hard, auc };
  }

  /* ---------- Sahifa ---------- */
  let seq = 0;
  async function page(app, D, gid) {
    const my = ++seq, here = KM.here();
    const groups = D.classes.slice().sort((a, b) => (a.kind > b.kind ? 1 : -1) || a.grade - b.grade || a.name.localeCompare(b.name));
    if (!groups.length) { app.innerHTML = head(['admin', 'Admin panel'], 'Bilim tahlili', LEAD) + band('<div class="panel empty-s"><h3>Hali guruh yo\'q</h3><p class="muted">Avval sinf yoki to\'garak yarating.</p></div>'); return; }
    if (!gid) return pick(app, groups);
    const c = groups.find(g => g.id === gid); if (!c) return KM.notFound();
    app.innerHTML = head(['admin-sinf-' + gid, c.name], 'Bilim tahlili: ' + e(c.name), LEAD, '<button class="btn ghost" id="blcsv" disabled>Excel\'ga yuklab olish</button>') + band('<div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i><i></i></div>');
    let R;
    try { R = await KM.api.admin.knowledge(gid); }
    catch (x) { if (my === seq && here() && $('#blv')) $('#blv').innerHTML = needSql(x) ? '<div class="panel st-warn"><h2>Bazani yangilash kerak</h2><p>Supabase saytida <b>SQL Editor</b> ni oching, <code>supabase/v18_bilim.sql</code> fayli matnini joylashtirib <b>Run</b> bosing. Keyin sahifani yangilang.</p></div>' : '<div class="panel"><p>' + e(x.message) + '</p></div>'; return; }
    if (my !== seq || !here() || !$('#blv')) return;
    draw(c, groups, R);
  }
  function pick(app, groups) {
    app.innerHTML = head(['admin', 'Admin panel'], 'Bilim tahlili', LEAD) + band('<h2>Guruhni tanlang</h2><div class="cls-grid">' + groups.map(g => '<a class="cls ' + e(g.kind) + '" href="#admin-bilim-' + e(g.id) + '"><span class="cls-top"><span class="cls-n">' + e(g.name) + '</span><span class="grp-k">' + (g.kind === 'togarak' ? 'To\'garak' : 'Sinf') + '</span></span></a>').join('') + '</div>');
  }
  const LV = { low: 'yordam kerak', mid: 'o\'rtacha', high: 'biladi', few: 'ma\'lumot kam' };
  const name = s => s.id ? '<a href="#admin-oquvchi-' + e(s.id) + '">' + e(s.n) + '</a>' : e(s.n);

  const helpList = a => '<ul class="bl-help">' + a.map(s => '<li><b>' + name(s) + '</b><span class="bl-ws">' + s.weak.slice(0, 3).map(([l, x]) => '<button class="bl-w" data-u="' + s.k + '" data-l="' + e(l) + '">' + e(info(l).t) + ' <b>' + pct(x.p) + '</b></button>').join('') + (s.weak.length > 3 ? '<span class="muted">yana ' + (s.weak.length - 3) + ' ta mavzu</span>' : '') + '</span></li>').join('') + '</ul>';

  function draw(c, groups, R) {
    const A = analyse(R), v = $('#blv'), act = A.st.filter(s => s.rows), help = act.filter(s => s.weak.length).sort((a, b) => b.weak.length - a.weak.length || a.weak[0][1].p - b.weak[0][1].p);
    const sel = '<div class="st-filters"><label><span>Guruh</span><select class="inp sm" id="blg">' + groups.map(g => '<option value="' + e(g.id) + '"' + (g.id === c.id ? ' selected' : '') + '>' + e(g.name) + '</option>').join('') + '</select></label></div>';
    const demo = R.demo ? '<p class="note bl-demo"><b>Namuna:</b> bu sahifadagi javoblar kompyuterda yaratilgan, haqiqiy o\'quvchilarniki emas.</p>' : '';
    const go = () => { $('#blg').onchange = ev => { location.hash = 'admin-bilim-' + ev.target.value; }; };
    if (!A.rows.length) { v.innerHTML = demo + sel + '<div class="panel empty-s"><h3>Hali javob yo\'q</h3><p class="muted">O\'quvchilar dars testlarini yechgach, tahlil shu yerda chiqadi.</p></div>'; go(); return; }
    const avg = act.filter(s => s.avg != null);
    v.innerHTML = demo + sel +
      '<div class="st-kpis"><div class="st-kpi"><b>' + act.length + ' / ' + A.st.length + '</b><span>o\'quvchi test yechgan</span></div><div class="st-kpi"><b>' + A.rows.length + '</b><span>birinchi javob</span></div><div class="st-kpi"><b>' + (avg.length ? pct(avg.reduce((t, s) => t + s.avg, 0) / avg.length) : '—') + '</b><span>o\'rtacha bilim</span></div><div class="st-kpi"><b>' + help.length + '</b><span>o\'quvchiga yordam kerak</span></div></div>' +
      (R.cut ? '<p class="note">Javoblar juda ko\'p: oxirgi ' + A.rows.length + ' tasi hisoblandi.</p>' : '') +
      '<article class="panel"><h2>Kimga yordam kerak</h2>' + (help.length ? helpList(help.slice(0, 8)) + (help.length > 8 ? '<details class="st-tbl"><summary>Yana ' + (help.length - 8) + ' o\'quvchi</summary>' + helpList(help.slice(8)) + '</details>' : '') : '<p class="muted">Yetarli javob berilgan mavzularda bilimi ' + pct(LOW) + ' dan past o\'quvchi yo\'q.</p>') + '</article>' +
      '<article class="panel"><div class="bl-mh"><h2>Bilim xaritasi</h2><ul class="bl-leg">' + ['low', 'mid', 'high', 'few'].map(k => '<li><i class="bl-c ' + k + '"></i>' + LV[k] + '</li>').join('') + '</ul></div><p class="muted">Foiz: o\'quvchi shu darsning o\'rtacha savoliga birinchi urinishda to\'g\'ri javob berish ehtimoli. Katakni bossangiz, savollar ochiladi.</p><div id="blm"></div></article>' +
      '<article class="panel" id="bld" tabindex="-1" hidden></article>' +
      '<article class="panel"><h2>Eng qiyin savollar</h2>' + (A.hard.length ? '<ol class="bl-hard">' + A.hard.map(z => { const w = Object.entries(z.w).sort((a, b) => b[1] - a[1])[0], t = w && optOf(z.Q, w[0]); return '<li><div class="bl-hp"><b>' + pct(z.ok / z.n) + '</b><small>' + z.ok + ' / ' + z.n + ' to\'g\'ri</small></div><div><p class="bl-q">' + e(z.Q.q) + '</p><p>To\'g\'ri javob: <b class="ok-t">' + e(z.Q.a) + '</b></p>' + (t ? '<p>Eng ko\'p xato: <b class="bad-t">' + e(t) + '</b> (' + w[1] + ' o\'quvchi)</p>' : '') + '<small class="muted">' + e(info(z.l).c) + '</small></div></li>'; }).join('') + '</ol>' : '<p class="muted">Kamida 5 o\'quvchi javob bergan va ko\'pi xato qilgan savol yo\'q.</p>') + '</article>' +
      '<details class="panel bl-how"><summary>Bu foizlar qanday hisoblanadi?</summary><p>Model har bir o\'quvchining darajasini va har bir savolning qiyinligini javoblardan o\'rganadi (Elo usuli). Qiyin savolga to\'g\'ri javob bilimni ko\'proq oshiradi, oson savoldagi xato ko\'proq tushiradi. Tasodifan topish ehtimoli ham hisobga olingan.</p><ul><li>Faqat birinchi javob olinadi, chunki keyin to\'g\'ri javob ko\'rinadi.</li><li>Darsda ' + MIN + ' tadan kam savolga javob berilgan bo\'lsa, xulosa chiqarilmaydi.</li><li>⚡ belgisi: vaqti o\'lchangan javoblarining kamida 30% i ' + FAST / 1000 + ' soniyadan tez berilgan, ya\'ni o\'quvchi savolni o\'qimagan bo\'lishi mumkin.</li><li>Kod mashqlari hali hisobga olinmaydi.</li></ul><p>' + (A.auc != null ? 'Shu guruhda model aniqligi (AUC): <b>' + A.auc.toFixed(2) + '</b>. 0.50 tasodifiy taxmin, 1.00 xatosiz degani.' : 'Model aniqligi kamida 200 javobdan keyin ko\'rsatiladi.') + '</p><p class="muted">Bu taxmin, baho emas. Qaror qabul qilishdan oldin o\'quvchi bilan gaplashing.</p></details>';
    go();
    let all = false;
    const map = () => {
      const cols = (all ? A.lessons : A.lessons.slice(0, COLS)).slice().sort((a, b) => a.l[0].localeCompare(b.l[0]) || info(a.l).s.localeCompare(info(b.l).s, undefined, { numeric: true }));
      const ss = A.st.slice().sort((a, b) => (a.avg == null) - (b.avg == null) || a.avg - b.avg || a.n.localeCompare(b.n));
      $('#blm').innerHTML = '<div class="scroll bl-s" tabindex="0" role="region" aria-label="Bilim xaritasi"><table class="bl-t"><thead><tr><th scope="col">O\'quvchi</th>' + cols.map(y => '<th scope="col" title="' + e(info(y.l).c + ': ' + info(y.l).t) + '">' + e(info(y.l).s) + '</th>').join('') + '<th scope="col">O\'rtacha</th><th scope="col">7 kunda</th></tr></thead><tbody>' +
        ss.map(s => '<tr><th scope="row">' + name(s) + (s.rush ? ' <span title="Juda tez javob beradi" role="img" aria-label="Juda tez javob beradi">⚡</span>' : '') + '</th>' + cols.map(y => { const x = s.les.get(y.l); return '<td>' + (x ? '<button class="bl-c ' + x.lv + '" data-u="' + s.k + '" data-l="' + e(y.l) + '" aria-label="' + e(s.n + ', ' + info(y.l).t + ': ' + (x.lv === 'few' ? LV.few : pct(x.p) + ', ' + LV[x.lv])) + '">' + (x.lv === 'few' ? '…' : Math.round(x.p * 100)) + '</button>' : '<span class="bl-n" aria-label="yechmagan">·</span>') + '</td>'; }).join('') + '<td><b>' + (s.avg == null ? '—' : pct(s.avg)) + '</b></td><td>' + s.week + '</td></tr>').join('') +
        '</tbody><tfoot><tr><th scope="row">Guruh</th>' + cols.map(y => '<td>' + (y.avg == null ? '—' : pct(y.avg)) + '</td>').join('') + '<td></td><td></td></tr></tfoot></table></div>' +
        (A.lessons.length > COLS ? '<div class="acts"><button class="btn sm" id="bla">' + (all ? 'Oxirgi ' + COLS + ' ta dars' : 'Hamma ' + A.lessons.length + ' ta dars') + '</button></div>' : '');
      if ($('#bla')) $('#bla').onclick = () => { all = !all; map(); };
    };
    map();
    v.onclick = ev => { const b = ev.target.closest('[data-u]'); if (b) detail(A, +b.dataset.u, b.dataset.l); };
    const x = $('#blcsv'); x.disabled = false; x.onclick = () => csv(c, A);
  }
  function detail(A, u, l) {
    const s = A.st[u], x = s.les.get(l), n = info(l), d = $('#bld');
    d.hidden = false;
    d.innerHTML = '<h2>' + e(s.n) + ': ' + e(n.t) + '</h2><p class="muted">' + e(n.c) + ' · ' + x.n + ' savoldan ' + x.ok + ' tasi birinchi urinishda to\'g\'ri' + (x.lv === 'few' ? ' · xulosa uchun javob kam' : ' · bilim ' + pct(x.p) + ' (' + LV[x.lv] + ')') + '</p><ul class="bl-ans">' +
      x.rows.slice().sort((a, b) => a.c - b.c).map(r => { const w = optOf(r.Q, r.a); return '<li class="' + (r.c ? 'ok' : 'no') + '"><span aria-hidden="true">' + (r.c ? '✓' : '✗') + '</span><div><p>' + (r.Q ? e(r.Q.q) : 'Savol keyinchalik o\'zgartirilgan') + '</p>' + (!r.c && r.Q ? '<small>' + (w ? 'Tanladi: <b>' + e(w) + '</b> · ' : '') + 'To\'g\'risi: <b>' + e(r.Q.a) + '</b></small>' : '') + '</div></li>'; }).join('') + '</ul>';
    d.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); d.focus({ preventScroll: true });
  }
  function csv(c, A) {
    const out = [['O\'quvchi', 'Dars', 'Mavzu', 'Savollar', 'Birinchi urinishda to\'g\'ri', 'Bilim (%)', 'Holat']];
    A.st.forEach(s => s.les.forEach((x, l) => out.push([s.n, info(l).c, info(l).t, x.n, x.ok, x.lv === 'few' ? '' : Math.round(x.p * 100), LV[x.lv]])));
    KM.ui.download('bilim-' + c.name + '.csv', '\ufeff' + out.map(r => r.map(KM.csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
  }

  /* Demo rejim: sun'iy javoblar (har safar bir xil). Haqiqiy o'quvchi ma'lumoti emas */
  function demoData(cls, students) {
    let z = 7; for (const ch of cls.id) z = (z * 31 + ch.charCodeAt(0)) >>> 0;
    const r = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const nrm = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    const G = KM.infGrades.find(g => g.n === cls.grade) || KM.infGrades.find(g => g.n === 6), ls = G.lessons.filter(l => (l.quiz || []).length >= 5).slice(0, 10);
    const st = students.map(s => ({ id: s.id, n: s.full_name })); for (let i = st.length; i < 18; i++) st.push({ id: null, n: 'Namuna o\'quvchi ' + (i + 1) });
    const dif = ls.map(l => l.quiz.map(() => nrm() * .9 - .3)), rows = [], now = Math.floor(Date.now() / 1000);
    st.forEach((s, u) => {
      const ab = nrm() * .9, fast = r() < .12;
      ls.forEach((l, j) => {
        if (r() < .12) return;
        const t = ab + nrm() * .8; let at = now - (ls.length - j) * 2 * 86400 + Math.floor(r() * 36000);
        l.quiz.forEach((q, k) => {
          if (r() < .1) return;
          const g = 1 / q[1].length, ok = r() < g + (1 - g) / (1 + Math.exp(dif[j][k] - t)), wrong = q[1].filter((_, i) => i !== q[2]);
          const ms = fast && r() < .6 ? 700 + Math.floor(r() * 1000) : 4000 + Math.floor(r() * 16000); at += Math.ceil(ms / 1000) + 3;
          rows.push([u, 'i' + G.n + '-' + l.n, KM.quiz.itemId(q[0], q[1]), ok ? 1 : 0, KM.quiz.hash(ok ? q[1][q[2]] : wrong[r() < .65 ? 0 : Math.floor(r() * wrong.length)]), ms, at]);
        });
      });
    });
    return { students: st, rows: rows.sort((a, b) => a[6] - b[6]), cut: false, demo: true };
  }

  /* Demo: bitta o'quvchining javoblari va savollar qiyinligi (moslashuvchan mashq uchun) */
  function demoOwn(cls, students, uid) {
    const D = demoData(cls, students), u = D.students.findIndex(s => s.id === uid), it = new Map();
    D.rows.forEach(r => { const k = r[1] + '/' + r[2], x = it.get(k) || [r[1], r[2], 0, 0]; x[2]++; x[3] += r[3]; it.set(k, x); });
    return { rows: D.rows.filter(r => r[0] === u).map(r => [r[1], r[2], r[3], 0, r[6]]), items: [...it.values()].filter(x => x[2] >= 5), demo: true };
  }

  KM.bilim = { page, demoData, demoOwn, analyse, info, bank };
})();
