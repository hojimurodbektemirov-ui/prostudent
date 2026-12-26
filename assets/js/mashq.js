/* Moslashuvchan mashq (#mashq): savollarni bilim modeli tanlaydi.
   Kirish: KM.api.practice(darslar) → { rows:[[dars, savol, 1/0, 1 = mashq, sekund]], items:[[dars, savol, n, to'g'ri]] }
   Jurnalga kind = adapt bo'lib yoziladi. Tanlash qoidasi: bilim-model.js, choose() */
(function () {
  const e = KM.esc, $ = s => document.querySelector(s), S = () => KM.store.s;
  const LEN = 10, MIN = 3, BONUS = 20, LOW = .6, HIGH = .8;
  const pct = x => Math.round(x * 100) + '%';
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const href = l => (l[0] === 'i' ? '#infdars-' : '#dars-') + l.slice(1);
  const lv = x => { const p = Math.round(x.p * 100) / 100; return x.n < MIN ? 'few' : p < LOW ? 'low' : p < HIGH ? 'mid' : 'high'; };
  const LV = { few: 'javob kam', low: 'takrorlash kerak', mid: 'o\'rtacha', high: 'bilasiz' };

  /* Jurnaldan oldingi testlar: progress.qx da birinchi yechish natijasi bor (10 = birinchi urinishda to'g'ri) */
  function old() {
    const out = [], qx = S().qx || {};
    Object.keys(qx).forEach(l => {
      if (!/^[ik][A-Za-z0-9_]+-\d+$/.test(l)) return;
      KM.bilim.bank(l).forEach((Q, id) => { const v = qx[l][KM.quiz.hash(Q.q)]; if (v != null) out.push([l, id, v === KM.quiz.XP1 ? 1 : 0, 0, 0]); });
    });
    return out;
  }
  function build(R) {
    const seen = new Set(R.rows.map(r => r[0] + '/' + r[1])), rows = old().filter(r => !seen.has(r[0] + '/' + r[1])).concat(R.rows);
    const lessons = new Map(), items = new Map(R.items.map(x => [x[0] + '/' + x[1], x]));
    rows.forEach(r => {
      if (lessons.has(r[0])) return;
      const b = KM.bilim.bank(r[0]); if (!b.size) return;
      lessons.set(r[0], [...b].map(([i, Q]) => { const x = items.get(r[0] + '/' + i), g = 1 / Q.o.length; return { i, g, d: x ? KM.bilimModel.difficulty(x[2], x[3], g) : 0 }; }));
    });
    const L = KM.bilimModel.learner(lessons);
    rows.forEach(r => L.update(r[0], r[1], r[2], r[4]));
    return L;
  }
  const topics = L => L.lessons().map(l => ({ l, n: L.count(l), p: L.mastery(l), t: KM.bilim.info(l).t, c: KM.bilim.info(l).c })).sort((a, b) => a.p - b.p);
  const row = (x, was) => '<li><div><a href="' + e(href(x.l)) + '">' + e(x.t) + '</a><small class="muted">' + e(x.c) + '</small></div><span class="ms-bar" aria-hidden="true"><i class="' + lv(x) + '" style="width:' + pct(x.p) + '"></i></span><span class="ms-p">' + (lv(x) === 'few' ? LV.few : (was != null && pct(was) !== pct(x.p) ? pct(was) + ' → ' : '') + '<b>' + pct(x.p) + '</b> ' + LV[lv(x)]) + '</span></li>';

  let seq = 0;
  async function page(app) {
    const my = ++seq, here = KM.here();
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap"><a class="back" href="#bosh">← Bosh sahifa</a><h1>Menga mos mashq</h1><p class="lead" id="mslead">Savollar sizning bilimingizga qarab tanlanadi: ko\'proq bilmagan mavzularingizdan, juda oson ham, juda qiyin ham emas.</p></div></section><section class="band"><div class="wrap narrow" id="ms"><div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i></div></div></section>';
    await KM.jurnal.flush();
    let R = { rows: [], items: [] }, net = true;
    try { R = await KM.api.practice(Object.keys(S().qx || {}).filter(l => /^[ik]/.test(l))); }
    catch (x) { net = false; }
    if (my !== seq || !here() || !$('#ms')) return;
    const L = build(R), host = $('#ms');
    if (!L.lessons().length) { host.innerHTML = '<div class="empty-s"><h3>Hali mashq uchun ma\'lumot yo\'q</h3><p>Avval bitta darsning testini yeching. Shundan keyin savollar sizga moslab tanlanadi.</p><a class="btn pri" href="#bosh">Darsni tanlash</a></div>'; return; }
    intro(host, L, R, net);
  }
  function intro(host, L, R, net) {
    const T = topics(L), show = T.slice(0, 6);
    host.innerHTML = (R.demo ? '<p class="note"><b>Namuna:</b> oldingi javoblar kompyuterda yaratilgan.</p>' : '') + (net ? '' : '<p class="note">Server javob bermadi. Mashq shu qurilmadagi natijalaringiz bo\'yicha tuzildi.</p>') +
      '<div class="acts ms-go"><button class="btn pri big" id="msgo">Boshlash: ' + Math.min(LEN, L.size()) + ' savol</button>' + (today() ? '' : '<span class="muted">Kunning birinchi mashqi uchun +' + BONUS + ' XP</span>') + '</div>' +
      '<h2 class="sec-t">Mavzular bo\'yicha bilimingiz</h2><ul class="ms-list">' + show.map(x => row(x)).join('') + '</ul>' + (T.length > show.length ? '<details class="st-tbl"><summary>Yana ' + (T.length - show.length) + ' ta mavzu</summary><ul class="ms-list">' + T.slice(show.length).map(x => row(x)).join('') + '</ul></details>' : '');
    $('#msgo').onclick = () => play(host, L, R);
  }
  const today = () => S().mashq && S().mashq.d === new Date().toDateString();

  function play(host, L, R) {
    const n = Math.min(LEN, L.size()), run = KM.jurnal.run(), used = [], res = [], was = new Map(topics(L).map(x => [x.l, x.p]));
    let cur = null;
    function next() {
      const c = KM.bilimModel.choose(L, used, Date.now() / 1000); if (!c) return finish();
      const Q = KM.bilim.bank(c.l).get(c.i); used.push(c);
      cur = { c, Q, o: mix(Q.o), pick: null, m: L.mastery(c.l), few: L.count(c.l) < MIN }; draw(); cur.clock = KM.jurnal.clock(host);
    }
    function pick(j) {
      if (!cur || cur.pick != null) return;
      const { c, Q } = cur, ok = cur.o[j] === Q.a; cur.pick = j; res.push(ok);
      KM.jurnal.add(Object.assign({ r: run, k: 'adapt', l: c.l, i: c.i, n: 1, c: ok, a: KM.quiz.hash(cur.o[j]), p: res.length }, cur.clock()));
      L.update(c.l, c.i, ok ? 1 : 0, Date.now() / 1000);
      const w = S().wrong = S().wrong || {}, id = KM.quiz.hash(Q.q);
      if (ok) delete w[id]; else w[id] = { q: Q.q, o: cur.o, a: cur.o.indexOf(Q.a), why: Q.why, k: c.l, t: KM.bilim.info(c.l).t, h: href(c.l), at: Date.now() };
      KM.store.save(); draw();
    }
    function draw() {
      const { c, Q, o, pick: j } = cur, done = j != null, ok = done && o[j] === Q.a, I = KM.bilim.info(c.l);
      host.innerHTML = '<div class="qz1"><div class="qz-prog" aria-hidden="true">' + Array.from({ length: n }, (_, i) => '<i class="' + (i < res.length ? (res[i] ? 'g' : 'b') : i === res.length ? 'c' : '') + '"></i>').join('') + '</div>' +
        '<div class="qz-h"><span>' + used.length + ' / ' + n + '</span><span class="muted">' + e(I.t) + '</span></div><h3 class="qz-q">' + e(Q.q) + '</h3><div class="opts">' +
        o.map((t, i) => '<button class="opt' + (done && t === Q.a ? ' right' : done && i === j ? ' wrong' : '') + '" data-j="' + i + '"' + (done ? ' disabled' : '') + '><span class="opt-k">' + 'ABCDEF'[i] + '</span>' + e(t) + '</button>').join('') + '</div>' +
        (done ? '<p class="why ' + (ok ? 'ok' : 'bad') + '" role="status">' + (ok ? 'To\'g\'ri!' : 'To\'g\'ri javob: <b>' + e(Q.a) + '</b>.') + (Q.why ? ' ' + e(Q.why) : '') + '</p><div class="acts qz-nav"><button class="btn pri" data-nx="1">' + (res.length < n ? 'Keyingi savol →' : 'Natijani ko\'rish') + '</button></div>' : '') +
        '<details class="ms-why"><summary>Nega aynan shu savol?</summary><p>' + (cur.few ? 'Bu mavzuda javoblaringiz hali kam, bilimingizni aniqlayapmiz.' : 'Bu mavzuda bilimingiz ' + pct(cur.m) + '.') + ' Savolga to\'g\'ri javob berish ehtimolingiz taxminan ' + pct(c.p) + ' edi.' + (c.again ? ' Bu savolni oldin ham ko\'rgansiz.' : '') + '</p></details></div>';
      const nx = host.querySelector('[data-nx]'); (nx || host).focus({ preventScroll: true });
    }
    function finish() {
      const ok = res.filter(Boolean).length, first = !today(); cur = null;
      S().mashq = { d: new Date().toDateString(), n: ((S().mashq || {}).n || 0) + 1 };
      if (first) KM.store.addXP(BONUS); else KM.store.save();
      const ls = new Set(used.map(x => x.l)), T = topics(L).filter(x => ls.has(x.l)), weak = T.find(x => lv(x) === 'low');
      host.innerHTML = '<div class="qres2"><div class="qr-score"><b>' + ok + ' / ' + res.length + '</b><span>to\'g\'ri</span></div><div class="qr-info"><p>' + (weak ? 'Keyingi qadam: <b>' + e(weak.t) + '</b> darsini qayta o\'qing.' : 'Zo\'r! Shu mavzularda davom eting.') + '</p>' + (first ? '<p class="xpb big">+' + BONUS + ' XP</p>' : '') +
        '<div class="acts"><button class="btn pri" id="msre">Yana ' + n + ' savol</button>' + (weak ? '<a class="btn" href="' + e(href(weak.l)) + '">Darsni ochish</a>' : '') + '</div></div></div><h2 class="sec-t">Bilimingiz qanday o\'zgardi</h2><ul class="ms-list">' + T.map(x => row(x, was.get(x.l))).join('') + '</ul>';
      $('#msre').onclick = () => play(host, L, R);
    }
    host.onclick = ev => { const b = ev.target.closest('.opt'); if (b) return pick(+b.dataset.j); if (cur && ev.target.closest('[data-nx]')) res.length < n ? next() : finish(); };
    host.onkeydown = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const j = '123456'.indexOf(ev.key); if (j >= 0 && cur && j < cur.o.length) pick(j); };
    if ($('#mslead')) $('#mslead').hidden = true; host.tabIndex = -1; next(); window.scrollTo(0, 0);
  }
  KM.mashq = { page };
})();
