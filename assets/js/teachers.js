/* Admin: Ustozlar natijasi. Faqat bosh admin ko'radi (km_admin_teachers): XP, ketma-ketlik, oxirgi kirish, nima qilgani.
   Ma'lumot: KM.api.admin.teachers(kun) → { teachers:[{id,full_name,xp,last_seen,streak,best,login_last,lives,by,inf,cyber,typing}], feed } */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const A = () => KM.activity;
  const HEAD = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><a class="back" href="#admin">← Panel</a><h1>Ustozlar natijasi</h1><p class="lead">Bu sahifani faqat admin ko\'radi. O\'quvchilar va boshqa ustozlarga ko\'rinmaydi.</p></div><div class="acts"><a class="btn ghost" href="#admin-oqituvchilar">Login va parollar</a></div></div></section>';
  const st = { days: 7, sort: 'xp' };
  /* Ketma-ketlik hali uzilmaganmi: o'tkazib yuborilgan kunlarni jonlar yopadimi */
  const alive = t => { if (!t.login_last) return false; const gap = Math.round((Date.parse(KM.daily.todayKey()) - Date.parse(String(t.login_last).slice(0, 10))) / 864e5); return gap <= 1 || gap - 1 <= (t.lives || 0); };
  const streak = t => alive(t) ? t.streak || 0 : 0;
  const parts = t => {
    const g = {}, add = (k, n) => { if (n) g[k] = (g[k] || 0) + n; };
    Object.keys(t.by || {}).forEach(p => { const x = KM.tracks.find(y => y.n === p); add(x && x.sec ? x.t : 'Dasturlash', t.by[p]); });
    add('Informatika', t.inf); add('Cyber bilim', t.cyber); add('Tez yozish', t.typing); return g;
  };
  const lessons = t => Object.values(parts(t)).reduce((a, n) => a + n, 0);

  async function page(app) {
    if (!KM.isOwner()) { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Faqat bosh admin uchun</h1><a class="btn pri" href="#bosh">Bosh sahifa</a></div></section>'; return; }
    app.innerHTML = HEAD + '<section class="band"><div class="wrap"><div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i><i></i></div></div></section>';
    const here = KM.here(), days = st.days; let R;
    try { R = await KM.api.admin.teachers(days); }
    catch (x) {
      if (!here()) return;
      const old = x.status === 404 || /km_admin_teachers|could not find|schema cache/i.test(x.message);
      app.innerHTML = HEAD + '<section class="band"><div class="wrap"><div class="panel st-warn"><h2>' + (old ? 'Bazani yangilash kerak' : 'Ma\'lumot yuklanmadi') + '</h2><p>' + (old ? 'Supabase → SQL Editor da <code>supabase/v21_ustozlar.sql</code> faylini Run qiling, keyin sahifani yangilang.' : e(x.message)) + '</p></div></div></section>';
      return;
    }
    if (here() && days === st.days) draw(app, R);
  }
  function draw(app, R) {
    const T = R.teachers, sorts = { xp: (a, b) => b.xp - a.xp, seen: (a, b) => (Date.parse(b.last_seen) || 0) - (Date.parse(a.last_seen) || 0), streak: (a, b) => streak(b) - streak(a) || b.xp - a.xp };
    const list = T.slice().sort((a, b) => sorts[st.sort](a, b) || a.full_name.localeCompare(b.full_name)), ev = {};
    R.feed.forEach(x => { if (x.t !== 'seen') (ev[x.u] = ev[x.u] || []).push(x); });
    const now = k => T.filter(t => k.includes(A().status(t.last_seen)[0])).length;
    const seg = (attr, cur, items, label) => '<div class="cseg st-filters" role="group" aria-label="' + label + '">' + items.map(([k, t]) => '<button class="btn sm' + (cur === k ? ' on' : '') + '" ' + attr + '="' + k + '" aria-pressed="' + (cur === k) + '">' + t + '</button>').join('') + '</div>';
    const what = x => { const d = A().describe(x); return '<span aria-hidden="true">' + d.ic + '</span> ' + e(d.c) + (d.x ? ': <b>' + e(d.x) + '</b>' : '') + ' — ' + e(d.v); };
    const row = t => {
      const [k, title] = A().status(t.last_seen), E = ev[t.id] || [], P = parts(t), s = streak(t);
      return '<details class="tch" data-t="' + e(t.id) + '"><summary><span class="fc">' + KM.stk.face(t) + '</span>' +
        '<span class="tch-n"><b>' + e(t.full_name) + '</b><small><i class="act-dot ' + k + '" title="' + title + '"></i>' + A().rel(t.last_seen) + '</small></span>' +
        '<span class="tch-v"><b>' + t.xp + '</b><small>XP</small></span><span class="tch-v"><b>🔥 ' + s + '</b><small>kun ketma-ket</small></span><span class="tch-v"><b>' + lessons(t) + '</b><small>dars</small></span>' +
        '<span class="tch-l">' + (E.length ? what(E[0]) : '<span class="muted">Bu davrda dars ishlamagan</span>') + '</span></summary>' +
        '<div class="tch-b"><p>' + KM.quiz.level(t.xp).lv + '-daraja · eng uzun ketma-ketlik ' + (t.best || 0) + ' kun · ' + (t.lives || 0) + ' ta jon' + (t.last_seen ? ' · oxirgi marta ' + A().full(t.last_seen) : '') + '</p>' +
        (Object.keys(P).length ? '<p class="tch-p">' + Object.keys(P).map(n => '<span>' + e(n) + ' <b>' + P[n] + '</b></span>').join('') + '</p>' : '') +
        (E.length ? '<ol class="tch-e">' + E.slice(0, 30).map(x => '<li><time>' + A().full(x.at) + '</time><span>' + what(x) + '</span></li>').join('') + '</ol>' : '') + '</div></details>';
    };
    app.innerHTML = HEAD + '<section class="band act"><div class="wrap">' + (T.length
      ? '<div class="st-kpis act-kpis"><div class="st-kpi"><b>' + T.length + '</b><span>ustoz</span></div><div class="st-kpi"><b><i class="act-dot today"></i>' + now(['on', 'today']) + '</b><span>bugun kirgan</span></div><div class="st-kpi"><b><i class="act-dot week"></i>' + now(['on', 'today', 'week']) + '</b><span>7 kun ichida</span></div><div class="st-kpi"><b><i class="act-dot never"></i>' + now(['never']) + '</b><span>hali kirmagan</span></div></div>' +
        '<div class="act-filters">' + seg('data-s', st.sort, [['xp', 'XP bo\'yicha'], ['seen', 'Oxirgi kirgan'], ['streak', 'Ketma-ketlik']], 'Saralash') + seg('data-d', st.days, [[1, '1 kun'], [7, '7 kun'], [30, '30 kun']], 'Davr') + '</div>' +
        '<div class="panel tch-list">' + list.map(row).join('') + '</div>'
      : '<div class="panel empty-s"><h2>Hali ustoz qo\'shilmagan</h2><p>Ustozga login va parol bering, natijasi shu yerda chiqadi.</p><a class="btn pri" href="#admin-oqituvchilar">Ustoz qo\'shish</a></div>') + '</div></section>';
    $$('[data-s]', app).forEach(b => b.onclick = () => { st.sort = b.dataset.s; draw(app, R); });
    $$('[data-d]', app).forEach(b => b.onclick = () => { st.days = +b.dataset.d; page(app); });
  }
  KM.teachers = { page };
})();
