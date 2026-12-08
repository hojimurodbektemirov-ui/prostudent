/* Olimpiadaga tayyorlov: 5–11-sinflar. Har sinf alohida ilova (olimpiada/<sinf>/index.html) sayt ichida ochiladi.
   Ilova progressi o'quvchi hisobida saqlanadi (KM.store.s.olymp[sinf]) va yig'ilgan XP platforma XP siga qo'shiladi. */
(function () {
  const e = KM.esc;
  const S = () => KM.store.s;
  const GR = [
    { n: 5, ready: true, t: 'Kod Qahramoni', d: '7 orol: kompyuter, axborot, ikkilik sanoq, algoritm, mantiq, Scratch va Python. Trening, chempion testi va yutuqlar.', c: '#1f6feb', ic: '🏝️' },
    { n: 6, t: 'Algoritm ustasi', d: 'Blok-sxemalar, sanoq tizimlari, mantiqiy masalalar, Scratch va Python asoslari.', c: '#ff8a1f', ic: '🧭' },
    { n: 7, t: 'Mantiq va kod', d: 'Mantiq algebra, kombinatorika, Python: shartlar va sikllar, olimpiada masalalari.', c: '#2ec4b6', ic: '🧩' },
    { n: 8, t: 'Python olimpiadasi', d: 'Ro\'yxatlar, satrlar, funksiyalar, saralash va qidiruv algoritmlari.', c: '#9b5de5', ic: '🐍' },
    { n: 9, t: 'Algoritmlar', d: 'Murakkablik, rekursiya, ikkilik qidiruv, tub sonlar, EKUB va EKUK.', c: '#e5484d', ic: '⚙️' },
    { n: 10, t: 'Ma\'lumotlar tuzilmasi', d: 'Stek, navbat, graflar, BFS/DFS, dinamik dasturlash asoslari.', c: '#16a34a', ic: '🌐' },
    { n: 11, t: 'Respublika bosqichi', d: 'Olimpiada formatidagi to\'liq masalalar, vaqtga ishlash va murakkab algoritmlar.', c: '#f5b700', ic: '🏆' }
  ];
  const data = n => (S().olymp || {})[n] || null;
  const starsOf = d => d && d.stars ? Object.values(d.stars).reduce((a, b) => a + (+b || 0), 0) : 0;
  const myGrade = () => { const u = KM.session && KM.session.user; const g = u && (u.grade || parseInt(u.class_name, 10)); return g >= 5 && g <= 11 ? +g : 0; };

  function card(g, small) {
    const d = data(g.n), st = starsOf(d), mine = myGrade() === g.n;
    const meta = g.ready ? (d ? '★ ' + st + ' / 21 · ' + (d.xp || 0) + ' XP' : 'Boshlash uchun bosing') : 'Tez orada';
    return '<a class="ol-card' + (g.ready ? '' : ' soon') + (mine ? ' mine' : '') + (small ? ' sm' : '') + '" href="#olimpiada-' + g.n + '" style="--oc:' + g.c + '">' +
      '<span class="ol-n">' + g.n + '<small>-sinf</small></span>' + (mine ? '<em class="ol-me">Sizning sinfingiz</em>' : '') +
      '<span class="ol-ic" aria-hidden="true">' + g.ic + '</span><b>' + e(g.t) + '</b>' + (small ? '' : '<span class="muted">' + e(g.d) + '</span>') +
      '<span class="ol-m">' + meta + '</span></a>';
  }
  function section() {
    return '<div class="sec-h" style="margin-top:36px"><h2 class="sub0">Olimpiadaga tayyorlov</h2><a class="btn" href="#olimpiada">Hammasi</a></div>' +
      '<div class="ol-grid sm">' + GR.map(g => card(g, true)).join('') + '</div>';
  }
  function hub(app) {
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><p class="pill-tag"><i></i>Informatika va dasturlash</p><h1>Olimpiadaga tayyorlov</h1><p class="lead">Har bir sinf uchun alohida tayyorlov dasturi: konspektlar, o\'yinlar, laboratoriyalar, cheksiz trening va haqiqiy olimpiada formatidagi chempion testi.</p></div></div></section>' +
      '<section class="band"><div class="wrap"><div class="ol-grid">' + GR.map(g => card(g)).join('') + '</div></div></section>';
  }
  function page(app, n) {
    const g = GR.find(x => x.n === n); if (!g) { location.hash = 'olimpiada'; return; }
    if (!g.ready) {
      app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#olimpiada">← Olimpiada</a><h1 class="lt">' + n + '-sinf: ' + e(g.t) + '</h1></div></div>' +
        '<section class="band"><div class="wrap"><div class="empty-s ol-soon"><span aria-hidden="true" style="font-size:48px">' + g.ic + '</span><h2>' + n + '-sinf dasturi tayyorlanmoqda</h2><p>' + e(g.d) + '</p><p class="muted">Hozircha 5-sinf dasturidan boshlashingiz mumkin: u barcha sinflar uchun foydali asos.</p><div class="acts"><a class="btn pri" href="#olimpiada-5">5-sinf: Kod Qahramoni</a></div></div></div></section>';
      return;
    }
    document.body.classList.add('full');
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#olimpiada">← Olimpiada</a><h1 class="lt">' + n + '-sinf: ' + e(g.t) + '</h1></div></div>' +
      '<iframe class="ol-frame" src="olimpiada/' + n + '/index.html?v=' + KM.olymp.v + '" title="' + n + '-sinf olimpiadaga tayyorlov"></iframe>';
    if (KM.store.act) KM.store.act('olimp', n, '');
  }
  function route(h, app) {
    const p = h.split('-');
    if (p[1]) page(app, +p[1]); else hub(app);
  }

  /* Ilova (iframe) bilan ko'prik */
  function load(n) { const d = data(n); return d ? JSON.parse(JSON.stringify(d)) : null; }
  function save(n, st) {
    const s = S(); s.olymp = s.olymp || {};
    const prev = s.olymp[n] ? s.olymp[n].xp || 0 : 0;
    const c = JSON.parse(JSON.stringify(st));
    if (Array.isArray(c.mist)) c.mist = c.mist.slice(0, 25);
    s.olymp[n] = c;
    const gain = (c.xp || 0) - prev;
    if (gain > 0 && gain < 1000) KM.store.addXP(gain); else KM.store.save();
  }
  function name() { const u = KM.session && KM.session.user; return u ? u.full_name.split(' ')[0] : ''; }

  KM.olymp = { v: '1', grades: GR, route, section, load, save, name };
})();
