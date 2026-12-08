/* Olimpiadaga tayyorlov: 5–11-sinflar. Har sinf alohida ilova (olimpiada/<sinf>/index.html) sayt ichida ochiladi.
   Ilova progressi o'quvchi hisobida saqlanadi (KM.store.s.olymp[sinf]) va yig'ilgan XP platforma XP siga qo'shiladi. */
(function () {
  const e = KM.esc;
  const S = () => KM.store.s;
  const GR = [
    { n: 5, ready: true, t: 'Kod Qahramoni', d: '7 orol: kompyuter, axborot, ikkilik sanoq, algoritm, mantiq, Scratch va Python. Trening, chempion testi va yutuqlar.', c: '#1f6feb', ic: '🏝️' },
    { n: 6, ready: true, t: 'Algoritm ustasi', d: 'Sanoq tizimlari, axborot hajmi, mantiq, Bebras jumboqlari, ijrochi, graflar va Python.', c: '#ff8a1f', ic: '🧭' },
    { n: 7, ready: true, t: 'Mantiq va kod', d: 'XOR va implikatsiya, kombinatorika, dasturlar soni, graflar, Python va olimpiada masalalari.', c: '#2ec4b6', ic: '🧩' },
    { n: 8, ready: true, t: 'Python olimpiadasi', d: 'Satrlar, rekursiya, saralash, ikkilik qidiruv, sonlar nazariyasi va mantiq.', c: '#9b5de5', ic: '🐍' },
    { n: 9, ready: true, t: 'Algoritmlar', d: 'Murakkablik, sonlar nazariyasi, rekursiya, saralash, ochko\'z algoritmlar, tarmoqlar.', c: '#e5484d', ic: '⚙️' },
    { n: 10, ready: true, t: 'Ma\'lumotlar tuzilmasi', d: 'Stek va navbat, graflar, dinamik dasturlash, ochko\'z usul, qidiruv, bitlar va satrlar.', c: '#16a34a', ic: '🌐' },
    { n: 11, ready: true, t: 'Respublika bosqichi', d: 'DP (LCS, ryukzak), graflar, modul arifmetika, ma\'lumotlar tuzilmalari va IOI g\'oyalari.', c: '#f5b700', ic: '🏆' }
  ];
  const data = n => (S().olymp || {})[n] || null;
  const starsOf = d => d && d.stars ? Object.values(d.stars).reduce((a, b) => a + (+b || 0), 0) : 0;
  const best = d => d && Array.isArray(d.exams) ? Math.max(0, ...d.exams.map(x => +x.s || 0)) : 0;
  const ready = d => starsOf(d) >= 21 && best(d) >= 18;
  const medal = sc => sc >= 27 ? 'Oltin medal' : sc >= 22 ? 'Kumush medal' : 'Bronza medal';
  /* Sertifikat sharti: 7 orol × 3 yulduz va chempion testi 18+ ball */
  function certBox(n) {
    const d = data(n), st = starsOf(d), ex = best(d);
    if (ready(d)) return '<a class="btn pri sm" href="#sertifikat-olimp-' + n + '">🏅 Sertifikatni olish</a>';
    return '<span class="ol-req" title="Sertifikat uchun: 21 ta yulduz va chempion testida 18+ ball">Sertifikat: ★ ' + st + '/21 · test ' + ex + '/18</span>';
  }
  const myGrade = () => { const u = KM.session && KM.session.user; const g = u && (u.grade || parseInt(u.class_name, 10)); return g >= 5 && g <= 11 ? +g : 0; };

  function card(g, small) {
    const d = data(g.n), st = starsOf(d), mine = myGrade() === g.n;
    const meta = g.ready ? (ready(d) ? '🏅 Sertifikat ochildi · ★ ' + st + ' / 21' : d ?'★ ' + st + ' / 21 · ' + (d.xp || 0) + ' XP' : 'Boshlash uchun bosing') : 'Tez orada';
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
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><p class="pill-tag"><i></i>Informatika va dasturlash</p><h1>Olimpiadaga tayyorlov</h1><p class="lead">Har bir sinf uchun alohida tayyorlov dasturi: konspektlar, o\'yinlar, laboratoriyalar, cheksiz trening va haqiqiy olimpiada formatidagi chempion testi. Hamma orollarni 3 yulduz bilan o\'tib, chempion testida 18+ ball olgan o\'quvchiga QR kodli sertifikat beriladi.</p></div></div></section>' +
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
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#olimpiada">← Olimpiada</a><h1 class="lt">' + n + '-sinf: ' + e(g.t) + '</h1><span id="olc" class="ol-cert" data-r="' + (ready(data(n)) ? '1' : '') + '">' + certBox(n) + '</span></div></div>' +
      '<iframe class="ol-frame" src="' + (n === 5 ? 'olimpiada/5/index.html?v=' : 'olimpiada/app/index.html?g=' + n + '&v=') + KM.olymp.v + '" title="' + n + '-sinf olimpiadaga tayyorlov"></iframe>';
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
    const box = document.getElementById('olc');
    if (box) { const was = box.dataset.r === '1', now = ready(c); box.innerHTML = certBox(n); box.dataset.r = now ? '1' : ''; if (now && !was) toast('🏅 Tabriklaymiz! Sertifikat ochildi — tepadagi tugmani bosing.'); }
  }
  function toast(t) {
    const d = document.createElement('div'); d.className = 'ol-toast'; d.setAttribute('role', 'status'); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 6000); window.addEventListener('hashchange', () => d.remove(), { once: true });
  }
  /* Sertifikat sahifasi */
  function cert(n) {
    const app = document.getElementById('app'), g = GR.find(x => x.n === n && x.ready), d = data(n);
    if (!g) { location.hash = 'olimpiada'; return; }
    if (!ready(d)) {
      app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Sertifikat hali tayyor emas</h1><p>Sertifikat uchun hamma 7 orolni 3 yulduz bilan o\'ting va chempion testida kamida 18 ball oling.</p><p class="muted">Hozir: ★ ' + starsOf(d) + ' / 21 · eng yaxshi test natijasi ' + best(d) + ' / 30</p><a class="btn pri" href="#olimpiada-' + n + '">Davom etish</a></div></section>';
      return;
    }
    const ex = best(d), md = medal(ex), title = n + '-sinf informatika olimpiadasiga tayyorlov dasturi «' + g.t + '»';
    const z = x => String(x).padStart(2, '0'), last = (d.exams || []).find(x => +x.s === ex);
    const dt = last && /^\d+\.\d+\.\d{4}$/.test(last.d) ? last.d.split('.').map(z).join('.') : (t => z(t.getDate()) + '.' + z(t.getMonth() + 1) + '.' + t.getFullYear())(new Date());
    const D = { name: KM.session.user.full_name, course: title + ' (' + md.toLowerCase() + ' natijasi)', lessons: 7, s1: md + ' · ' + ex + '/30', s2: '7 orol · 21 yulduz', date: dt, year: dt.slice(-4), code: '…', qr: '', host: location.host || 'prostudent.uz' };
    const issue = () => KM.store.flush().then(() => KM.api.olympCert(n, title + ' — ' + md));
    KM.certPage(D, 'b', '#olimpiada-' + n, () => issue().catch(x => /tugating/.test(x.message) ? new Promise(r => setTimeout(r, 4000)).then(issue) : Promise.reject(x)));
  }
  function name() { const u = KM.session && KM.session.user; return u ? u.full_name.split(' ')[0] : ''; }

  KM.olymp = { v: '3', grades: GR, route, section, load, save, name, cert };
})();
