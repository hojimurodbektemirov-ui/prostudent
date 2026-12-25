/* Robototexnika: chap va o'ng tomondagi uzun robotlar (kirish tugmasi), fan sahifasi,
   1–11-sinf ish rejasi va interaktiv laboratoriya (5 ta simulyator).
   Reja ma'lumoti: content/robo-reja.js (KM.robo.reja, metod, standart, baho). */
(function () {
  const R = KM.robo = KM.robo || {};
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = () => document.documentElement.dataset.theme === 'eye' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const muted = () => { try { return localStorage.getItem('km-g-mute') === '1'; } catch (x) { return false; } };
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (x) { return null; } };
  const TUR = { n: ['Yangi bilim', 'tn'], a: ['Amaliyot', 'ta'], l: ['Loyiha', 'tl'], m: ['Musobaqa', 'tm'], t: ['Nazorat', 'tt'] };
  const lesson = s => { const i = s.lastIndexOf('~'); return i < 0 ? { t: s, k: 'a' } : { t: s.slice(0, i), k: s.slice(i + 1) }; };
  const chorak = w => w <= 9 ? 1 : w <= 16 ? 2 : w <= 26 ? 3 : 4;

  /* ---------- tovush ---------- */
  let AC = null;
  function tone(seq) {
    if (muted()) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (x) { return; }
    const t = AC.currentTime;
    seq.forEach(([f, at, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .02); g.gain.exponentialRampToValueAtTime(.0001, t + at + (d || .25)); o.connect(g).connect(AC.destination); o.start(t + at); o.stop(t + at + (d || .25) + .05); });
  }
  const win = () => tone([[660, 0], [880, .1], [1175, .2, .5]]);
  const bad = () => tone([[220, 0, .3]]);

  /* ---------- Robot rasmlari ---------- */
  const BOT_TALL = '<svg class="rr-svg" viewBox="0 0 100 520" aria-hidden="true">' +
    '<line x1="50" y1="10" x2="50" y2="32" class="rr-st" stroke-width="3"/><circle class="rr-ant" cx="50" cy="9" r="6"/>' +
    '<rect x="16" y="32" width="68" height="54" rx="18" class="rr-body"/>' +
    '<rect x="24" y="45" width="52" height="26" rx="13" class="rr-visor"/>' +
    '<g class="rr-eyes"><circle cx="39" cy="58" r="5.5" class="rr-eye"/><circle cx="61" cy="58" r="5.5" class="rr-eye"/></g>' +
    '<rect x="10" y="50" width="6" height="18" rx="3" class="rr-acc"/><rect x="84" y="50" width="6" height="18" rx="3" class="rr-acc"/>' +
    '<rect x="40" y="86" width="20" height="16" rx="3" class="rr-seg"/><rect x="42" y="102" width="16" height="16" rx="3" class="rr-seg2"/><rect x="40" y="118" width="20" height="16" rx="3" class="rr-seg"/>' +
    '<rect x="20" y="134" width="60" height="118" rx="20" class="rr-body"/>' +
    '<rect x="30" y="150" width="40" height="40" rx="10" class="rr-visor"/>' +
    '<circle cx="40" cy="162" r="4" class="rr-led l1"/><circle cx="50" cy="162" r="4" class="rr-led l2"/><circle cx="60" cy="162" r="4" class="rr-led l3"/>' +
    '<rect x="36" y="174" width="28" height="6" rx="3" class="rr-bar"/>' +
    '<path d="M32 206h36M32 218h36M32 230h24" class="rr-st" stroke-width="3" stroke-linecap="round" opacity=".5"/>' +
    '<g class="rr-arm-l"><circle cx="18" cy="150" r="8" class="rr-acc"/><rect x="11" y="152" width="14" height="60" rx="7" class="rr-seg"/><circle cx="18" cy="214" r="6" class="rr-acc"/><rect x="12" y="214" width="12" height="58" rx="6" class="rr-seg2"/><path d="M10 272l-4 14M26 272l4 14" class="rr-st" stroke-width="4" stroke-linecap="round"/></g>' +
    '<g class="rr-arm-r"><circle cx="82" cy="150" r="8" class="rr-acc"/><rect x="75" y="152" width="14" height="60" rx="7" class="rr-seg"/><circle cx="82" cy="214" r="6" class="rr-acc"/><rect x="76" y="214" width="12" height="58" rx="6" class="rr-seg2"/><path d="M74 272l-4 14M90 272l4 14" class="rr-st" stroke-width="4" stroke-linecap="round"/></g>' +
    '<rect x="42" y="252" width="16" height="22" rx="3" class="rr-seg2"/>' +
    '<rect x="36" y="274" width="28" height="150" rx="12" class="rr-seg"/>' +
    '<path d="M42 296h16M42 320h16M42 344h16M42 368h16M42 392h16" class="rr-st" stroke-width="2.5" opacity=".45"/>' +
    '<rect x="14" y="424" width="72" height="42" rx="18" class="rr-body"/>' +
    '<circle cx="30" cy="474" r="20" class="rr-wheel"/><circle cx="70" cy="474" r="20" class="rr-wheel"/>' +
    '<g class="rr-spin" style="transform-origin:30px 474px"><path d="M30 458v32M14 474h32" class="rr-st" stroke-width="3"/></g>' +
    '<g class="rr-spin" style="transform-origin:70px 474px"><path d="M70 458v32M54 474h32" class="rr-st" stroke-width="3"/></g>' +
    '<circle cx="30" cy="474" r="5" class="rr-acc"/><circle cx="70" cy="474" r="5" class="rr-acc"/>' +
    '</svg>';
  const BOT_ARM = '<svg class="rr-svg" viewBox="0 0 100 520" aria-hidden="true">' +
    '<rect x="14" y="478" width="72" height="30" rx="10" class="rr-body"/><rect x="26" y="462" width="48" height="20" rx="8" class="rr-seg"/>' +
    '<circle cx="34" cy="493" r="4" class="rr-led l1"/><circle cx="50" cy="493" r="4" class="rr-led l2"/><circle cx="66" cy="493" r="4" class="rr-led l3"/>' +
    '<g class="rr-j1">' +
      '<circle cx="50" cy="452" r="15" class="rr-acc"/><rect x="38" y="292" width="24" height="160" rx="12" class="rr-body"/>' +
      '<path d="M44 320h12M44 350h12M44 380h12M44 410h12" class="rr-st" stroke-width="2.5" opacity=".45"/>' +
      '<g class="rr-j2">' +
        '<circle cx="50" cy="290" r="14" class="rr-acc"/><rect x="40" y="140" width="20" height="150" rx="10" class="rr-seg"/>' +
        '<rect x="46" y="160" width="8" height="110" rx="4" class="rr-seg2"/>' +
        '<g class="rr-j3">' +
          '<circle cx="50" cy="138" r="12" class="rr-acc"/><rect x="30" y="98" width="40" height="34" rx="10" class="rr-body"/>' +
          '<rect x="36" y="106" width="28" height="16" rx="8" class="rr-visor"/>' +
          '<g class="rr-eyes"><circle cx="44" cy="114" r="3.6" class="rr-eye"/><circle cx="56" cy="114" r="3.6" class="rr-eye"/></g>' +
          '<path d="M36 98 26 70 32 52M64 98l10-28-6-18" class="rr-claw" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
          '<g class="rr-gear" style="transform-origin:50px 44px"><circle cx="50" cy="44" r="15" class="rr-gearc"/>' +
            Array.from({ length: 8 }, (_, i) => '<rect x="47" y="24" width="6" height="8" rx="1.5" class="rr-gearc" transform="rotate(' + i * 45 + ' 50 44)"/>').join('') +
            '<circle cx="50" cy="44" r="5" class="rr-visor"/></g>' +
        '</g>' +
      '</g>' +
    '</g>' +
    '<circle cx="50" cy="16" r="3" class="rr-ant"/>' +
    '</svg>';
  const HEAD = '<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="4" x2="32" y2="14" class="rr-st" stroke-width="3"/><circle class="rr-ant" cx="32" cy="5" r="4"/><rect x="8" y="14" width="48" height="40" rx="14" class="rr-body"/><rect x="14" y="24" width="36" height="18" rx="9" class="rr-visor"/><g class="rr-eyes"><circle cx="25" cy="33" r="4" class="rr-eye"/><circle cx="39" cy="33" r="4" class="rr-eye"/></g><rect x="3" y="28" width="5" height="12" rx="2.5" class="rr-acc"/><rect x="56" y="28" width="5" height="12" rx="2.5" class="rr-acc"/></svg>';
  R.art = { tall: BOT_TALL, arm: BOT_ARM, head: HEAD };

  /* ---------- Chap va o'ng tomondagi robotlar ---------- */
  let railsOn = false, raf = 0, px = -1, py = -1;
  const BUB = ['Robototexnikaga kir!', 'Men bilan robot yasaymizmi?', 'Bos, laboratoriya ochiq!', 'Bugun qaysi robotni dasturlaymiz?', 'Sensor, motor, kod: ketdik!'];
  function mountRails() {
    if ($('#rr-l')) return;
    const mk = (id, cls, art, lab) => { const a = document.createElement('a'); a.id = id; a.className = 'rr ' + cls; a.href = '#robototexnika'; a.setAttribute('aria-label', 'Robototexnika faniga kirish'); a.innerHTML = '<span class="rr-bub" aria-hidden="true"></span>' + art + '<span class="rr-lab" aria-hidden="true">' + lab + '</span>'; return a; };
    const l = mk('rr-l', 'rr-l', BOT_TALL, 'ROBOTOTEXNIKA'), r = mk('rr-r', 'rr-r', BOT_ARM, 'ROBOTOTEXNIKA');
    const fab = document.createElement('a'); fab.id = 'rr-fab'; fab.className = 'rr-fab'; fab.href = '#robototexnika'; fab.setAttribute('aria-label', 'Robototexnika faniga kirish');
    fab.innerHTML = HEAD + '<span>Robototexnika</span>';
    document.body.append(l, r, fab);
    [l, r].forEach(a => a.addEventListener('pointerenter', () => { a.querySelector('.rr-bub').textContent = BUB[Math.floor(Math.random() * BUB.length)]; }));
    addEventListener('pointermove', ev => { px = ev.clientX; py = ev.clientY; if (!raf && railsOn && !calm()) raf = requestAnimationFrame(look); }, { passive: true });
  }
  function look() {
    raf = 0;
    $$('.rr .rr-eyes, .rr-fab .rr-eyes').forEach(g => {
      const b = g.getBoundingClientRect(); if (!b.width) return;
      const dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
      g.style.transform = 'translate(' + (dx / d * 3.2 * k).toFixed(2) + 'px,' + (dy / d * 2.6 * k).toFixed(2) + 'px)';
    });
  }
  R.rails = function (on, here) {
    mountRails(); railsOn = on;
    document.body.classList.toggle('rr-on', !!on);
    document.body.classList.toggle('rr-here', !!here);
  };

  /* ---------- Sahifalar ---------- */
  R.route = function (h, app) {
    const p = h.split('-');
    if (/^\d+$/.test(p[1] || '')) return gradePage(app, +p[1]);
    home(app, p[1] === 'lab' ? p[2] : '');
  };

  function home(app, lab) {
    const G = R.reja, total = G.reduce((a, g) => a + g.mods.reduce((b, m) => b + m.les.length, 0), 0);
    document.title = 'Robototexnika 1–11-sinf | ZIS ProStudent';
    app.innerHTML =
      '<section class="ahead grid-bg ro-hero"><div class="wrap ro-hero-in"><div>' +
        '<p class="pill-tag"><i></i>Robototexnika fani · 1–11-sinf · haftasiga 1 soat</p>' +
        '<h1>Roboto<span class="hl">texnika</span></h1>' +
        '<p class="lead">Qur, dasturla, sina. Bee-Bot dan ROS 2 gacha: dunyo standartlari asosidagi 11 yillik yo\'l, interaktiv laboratoriya va musobaqalar.</p>' +
        '<div class="ro-stats"><div><b>11</b><span>sinf</span></div><div><b>' + total + '</b><span>dars</span></div><div><b>5</b><span>simulyator</span></div><div><b>' + R.standart.length + '</b><span>xalqaro manba</span></div></div>' +
        '<div class="acts"><a class="btn pri big" href="#ro-lab" data-jump="ro-lab">Laboratoriyaga kirish</a><a class="btn ghost big" href="#ro-reja" data-jump="ro-reja">Ish rejasi</a></div>' +
      '</div><div class="ro-hero-art" aria-hidden="true"><div class="ro-orb"></div>' + BOT_TALL + BOT_ARM + '</div></div></section>' +

      '<section class="band" id="ro-lab"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">Interaktiv laboratoriya</p><h2>Simulyatorlar</h2></div><p class="muted">Haqiqiy robotdan oldin shu yerda sinab ko\'ring. Hammasi brauzerda ishlaydi.</p></div>' +
        '<div class="ro-tabs" role="tablist">' + LABS.map((L, i) => '<button role="tab" class="ro-tab" data-lab="' + L.id + '" aria-selected="false"><span class="ro-ti">' + KM.ic(L.ic) + '</span><span><b>' + e(L.t) + '</b><small>' + e(L.s) + '</small></span></button>').join('') + '</div>' +
        '<div class="ro-labbox" id="ro-labbox" role="tabpanel"></div></div></section>' +

      '<section class="band alt" id="ro-reja"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">Ish rejasi · 34 soatdan</p><h2>1–11-sinf yo\'l xaritasi</h2></div><p class="muted">Sinfni bosing: haftama-hafta mavzular, metodlar, jihozlar va standartlar.</p></div>' +
        '<div class="ro-path">' + G.map(g => '<a class="ro-gc" href="#robototexnika-' + g.n + '" style="--gc:' + g.c + '"><span class="ro-gn">' + g.n + '<small>-sinf</small></span><b>' + e(g.t) + '</b><span class="muted">' + e(g.yosh) + ' · 34 soat</span><span class="ro-kits">' + g.kit.slice(0, 3).map(k => '<i>' + e(k) + '</i>').join('') + '</span></a>').join('') + '</div></div></section>' +

      '<section class="band"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">45 daqiqalik dars</p><h2>Har bir dars tuzilishi</h2></div><p class="muted">5E modeli asosida. Har darsda o\'quvchi qo\'li bilan ishlaydi.</p></div>' +
        '<div class="ro-flow">' + [['5', 'Qiziqtirish', 'Savol, video yoki "sirli quti". Bugun nima yasaymiz?'], ['10', 'Yangi bilim', 'Qisqa namoyish, PRIMM: avval natijani taxmin qiling'], ['20', 'Amaliyot', 'Juftlikda qurish va dasturlash. Bronza, kumush, oltin challenge'], ['7', 'Sinov va taqdimot', 'Robotni sinash, galereya sayri, do\'stga maslahat'], ['3', 'Refleksiya', 'Chiqish chiptasi va muhandislik daftari']].map((s, i) => '<div class="ro-fs"><span class="ro-fm">' + s[0] + '<small>daq</small></span><b>' + (i + 1) + '. ' + s[1] + '</b><p>' + s[2] + '</p></div>').join('') + '</div></div></section>' +

      '<section class="band alt"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">Interaktiv metodlar</p><h2>Qanday o\'qitamiz</h2></div></div>' +
        '<div class="ro-met">' + R.metod.map((m, i) => '<div class="ro-mc"><span>' + String(i + 1).padStart(2, '0') + '</span><b>' + e(m[0]) + '</b><p>' + e(m[1]) + '</p></div>').join('') + '</div></div></section>' +

      '<section class="band"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">Dunyo standartlari</p><h2>Reja nimaga asoslangan</h2></div><p class="muted">Har bir manba rasmiy saytdan tekshirilgan (2026-yil dekabr).</p></div>' +
        '<div class="ro-std">' + R.standart.map(s => '<article class="ro-sc"><h3>' + e(s[0]) + '</h3><p class="ro-org">' + e(s[1]) + '</p><p>' + e(s[2]) + '</p><p class="ro-use"><b>Rejada:</b> ' + e(s[3]) + '</p><a href="' + e(KM.safeUrl(s[4])) + '" target="_blank" rel="noopener">Manba ↗</a></article>').join('') + '</div></div></section>' +

      '<section class="band alt"><div class="wrap"><div class="ro-sh"><div><p class="ro-k">Baholash</p><h2>Ball qanday yig\'iladi</h2></div></div>' +
        '<div class="ro-baho">' + R.baho.map(b => '<div class="ro-bh"><div class="ro-bt"><b>' + e(b[0]) + '</b><span>' + b[1] + '%</span></div><div class="ro-bb"><i style="width:' + b[1] + '%"></i></div><p class="muted">' + e(b[2]) + '</p></div>').join('') + '</div></div></section>';

    $$('[data-jump]', app).forEach(a => a.onclick = ev => { ev.preventDefault(); const t = document.getElementById(a.dataset.jump); if (t) t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); });
    let stop = null;
    const open = id => {
      if (stop) { try { stop(); } catch (x) {} stop = null; }
      const L = LABS.find(x => x.id === id) || LABS[0];
      $$('.ro-tab', app).forEach(b => { const on = b.dataset.lab === L.id; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      const old = $('#ro-labbox', app), box = old.cloneNode(false); old.replaceWith(box); stop = L.run(box) || null; ls('km-robo-lab', L.id);
    };
    $$('.ro-tab', app).forEach(b => b.onclick = () => open(b.dataset.lab));
    open(lab || ls('km-robo-lab') || LABS[0].id);
    if (lab) setTimeout(() => { const t = $('#ro-lab'); if (t) t.scrollIntoView(); }, 30);
    KM.onLeave(() => { if (stop) { try { stop(); } catch (x) {} stop = null; } document.title = 'ZIS ProStudent: Informatika, dasturlash va Office darslari | prostudent.uz'; });
  }

  function gradePage(app, n) {
    const g = R.reja.find(x => x.n === n); if (!g) return KM.notFound();
    document.title = 'Robototexnika ' + n + '-sinf ish rejasi | ZIS ProStudent';
    let w = 0;
    const rows = g.mods.map((m, mi) => {
      const items = m.les.map(s => { const L = lesson(s); w++; const T = TUR[L.k] || TUR.a; return '<tr><td class="ro-w">' + w + '</td><td>' + e(L.t) + '</td><td><span class="ro-tt ' + T[1] + '">' + T[0] + '</span></td><td class="ro-q">' + chorak(w) + '</td><td class="ro-d"></td></tr>'; }).join('');
      return '<section class="ro-mod"><header><span class="ro-mn">' + (mi + 1) + '</span><div><h3>' + e(m.t) + '</h3><p class="muted">' + m.les.length + ' soat · Metod: ' + e(m.met) + '</p></div></header>' +
        '<table class="ro-tb"><thead><tr><th>Hafta</th><th>Mavzu</th><th>Turi</th><th>Chorak</th><th class="ro-d">Sana</th></tr></thead><tbody>' + items + '</tbody></table></section>';
    }).join('');
    const prev = R.reja.find(x => x.n === n - 1), next = R.reja.find(x => x.n === n + 1);
    app.innerHTML =
      '<section class="ahead grid-bg ro-gh" style="--gc:' + g.c + '"><div class="wrap"><a class="ro-back noprint" href="#robototexnika">← Robototexnika</a>' +
        '<p class="pill-tag"><i></i>' + e(g.yosh) + ' · haftasiga 1 soat · 34 soat</p><h1>' + n + '-sinf: <span class="hl">' + e(g.t) + '</span></h1>' +
        '<p class="lead">Robototexnika fanidan taqvim-mavzu ish rejasi (chuqurlashtirilgan dastur, xususiy maktab).</p>' +
        '<div class="acts noprint"><button class="btn pri" id="ro-pr">Chop etish yoki PDF</button><button class="btn ghost" id="ro-csv">Excel (CSV) yuklab olish</button></div></div></section>' +
      '<section class="band"><div class="wrap ro-glay"><aside class="ro-side">' +
        '<div class="ro-box"><h3>Jihozlar va dasturlar</h3><ul>' + g.kit.map(k => '<li>' + e(k) + '</li>').join('') + '</ul></div>' +
        '<div class="ro-box"><h3>Standartlar</h3><ul>' + g.std.map(k => '<li>' + e(k) + '</li>').join('') + '</ul></div>' +
        '<div class="ro-box"><h3>Yil oxirida o\'quvchi</h3><ul class="ro-ok">' + g.natija.map(k => '<li>' + e(k) + '</li>').join('') + '</ul></div>' +
        '<div class="ro-box noprint"><h3>Laboratoriya</h3><p class="muted">Darsda proyektorda ishlating:</p><div class="ro-ll">' + LABS.filter(L => L.g[0] <= n && n <= L.g[1]).map(L => '<a href="#robototexnika-lab-' + L.id + '">' + L.ic + ' ' + e(L.t) + '</a>').join('') + '</div></div>' +
        '<div class="ro-box ro-leg"><h3>Dars turlari</h3>' + Object.keys(TUR).map(k => '<span class="ro-tt ' + TUR[k][1] + '">' + TUR[k][0] + '</span>').join('') + '</div>' +
      '</aside><div class="ro-mods">' + rows + '</div></div>' +
      '<div class="wrap ro-gnav noprint">' + (prev ? '<a class="btn" href="#robototexnika-' + prev.n + '">← ' + prev.n + '-sinf</a>' : '<span></span>') + (next ? '<a class="btn" href="#robototexnika-' + next.n + '">' + next.n + '-sinf →</a>' : '') + '</div></section>';
    $('#ro-pr').onclick = () => { try { window.print(); } catch (x) {} };
    $('#ro-csv').onclick = () => {
      const c = KM.csvCell; let w2 = 0;
      const lines = [['Hafta', 'Chorak', 'Bo\'lim', 'Mavzu', 'Turi', 'Metod', 'Sana'].map(c).join(',')];
      g.mods.forEach(m => m.les.forEach(s => { const L = lesson(s); w2++; lines.push([w2, chorak(w2), m.t, L.t, (TUR[L.k] || TUR.a)[0], m.met, ''].map(c).join(',')); }));
      KM.ui.download('robototexnika-' + n + '-sinf-ish-reja.csv', '\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    };
  }

  /* =====================================================================
     LABORATORIYA
     ===================================================================== */
  const LABS = [
    { id: 'yol', ic: '🧭', t: 'Robot yo\'li', s: '1–4-sinf · ketma-ketlik', g: [1, 4], run: labPath },
    { id: 'sensor', ic: '🔎', t: 'Sensor yoki motor?', s: '1–6-sinf · robot qismlari', g: [1, 6], run: labSort },
    { id: 'uzatma', ic: '⚙️', t: 'Uzatmalar', s: '3–6-sinf · tishli g\'ildirak', g: [3, 6], run: labGears },
    { id: 'om', ic: '💡', t: 'LED va Om qonuni', s: '4–9-sinf · elektronika', g: [4, 9], run: labOhm },
    { id: 'chiziq', ic: '🏁', t: 'Chiziq kuzatuvchi', s: '6–11-sinf · P, PD boshqaruv', g: [4, 11], run: labLine }
  ];
  R.labs = LABS;

  /* ---- 1. Robot yo'li: KM.robot o'yinidan foydalanadi ---- */
  const PATHS = [
    { t: 'Birinchi qadam', map: ['S...G'], best: 1 },
    { t: 'Tangani ol', map: ['S.#.', '.*#G', '....'], best: 4 },
    { t: 'Ilon yo\'l', map: ['S..#....', '##.#.##.', '*..#..#.', '.###.*#.', '.....##G'], best: 9 },
    { t: 'Ombor', map: ['S.*.#...', '.##.#.#.', '.#..*.#.', '.#.####.', '...*...G'], best: 8 },
    { t: 'Katta labirint', map: ['S.#.*...#', '..#.##..#', '*.......#', '###.#.#..', '*...#*#.G'], best: 10 }
  ];
  function labPath(box) {
    if (!KM.robot) { box.innerHTML = '<p class="muted">O\'yin yuklanmadi.</p>'; return; }
    const st = ls('km-robo-yol') || {};
    let cur = 0, inst = null;
    box.innerHTML = '<div class="ro-lh"><div><h3>Robot yo\'li</h3><p class="muted">Strelkalar bilan dastur tuzing: robot hamma tangalarni yig\'ib bayroqqa yetsin. Chipni bossangiz ×2, ×3 bo\'ladi.</p></div><div class="ro-lv" id="ro-lv"></div></div><div id="ro-rb"></div>';
    const lv = () => { $('#ro-lv', box).innerHTML = PATHS.map((p, i) => '<button class="ro-lvb' + (i === cur ? ' on' : '') + '" data-i="' + i + '" title="' + e(p.t) + '">' + (i + 1) + '<small>' + (st[i] ? '★'.repeat(st[i]) : '·') + '</small></button>').join(''); };
    const go = i => {
      cur = i; lv(); if (inst) inst.stop();
      inst = KM.robot($('#ro-rb', box), PATHS[i], stars => { st[i] = Math.max(st[i] || 0, stars); ls('km-robo-yol', st); lv(); win(); });
    };
    box.addEventListener('click', ev => { const b = ev.target.closest('.ro-lvb'); if (b) go(+b.dataset.i); });
    go(0);
    return () => inst && inst.stop();
  }

  /* ---- 2. Sensor yoki aktuator ---- */
  const PARTS = [
    ['🌡️', 'Harorat datchigi', 's', 'Atrofdagi issiqlikni o\'lchaydi: bu ma\'lumot kiritadi.'],
    ['📷', 'Kamera', 's', 'Rasm oladi: robot "ko\'radi".'],
    ['📏', 'Ultratovushli masofa datchigi', 's', 'Tovush qaytib kelguncha vaqtni o\'lchab, masofani topadi.'],
    ['🎨', 'Rang sensori', 's', 'Qaytgan yorug\'likdan rangni aniqlaydi.'],
    ['🎤', 'Mikrofon', 's', 'Ovozni sezadi.'],
    ['🧭', 'Giroskop', 's', 'Robot qancha burilganini o\'lchaydi.'],
    ['🔘', 'Tugma', 's', 'Bosilganini sezadi: eng oddiy sensor.'],
    ['☀️', 'Fotorezistor', 's', 'Yorug\'lik kuchini sezadi.'],
    ['⚙️', 'DC motor', 'a', 'G\'ildirakni aylantiradi: harakat qiladi.'],
    ['🦾', 'Servo motor', 'a', 'Aniq burchakka buriladi, masalan robot qo\'li.'],
    ['🔊', 'Buzzer (dinamik)', 'a', 'Ovoz chiqaradi.'],
    ['💡', 'LED chiroq', 'a', 'Yorug\'lik chiqaradi.'],
    ['📺', 'Ekran', 'a', 'Ma\'lumotni ko\'rsatadi.'],
    ['🧲', 'Elektromagnit', 'a', 'Temirni tortadi: robot yuk ushlaydi.'],
    ['💨', 'Ventilyator', 'a', 'Havo puflaydi.']
  ];
  function labSort(box) {
    let deck = [], i = 0, ok = 0, lock = false, tmr;
    const best = () => ls('km-robo-sort') || 0;
    const start = () => { deck = PARTS.slice().sort(() => Math.random() - .5).slice(0, 10); i = 0; ok = 0; draw(); };
    function draw(msg, cls) {
      if (i >= deck.length) {
        if (ok > best()) ls('km-robo-sort', ok);
        box.innerHTML = '<div class="ro-sort ro-done"><p class="ro-big">' + (ok >= 9 ? '🏆' : ok >= 6 ? '🎉' : '🤖') + '</p><h3>' + ok + ' / ' + deck.length + '</h3><p class="muted">' + (ok >= 9 ? 'Siz haqiqiy muhandissiz!' : ok >= 6 ? 'Yaxshi! Yana bir marta urinib ko\'ring.' : 'Esda tuting: sensor sezadi, aktuator harakat qiladi.') + ' Eng yaxshi natija: ' + Math.max(ok, best()) + '</p><button class="btn pri" id="ro-again">Qaytadan</button></div>';
        $('#ro-again', box).onclick = start; if (ok >= 6) win(); return;
      }
      const P = deck[i];
      box.innerHTML = '<div class="ro-lh"><div><h3>Sensor yoki aktuator?</h3><p class="muted"><b>Sensor</b> dunyoni sezadi (kirish). <b>Aktuator</b> harakat qiladi (chiqish).</p></div><div class="ro-score">' + (i + 1) + ' / ' + deck.length + ' · ✓ ' + ok + '</div></div>' +
        '<div class="ro-sort"><button class="ro-bin s" data-k="s"><span>👁️</span><b>Sensor</b><small>sezadi</small></button>' +
        '<div class="ro-item' + (cls ? ' ' + cls : '') + '"><span class="ro-ie">' + P[0] + '</span><b>' + e(P[1]) + '</b><p class="ro-msg" role="status">' + (msg || '&nbsp;') + '</p></div>' +
        '<button class="ro-bin a" data-k="a"><span>🦾</span><b>Aktuator</b><small>harakat qiladi</small></button></div>';
      $$('.ro-bin', box).forEach(b => b.onclick = () => {
        if (lock) return; lock = true;
        const right = b.dataset.k === P[2]; if (right) { ok++; tone([[880, 0, .15]]); } else bad();
        const it = $('.ro-item', box); it.classList.add(right ? 'yes' : 'no');
        $('.ro-msg', box).textContent = (right ? 'To\'g\'ri! ' : 'Yo\'q. ') + P[3];
        tmr = setTimeout(() => { lock = false; i++; draw(); }, right ? 1100 : 2200);
      });
    }
    start();
    return () => clearTimeout(tmr);
  }

  /* ---- 3. Uzatmalar ---- */
  function labGears(box) {
    const M = [
      { t: 'Sekinlashtiring: chiqish 20 ayl/min bo\'lsin (motor 60)', rpm: 60, ok: o => Math.abs(o - 20) < .01 },
      { t: 'Tezlashtiring: chiqish motordan 3 marta tez bo\'lsin', rpm: null, ok: (o, a) => Math.abs(o - a.rpm * 3) < .01 },
      { t: 'Kuchli kran: moment kamida 4 barobar oshsin', rpm: null, ok: (o, a) => a.z2 / a.z1 >= 4 },
      { t: 'Bir xil tezlik: chiqish = kirish', rpm: null, ok: (o, a) => a.z1 === a.z2 }
    ];
    const done = ls('km-robo-gear') || {};
    const a = { z1: 12, z2: 36, rpm: 60 };
    box.innerHTML = '<div class="ro-lh"><div><h3>Tishli uzatma</h3><p class="muted">Yetaklovchi (motor) g\'ildirak va yetaklanuvchi g\'ildirak tishlarini o\'zgartiring. Kichik g\'ildirak kattasini aylantirsa: sekin, lekin kuchli.</p></div></div>' +
      '<div class="ro-gear"><div class="ro-cv"><canvas id="ro-gcv" width="640" height="340" aria-label="Ikki tishli g\'ildirak animatsiyasi"></canvas></div><div class="ro-ctl">' +
      '<label>Motor g\'ildiragi: <b id="g-z1"></b> tish<input type="range" min="8" max="40" step="1" id="g-r1"></label>' +
      '<label>Yetaklanuvchi g\'ildirak: <b id="g-z2"></b> tish<input type="range" min="8" max="40" step="1" id="g-r2"></label>' +
      '<label>Motor tezligi: <b id="g-rp"></b> ayl/min<input type="range" min="10" max="120" step="10" id="g-rr"></label>' +
      '<div class="ro-read"><div><small>Uzatma soni</small><b id="g-i"></b></div><div><small>Chiqish tezligi</small><b id="g-o"></b></div><div><small>Kuch (moment)</small><b id="g-t"></b></div></div>' +
      '<p class="ro-form" id="g-f"></p><div class="ro-miss"><p class="ro-k">Missiyalar</p>' + M.map((m, i) => '<div class="ro-mi" data-i="' + i + '"><i></i><span>' + e(m.t) + '</span></div>').join('') + '</div></div></div>';
    const cv = $('#ro-gcv', box), cx = cv.getContext('2d');
    const r1 = $('#g-r1', box), r2 = $('#g-r2', box), rr = $('#g-rr', box);
    r1.value = a.z1; r2.value = a.z2; rr.value = a.rpm;
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = 640 * dpr; cv.height = 340 * dpr; cx.scale(dpr, dpr);
    function gear(x, y, z, ang, col) {
      const m = 4.6, r = z * m / 2, ro = r + m, ri = r - 1.25 * m;
      cx.save(); cx.translate(x, y); cx.rotate(ang); cx.beginPath();
      for (let i = 0; i < z; i++) {
        const t = i / z * Math.PI * 2, s = Math.PI * 2 / z;
        const pts = [[ri, t], [ri, t + s * .12], [ro, t + s * .3], [ro, t + s * .5], [ri, t + s * .68], [ri, t + s]];
        pts.forEach(([rad, an], k) => { const X = Math.cos(an) * rad, Y = Math.sin(an) * rad; if (i === 0 && k === 0) cx.moveTo(X, Y); else cx.lineTo(X, Y); });
      }
      cx.closePath(); cx.fillStyle = col; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = 'rgba(0,0,0,.25)'; cx.stroke();
      cx.beginPath(); cx.arc(0, 0, Math.max(6, ri * .35), 0, 7); cx.fillStyle = '#0c2b23'; cx.fill();
      cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(ri * .85, 0); cx.lineWidth = 4; cx.strokeStyle = '#ffc83d'; cx.lineCap = 'round'; cx.stroke();
      cx.restore();
    }
    let ang = 0, last = 0, raf2 = 0;
    function frame(t) {
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      const m = 4.6, R1 = a.z1 * m / 2, R2 = a.z2 * m / 2, d = R1 + R2, sc = Math.min(1.7, 580 / (d + R1 + R2 + 4 * m), 300 / (2 * Math.max(R1, R2) + 4 * m));
      if (!calm()) ang += a.rpm / 60 * Math.PI * 2 * dt * .5;
      cx.clearRect(0, 0, 640, 340);
      cx.save(); cx.translate(320, 170); cx.scale(sc, sc);
      const x1 = -d / 2, x2 = d / 2;
      gear(x1, 0, a.z1, ang, '#34d399');
      gear(x2, 0, a.z2, -ang * a.z1 / a.z2 + Math.PI - 2.6 * Math.PI / a.z2, '#60a5fa');
      cx.restore();
      cx.font = '600 14px Manrope,system-ui'; cx.fillStyle = getComputedStyle(cv).color;
      cx.fillText('Motor', 16, 26); cx.textAlign = 'right'; cx.fillText('Chiqish', 624, 26); cx.textAlign = 'left';
      raf2 = requestAnimationFrame(frame);
    }
    function upd() {
      a.z1 = +r1.value; a.z2 = +r2.value; a.rpm = +rr.value;
      const i = a.z2 / a.z1, o = a.rpm / i;
      $('#g-z1', box).textContent = a.z1; $('#g-z2', box).textContent = a.z2; $('#g-rp', box).textContent = a.rpm;
      $('#g-i', box).textContent = i.toFixed(2).replace(/\.?0+$/, '') + ' : 1';
      $('#g-o', box).textContent = (Math.round(o * 10) / 10) + ' ayl/min';
      $('#g-t', box).textContent = '×' + (Math.round(i * 100) / 100);
      $('#g-f', box).innerHTML = 'Chiqish = ' + a.rpm + ' × ' + a.z1 + ' / ' + a.z2 + ' = <b>' + (Math.round(o * 10) / 10) + '</b> ayl/min. ' + (i > 1 ? 'Sekinroq, lekin kuchliroq.' : i < 1 ? 'Tezroq, lekin kuchsizroq.' : 'Tezlik o\'zgarmadi, faqat yo\'nalish teskari.');
      M.forEach((m, k) => { if (!done[k] && (m.rpm == null || m.rpm === a.rpm) && m.ok(o, a)) { done[k] = 1; ls('km-robo-gear', done); win(); } });
      $$('.ro-mi', box).forEach(el => el.classList.toggle('ok', !!done[el.dataset.i]));
    }
    [r1, r2, rr].forEach(x => x.oninput = upd); upd(); raf2 = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf2);
  }

  /* ---- 4. LED va Om qonuni ---- */
  function labOhm(box) {
    const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82], RS = [];
    [1, 10, 100].forEach(k => E12.forEach(v => RS.push(v * k))); RS.push(1000 * 10);
    const LEDS = [['Qizil', 2.0, '#ff3b30'], ['Sariq', 2.1, '#ffd60a'], ['Yashil', 2.2, '#30d158'], ['Ko\'k', 3.0, '#0a84ff'], ['Oq', 3.1, '#f5f5f5']];
    const COL = ['#000', '#8b4513', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#9e9e9e', '#fff'];
    const s = { v: 5, led: 0, ri: RS.indexOf(220) };
    box.innerHTML = '<div class="ro-lh"><div><h3>LED ni yoqamiz: Om qonuni</h3><p class="muted">LED ga rezistorsiz tok bersangiz kuyadi. To\'g\'ri rezistorni tanlang: tok 5–20 mA bo\'lsin.</p></div></div>' +
      '<div class="ro-ohm"><div class="ro-cv ro-sch" id="o-sch"></div><div class="ro-ctl">' +
      '<div class="ro-seg"><span>Batareya</span>' + [3, 5, 9].map(v => '<button data-v="' + v + '">' + v + ' V</button>').join('') + '</div>' +
      '<div class="ro-seg"><span>LED rangi</span>' + LEDS.map((l, i) => '<button data-l="' + i + '"><i style="background:' + l[2] + '"></i>' + l[0] + '</button>').join('') + '</div>' +
      '<label>Rezistor: <b id="o-r"></b><input type="range" min="0" max="' + (RS.length - 1) + '" step="1" id="o-rr"></label>' +
      '<div class="ro-read"><div><small>Tok</small><b id="o-i"></b></div><div><small>LED kuchlanishi</small><b id="o-vf"></b></div><div><small>Holat</small><b id="o-st"></b></div></div>' +
      '<p class="ro-form" id="o-f"></p></div></div>';
    const rr = $('#o-rr', box); rr.value = s.ri;
    const bands = R => { const ex = Math.floor(Math.log10(R)) - 1, d = Math.round(R / Math.pow(10, ex)); return [Math.floor(d / 10), d % 10, ex]; };
    const fmt = R => R >= 1000 ? (R / 1000) + ' kΩ' : R + ' Ω';
    function draw() {
      const L = LEDS[s.led], R = RS[s.ri], I = Math.max(0, (s.v - L[1]) / R) * 1000;
      const st = s.v <= L[1] ? ['Yonmaydi', 'Kuchlanish yetmaydi: LED ' + L[1] + ' V talab qiladi.', 'off'] : I > 30 ? ['Kuydi! 💥', 'Tok juda katta. Kattaroq rezistor qo\'ying.', 'burn'] : I > 20 ? ['Xavfli', 'Juda yorqin, LED tez buziladi.', 'warn'] : I >= 5 ? ['Ideal ✓', 'Zo\'r! LED uzoq va yorqin ishlaydi.', 'ok'] : ['Xira', 'Tok kam. Kichikroq rezistor qo\'ying.', 'dim'];
      const glow = st[2] === 'off' || st[2] === 'burn' ? 0 : Math.min(1, .25 + I / 20), b = bands(R), sp = I > 0 && st[2] !== 'burn' ? Math.max(.25, 3 - I / 10) : 0;
      $('#o-sch', box).innerHTML = '<svg viewBox="0 0 420 260" class="ro-svgc ' + st[2] + '" role="img" aria-label="Elektr sxemasi: batareya, rezistor va LED">' +
        '<path d="M60 70V40h300v90M360 190v30H60V150" class="w"/>' + (sp ? '<path d="M60 70V40h300v90M360 190v30H60V150" class="wf" style="animation-duration:' + sp.toFixed(2) + 's"/>' : '') +
        '<rect x="40" y="70" width="40" height="80" rx="8" class="bat"/><text x="60" y="104" class="bt">+</text><text x="60" y="134" class="bt">' + s.v + 'V</text>' +
        '<g transform="translate(170 26)"><rect width="80" height="28" rx="12" class="res"/>' + b.map((d, k) => '<rect x="' + (16 + k * 14) + '" y="0" width="8" height="28" fill="' + COL[d] + '"/>').join('') + '<rect x="62" y="0" width="6" height="28" fill="#c9a227"/></g>' +
        '<text x="210" y="80" class="lb">' + fmt(R) + '</text>' +
        '<g transform="translate(360 160)"><circle r="46" fill="' + L[2] + '" opacity="' + (glow * .45).toFixed(2) + '" class="halo"/><path d="M-18 -30h36v26a18 18 0 0 1-36 0z" fill="' + L[2] + '" opacity="' + (.35 + glow * .65).toFixed(2) + '" stroke="#0003"/><path d="M-10 18v14M10 18v14" stroke="#888" stroke-width="3"/>' +
        (st[2] === 'burn' ? '<g class="smoke"><circle cx="-6" cy="-40" r="8"/><circle cx="6" cy="-56" r="10"/><circle cx="-2" cy="-74" r="12"/></g>' : '') + '</g>' +
        '<text x="300" y="250" class="lb">' + L[0] + ' LED</text></svg>';
      $('#o-r', box).textContent = fmt(R); $('#o-i', box).textContent = (Math.round(I * 10) / 10) + ' mA'; $('#o-vf', box).textContent = L[1] + ' V';
      const so = $('#o-st', box); so.textContent = st[0]; so.className = 'st-' + st[2];
      const best = s.v > L[1] ? Math.round((s.v - L[1]) / .015) : 0;
      $('#o-f', box).innerHTML = st[1] + '<br>I = (U − U<sub>LED</sub>) / R = (' + s.v + ' − ' + L[1] + ') / ' + R + ' = <b>' + (Math.round(I * 10) / 10) + ' mA</b>' + (best ? '<br>15 mA uchun: R = (' + s.v + ' − ' + L[1] + ') / 0.015 ≈ <b>' + best + ' Ω</b>' : '');
      $$('[data-v]', box).forEach(x => x.classList.toggle('on', +x.dataset.v === s.v)); $$('[data-l]', box).forEach(x => x.classList.toggle('on', +x.dataset.l === s.led));
      return st[2];
    }
    let prev = '';
    const upd = () => { const k = draw(); if (k !== prev) { if (k === 'ok' && prev) win(); if (k === 'burn') bad(); prev = k; } };
    box.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.v) s.v = +b.dataset.v; if (b.dataset.l) s.led = +b.dataset.l; upd(); });
    rr.oninput = () => { s.ri = +rr.value; upd(); };
    upd();
  }

  /* ---- 5. Chiziq kuzatuvchi: ikki holat, P va PD ---- */
  function labLine(box) {
    const W = 760, H = 430, TW = 22;
    const TRACKS = [
      { t: 'Oval', f: t => [380 + 280 * Math.cos(t), 215 + 150 * Math.sin(t)] },
      { t: 'To\'lqin', f: t => [380 + 290 * Math.cos(t) + 30 * Math.cos(3 * t), 215 + 140 * Math.sin(t) + 42 * Math.sin(4 * t)] },
      { t: 'Sakkiz', f: t => [380 + 300 * Math.sin(t), 215 + 160 * Math.sin(t) * Math.cos(t) * 1.6] }
    ];
    const MODES = { bang: 'Ikki sensor: agar, unda', p: 'P-regulyator', pd: 'PD-regulyator' };
    const s = { tr: 1, mode: 'p', v: 120, kp: .06, kd: .006, run: false };
    box.innerHTML = '<div class="ro-lh"><div><h3>Chiziq kuzatuvchi robot</h3><p class="muted">Robot ikki rang sensori bilan qora chiziqni ko\'radi. Algoritmni va koeffitsientlarni tanlang: eng tez va silliq aylanani kim qiladi?</p></div><div class="ro-score" id="l-best"></div></div>' +
      '<div class="ro-line"><div class="ro-cv"><canvas id="l-cv" aria-label="Chiziq kuzatuvchi robot simulyatori"></canvas><div class="ro-hud" id="l-hud"></div></div><div class="ro-ctl">' +
      '<div class="ro-seg"><span>Trassa</span>' + TRACKS.map((T, i) => '<button data-t="' + i + '">' + e(T.t) + '</button>').join('') + '</div>' +
      '<div class="ro-seg"><span>Algoritm</span>' + Object.keys(MODES).map(k => '<button data-m="' + k + '">' + MODES[k] + '</button>').join('') + '</div>' +
      '<label>Tezlik: <b id="l-vv"></b><input type="range" min="40" max="260" step="10" id="l-v"></label>' +
      '<label class="kp">Kp (xatoga javob): <b id="l-kpv"></b><input type="range" min="0" max="0.2" step="0.005" id="l-kp"></label>' +
      '<label class="kd">Kd (tebranishni so\'ndirish): <b id="l-kdv"></b><input type="range" min="0" max="0.03" step="0.001" id="l-kd"></label>' +
      '<div class="acts"><button class="btn pri" id="l-go">▶ Boshlash</button><button class="btn" id="l-rs">↺ Qayta</button></div>' +
      '<pre class="ro-code" id="l-code"></pre></div></div>';
    const cv = $('#l-cv', box), cx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cx.scale(dpr, dpr);
    const ids = ['v', 'kp', 'kd']; ids.forEach(k => { $('#l-' + k, box).value = s[k]; });
    let P = [], bot, trail, lapT, laps, best = ls('km-robo-line') || {}, off, raf3 = 0, last = 0, acc = 0, eprev = 0, lastTurn = 0, flash = 0;
    function build() {
      const N = 900, T = TRACKS[s.tr]; P = [];
      for (let i = 0; i < N; i++) P.push(T.f(i / N * Math.PI * 2));
      reset();
    }
    function reset() {
      const a = P[0], b = P[3];
      bot = { x: a[0], y: a[1], th: Math.atan2(b[1] - a[1], b[0] - a[0]), idx: 0, prog: 0 };
      trail = []; lapT = 0; laps = 0; off = false; eprev = 0; lastTurn = 0; acc = 0;
    }
    function nearest(x, y, hint) {
      let bi = 0, bd = 1e9; const N = P.length;
      const scan = (from, to) => { for (let k = from; k < to; k++) { const i = (k + N) % N, dx = P[i][0] - x, dy = P[i][1] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } } };
      if (hint == null) scan(0, N); else scan(hint - 60, hint + 60);
      const a = P[bi], b = P[(bi + 1) % N], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      const cr = (tx * (y - a[1]) - ty * (x - a[0])) / tl;
      return { i: bi, d: Math.sqrt(bd), e: cr };
    }
    function sensors() {
      const fx = bot.x + Math.cos(bot.th) * 20, fy = bot.y + Math.sin(bot.th) * 20, nx = -Math.sin(bot.th), ny = Math.cos(bot.th);
      const L = [fx - nx * 8, fy - ny * 8], Rr = [fx + nx * 8, fy + ny * 8];
      const nf = nearest(fx, fy, bot.idx), nl = nearest(L[0], L[1], bot.idx), nr = nearest(Rr[0], Rr[1], bot.idx);
      return { f: [fx, fy], L, R: Rr, e: nf.e, d: nf.d, l: nl.d < TW / 2, r: nr.d < TW / 2, i: nf.i };
    }
    function step(dt) {
      const S = sensors(); let w = 0;
      if (s.mode === 'bang') { w = S.l && !S.r ? -2.6 : S.r && !S.l ? 2.6 : (!S.l && !S.r ? lastTurn : 0); if (w) lastTurn = w; }
      else { const der = (S.e - eprev) / dt; w = s.kp * S.e * 10 + (s.mode === 'pd' ? s.kd * der * 10 : 0); w = Math.max(-6, Math.min(6, w)); }
      eprev = S.e;
      bot.th += w * dt; bot.x += Math.cos(bot.th) * s.v * dt; bot.y += Math.sin(bot.th) * s.v * dt;
      const n = nearest(bot.x, bot.y, bot.idx), N = P.length;
      let di = n.i - bot.idx; if (di > N / 2) di -= N; if (di < -N / 2) di += N;
      bot.prog += di; bot.idx = n.i; lapT += dt;
      if (bot.prog >= N) {
        bot.prog -= N; laps++;
        const k = s.tr + '', t = Math.round(lapT * 100) / 100;
        if (!best[k] || t < best[k]) { best[k] = t; ls('km-robo-line', best); flash = 1.5; win(); } else tone([[700, 0, .15]]);
        hud.lap = t; lapT = 0;
      }
      if (n.d > 46) { off = true; s.run = false; bad(); btn(); }
      trail.push([bot.x, bot.y, Math.min(1, Math.abs(S.e) / 14)]); if (trail.length > 700) trail.shift();
      hud.e = S.e; hud.w = w; hud.l = S.l; hud.r = S.r;
    }
    const hud = { e: 0, w: 0, l: false, r: false, lap: 0 };
    function draw() {
      const dark = document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && document.documentElement.dataset.theme !== 'eye' && matchMedia('(prefers-color-scheme: dark)').matches);
      cx.fillStyle = dark ? '#16241f' : '#f4f1e6'; cx.fillRect(0, 0, W, H);
      cx.strokeStyle = dark ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.04)'; cx.lineWidth = 1;
      for (let x = 0; x < W; x += 38) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
      for (let y = 0; y < H; y += 38) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
      cx.beginPath(); P.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath();
      cx.lineWidth = TW; cx.strokeStyle = dark ? '#e8e8e8' : '#111'; cx.lineJoin = 'round'; cx.stroke();
      const a = P[0], b = P[4], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      cx.save(); cx.translate(a[0], a[1]); cx.rotate(ang); for (let k = -2; k < 2; k++) for (let j = 0; j < 2; j++) { cx.fillStyle = (k + j) % 2 ? '#fff' : '#e8590c'; cx.fillRect(j * 6 - 6, k * 7, 6, 7); } cx.restore();
      for (let i = 1; i < trail.length; i++) { const t = trail[i], q = trail[i - 1]; cx.strokeStyle = 'hsla(' + (140 - t[2] * 140) + ',85%,50%,.85)'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(q[0], q[1]); cx.lineTo(t[0], t[1]); cx.stroke(); }
      const S = sensors();
      cx.save(); cx.translate(bot.x, bot.y); cx.rotate(bot.th);
      cx.fillStyle = '#0c2b23'; cx.fillRect(-12, -17, 12, 6); cx.fillRect(-12, 11, 12, 6);
      cx.fillStyle = '#10b981'; cx.beginPath(); cx.roundRect ? cx.roundRect(-16, -12, 36, 24, 7) : cx.rect(-16, -12, 36, 24); cx.fill();
      cx.fillStyle = '#0c2b23'; cx.fillRect(16, -10, 6, 20);
      cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(2, -5, 3.2, 0, 7); cx.arc(2, 5, 3.2, 0, 7); cx.fill();
      cx.restore();
      [[S.L, S.l], [S.R, S.r]].forEach(([p, on]) => { cx.beginPath(); cx.arc(p[0], p[1], 5, 0, 7); cx.fillStyle = on ? '#ff3b30' : '#ffc83d'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#0c2b23'; cx.stroke(); });
      if (off) { cx.fillStyle = 'rgba(180,35,24,.85)'; cx.fillRect(W / 2 - 170, H / 2 - 30, 340, 60); cx.fillStyle = '#fff'; cx.font = '700 20px Manrope,system-ui'; cx.textAlign = 'center'; cx.fillText('Robot trassadan chiqib ketdi!', W / 2, H / 2 + 7); cx.textAlign = 'left'; }
      if (flash > 0) { cx.fillStyle = 'rgba(16,185,129,' + Math.min(.9, flash) + ')'; cx.fillRect(W / 2 - 140, 18, 280, 44); cx.fillStyle = '#fff'; cx.font = '700 18px Manrope,system-ui'; cx.textAlign = 'center'; cx.fillText('Yangi rekord! ' + best[s.tr] + ' s', W / 2, 46); cx.textAlign = 'left'; }
    }
    function frame(t) {
      const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
      if (s.run) { acc += dt; const h = 1 / 240; while (acc >= h && s.run) { step(h); acc -= h; } }
      if (flash > 0) flash -= dt;
      draw(); txt(); raf3 = requestAnimationFrame(frame);
    }
    function txt() {
      $('#l-hud', box).innerHTML = '<span>Xato: <b>' + hud.e.toFixed(1) + ' px</b></span><span>Burilish: <b>' + hud.w.toFixed(2) + '</b></span><span>Sensorlar: <b class="' + (hud.l ? 'on' : '') + '">C</b> <b class="' + (hud.r ? 'on' : '') + '">O\'</b></span><span>Aylana: <b>' + lapT.toFixed(1) + ' s</b></span><span>Aylanalar: <b>' + laps + '</b></span>';
      $('#l-best', box).textContent = best[s.tr] ? 'Rekord: ' + best[s.tr] + ' s' : 'Rekord yo\'q';
    }
    function code() {
      const c = s.mode === 'bang'
        ? 'takrorla:\n  agar chap_sensor == QORA:\n      chapga bur\n  aks holda agar o\'ng_sensor == QORA:\n      o\'ngga bur\n  aks holda:\n      to\'g\'ri yur'
        : 'takrorla:\n  xato = chiziqdan_chetlanish()\n' + (s.mode === 'pd' ? '  farq = xato - oldingi_xato\n  burilish = ' + s.kp + ' × xato + ' + s.kd + ' × farq\n  oldingi_xato = xato' : '  burilish = ' + s.kp + ' × xato') + '\n  motorlar(tezlik=' + s.v + ', burilish)';
      $('#l-code', box).textContent = c;
    }
    function btn() { $('#l-go', box).textContent = s.run ? '⏸ To\'xtatish' : '▶ Boshlash'; }
    function sync() {
      $('#l-vv', box).textContent = s.v; $('#l-kpv', box).textContent = s.kp; $('#l-kdv', box).textContent = s.kd;
      $$('[data-t]', box).forEach(b => b.classList.toggle('on', +b.dataset.t === s.tr)); $$('[data-m]', box).forEach(b => b.classList.toggle('on', b.dataset.m === s.mode));
      box.querySelector('.kp').hidden = s.mode === 'bang'; box.querySelector('.kd').hidden = s.mode !== 'pd'; code();
    }
    box.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.t) { s.tr = +b.dataset.t; s.run = false; build(); }
      else if (b.dataset.m) { s.mode = b.dataset.m; reset(); }
      else if (b.id === 'l-go') { if (off) reset(); s.run = !s.run; }
      else if (b.id === 'l-rs') { s.run = false; reset(); }
      sync(); btn();
    });
    ids.forEach(k => $('#l-' + k, box).oninput = ev => { s[k] = +ev.target.value; sync(); });
    build(); sync(); btn(); raf3 = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf3);
  }
})();
