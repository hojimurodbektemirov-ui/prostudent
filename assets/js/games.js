/* O'yinlar bo'limi: informatika faniga doir o'yinlar (sinflar bo'yicha), bosqichlar, yulduzlar.
   O'yin qo'shish: KM.games.add({ id, t, d, band: 'b'|'o'|'y', skill, ic, c1, c2, levels, how(lv), play(host, lv, api) })
   play() ichida: api.ok(el) to'g'ri, api.miss(el) xato, api.step(i, n) jarayon, api.say(matn), api.done() bosqich tugadi.
   KM.games.public = false: test rejimi, faqat admin va o'qituvchilar ko'radi. */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const G = [];
  const BANDS = { b: ['1–4-sinf', 'Boshlang\'ich sinflar'], o: ['5–7-sinf', 'O\'rta sinflar'], y: ['8–11-sinf', 'Yuqori sinflar'] };
  const bandOf = g => g.gr ? g.gr + '-sinf' : BANDS[g.band][0];
  const st = () => KM.store, S = () => KM.store.s;
  const prog = id => { const g = S().games = S().games || {}; return g[id] = g[id] || {}; };
  const starsOf = g => Object.values(prog(g.id)).reduce((a, b) => a + (+b || 0), 0);
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } };

  /* ---------- yordamchilar ---------- */
  const U = {
    shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    pick(a, n) { return U.shuffle(a).slice(0, n); },
    rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    esc: e
  };

  /* ---------- tovush (WebAudio, fayl kerak emas) ---------- */
  let AC = null;
  const muted = () => ls('km-g-mute') === '1';
  function tone(seq) {
    if (muted()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const t0 = AC.currentTime;
      seq.forEach(([f, d, at, type, vol]) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + at); g.gain.exponentialRampToValueAtTime(vol || 0.16, t0 + at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
        o.connect(g).connect(AC.destination); o.start(t0 + at); o.stop(t0 + at + d + 0.03);
      });
    } catch (x) {}
  }
  const SND = {
    ok: () => tone([[660, .11, 0], [990, .16, .09]]),
    miss: () => tone([[196, .2, 0, 'triangle', .2], [150, .22, .08, 'triangle', .18]]),
    tap: () => tone([[520, .05, 0, 'sine', .08]]),
    win: () => tone([[523, .14, 0], [659, .14, .11], [784, .14, .22], [1047, .32, .33]])
  };
  /* ---------- ovozli topshiriq (brauzerda o'zbekcha ovoz bo'lsa) ---------- */
  let VOICE = null;
  if ('speechSynthesis' in window) { const pick = () => { VOICE = speechSynthesis.getVoices().find(v => /^uz/i.test(v.lang)) || null; }; pick(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pick); }
  const speak = t => { if (!VOICE || muted()) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g, '')); u.voice = VOICE; u.lang = VOICE.lang; u.rate = .95; speechSynthesis.speak(u); } catch (x) {} };

  const canSee = () => KM.games.public || KM.isStaff();
  const unlocked = (g, k) => KM.isStaff() || k === 1 || !!prog(g.id)[k - 1];
  const card = g => { const s = starsOf(g), mx = g.levels * 3; return '<a class="gm-card-l" href="#' + (g.sec || 'oyinlar') + '-' + g.id + '" style="--g1:' + g.c1 + ';--g2:' + g.c2 + '"><span class="gm-art" aria-hidden="true"><span>' + g.ic + '</span></span><span class="gm-meta"><span class="gm-tag">' + bandOf(g) + ' · ' + e(g.skill) + '</span><b>' + e(g.t) + '</b><span class="gm-d">' + e(g.d) + '</span><span class="gm-st"><span class="gm-bar"><i style="width:' + Math.round(s / mx * 100) + '%"></i></span><span>★ ' + s + '/' + mx + '</span></span></span></a>'; };
  const testBar = () => KM.games.public ? '' : '<div class="gm-test" role="note"><b>TEST REJIMI</b> · Bu bo\'limni hozircha faqat adminlar va o\'qituvchilar ko\'radi. Yoqsa, o\'quvchilar uchun ochamiz.</div>';

  /* ---------- Bosh sahifa ---------- */
  function hub(app) {
    let f = ls('km-g-band') || '';
    if (f && !BANDS[f]) f = '';
    const OG = G.filter(g => !g.sec), total = OG.reduce((a, g) => a + starsOf(g), 0), max = OG.reduce((a, g) => a + g.levels * 3, 0);
    app.innerHTML = '<section class="gm-hero"><div class="wrap gm-hero-in"><div>' + testBar() + '<p class="pill-tag"><i></i>Informatika o\'yinlari</p><h1>O\'ynab o\'rganamiz!</h1><p class="lead">Kompyuter, algoritm, ikkilik sanoq, xavfsizlik va dasturlashni o\'yin orqali mustahkamlaydigan ' + OG.length + ' ta o\'yin. Har birida osondan qiyinga boradigan bosqichlar bor.</p>' +
      '<ul class="gm-chips"><li>🎯 Sinflar bo\'yicha</li><li>⭐ Har bosqichda 3 tagacha yulduz</li><li>📱 Telefonda ham ishlaydi</li><li>🔊 Tovushli</li></ul></div>' +
      '<div class="gm-hero-st"><b>★ ' + total + '</b><span>' + max + ' ta yulduzdan</span></div></div></section>' +
      '<section class="band"><div class="wrap"><div class="gm-filter" role="tablist" aria-label="Sinflar">' + [['', 'Hammasi']].concat(Object.entries(BANDS).map(([k, v]) => [k, v[0]])).map(([k, t]) => '<button role="tab" class="st-tab' + (f === k ? ' on' : '') + '" data-b="' + k + '" aria-selected="' + (f === k) + '">' + t + '</button>').join('') + '</div>' +
      Object.entries(BANDS).filter(([k]) => !f || f === k).map(([k, v]) => { const gs = OG.filter(g => g.band === k); return gs.length ? '<div class="gm-sec"><h2>' + v[1] + ' <span>' + v[0] + '</span></h2><div class="gm-grid">' + gs.map(card).join('') + '</div></div>' : ''; }).join('') +
      '</div></section>';
    $$('.gm-filter [data-b]').forEach(b => b.onclick = () => { ls('km-g-band', b.dataset.b); hub(app); });
  }

  /* ---------- O'yin sahifasi ---------- */
  let stop = null;
  function page(app, id, lv0) {
    const g = G.find(x => x.id === id); if (!g) return KM.notFound();
    const P = prog(g.id), base = g.sec || 'savodxonlik', baseT = KM.games.secName[g.sec] || 'Savodxonlik';
    let lv = lv0 && lv0 <= g.levels && unlocked(g, lv0) ? lv0 : (() => { for (let k = 1; k <= g.levels; k++) if (!P[k]) return unlocked(g, k) ? k : 1; return 1; })();
    app.innerHTML = '<section class="gm-top" style="--g1:' + g.c1 + ';--g2:' + g.c2 + '"><div class="wrap gm-top-in"><a class="back" href="#' + base + '">← ' + e(baseT) + '</a><div class="gm-title"><span class="gm-art sm" aria-hidden="true"><span>' + g.ic + '</span></span><div><h1>' + e(g.t) + '</h1><p>' + bandOf(g) + ' · ' + e(g.skill) + '</p></div></div>' +
      '<button class="gm-mute" id="gmute" aria-pressed="' + muted() + '" title="Tovush">' + (muted() ? '🔇' : '🔊') + '</button></div></section>' +
      '<section class="band gm-band"><div class="wrap gm-wrap">' + testBar() + '<div class="gm-lv" role="tablist" aria-label="Bosqichlar"></div>' +
      '<div class="gm-box"><div class="gm-how"><p id="gmsay" aria-live="polite"></p>' + (VOICE ? '<button class="gm-voice" id="gmvoice" title="Ovoz bilan eshitish">🔈</button>' : '') + '</div>' +
      '<div class="gm-prog"><span class="gm-bar"><i id="gmbar"></i></span><span id="gmstep"></span><span class="gm-miss" id="gmmiss"></span></div><div class="gm-stage" id="gmstage"></div><div class="gm-res" id="gmres" hidden></div></div></div></section>';
    const pills = () => { $('.gm-lv').innerHTML = Array.from({ length: g.levels }, (_, i) => { const k = i + 1, s = P[k] || 0, u = unlocked(g, k); return '<button role="tab" class="gm-pill' + (k === lv ? ' on' : '') + (s ? ' done' : '') + '" data-lv="' + k + '"' + (u ? '' : ' disabled title="Avvalgi bosqichni o\'ting"') + ' aria-selected="' + (k === lv) + '"><b>' + (u ? k : '🔒') + '</b><span>' + '★'.repeat(s) + '<em>' + '★'.repeat(3 - s) + '</em></span></button>'; }).join(''); };
    $('.gm-lv').onclick = ev => { const b = ev.target.closest('[data-lv]'); if (b && !b.disabled) { lv = +b.dataset.lv; run(); } };
    $('#gmute').onclick = () => { ls('km-g-mute', muted() ? '0' : '1'); $('#gmute').textContent = muted() ? '🔇' : '🔊'; $('#gmute').setAttribute('aria-pressed', muted()); if (muted() && 'speechSynthesis' in window) speechSynthesis.cancel(); };
    if ($('#gmvoice')) $('#gmvoice').onclick = () => speak($('#gmsay').textContent);
    function run() {
      if (KM.store.act) KM.store.act('oyin', g.id, String(lv));
      if (stop) { try { stop(); } catch (x) {} stop = null; }
      pills();
      /* Har safar yangi sahna: oldingi bosqichdan qolgan taymerlar yangi o'yinga tegmasin */
      const old = $('#gmstage'), stage = old.cloneNode(false), res = $('#gmres'); old.replaceWith(stage); res.hidden = true; res.innerHTML = ''; stage.className = 'gm-stage gm-' + g.id;
      let misses = 0, finished = false;
      const upd = () => { $('#gmmiss').textContent = misses ? 'Xato: ' + misses : ''; };
      const flash = (el, cls) => { if (!el || !el.classList) return; el.classList.remove('gm-ok', 'gm-bad'); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), 650); };
      const api = {
        lv, n: g.levels, u: U,
        ok(el) { if (!stage.isConnected) return; SND.ok(); flash(el, 'gm-ok'); },
        miss(el) { if (!stage.isConnected) return; misses++; upd(); SND.miss(); flash(el, 'gm-bad'); },
        tap() { SND.tap(); },
        get misses() { return misses; },
        step(i, n) { if (!stage.isConnected) return; $('#gmbar').style.width = Math.round(i / n * 100) + '%'; $('#gmstep').textContent = i + ' / ' + n; },
        say(t, voice) { if (!stage.isConnected) return; $('#gmsay').innerHTML = t; if (voice) speak($('#gmsay').textContent); },
        done(stars) {
          if (finished || !stage.isConnected) return; finished = true;
          const s = stars || (misses === 0 ? 3 : misses <= 2 ? 2 : 1);
          if (!P[lv] || s > P[lv]) { P[lv] = s; st().save(); }
          SND.win(); pills();
          const last = lv >= g.levels, msg = s === 3 ? 'Ajoyib! Xatosiz!' : s === 2 ? 'Zo\'r natija!' : 'Uddaladingiz!';
          res.innerHTML = '<div class="gm-res-in"><div class="gm-stars" aria-label="' + s + ' yulduz">' + [1, 2, 3].map(k => '<span class="' + (k <= s ? 'on' : '') + '" style="animation-delay:' + (k * .15) + 's">★</span>').join('') + '</div><h2>' + msg + '</h2><p>' + lv + '-bosqich tugadi' + (misses ? ' · xatolar: ' + misses : '') + '</p><div class="acts"><button class="btn" id="gagain">↻ Qayta o\'ynash</button>' + (last ? '<a class="btn pri" href="#' + base + (g.sec ? '' : '-oyinlar') + '">' + (g.sec ? 'Boshqa amaliyotlar' : 'Boshqa o\'yinlar') + ' →</a>' : '<button class="btn pri" id="gnext">Keyingi bosqich →</button>') + '</div></div>' + (s === 3 && !matchMedia('(prefers-reduced-motion: reduce)').matches ? confetti() : '');
          res.hidden = false;
          $('#gagain').onclick = run;
          if ($('#gnext')) { $('#gnext').onclick = () => { lv++; run(); }; $('#gnext').focus(); }
        }
      };
      api.step(0, 1); $('#gmstep').textContent = ''; upd();
      api.say(typeof g.how === 'function' ? g.how(lv) : g.how, g.band === 'b');
      try { stop = g.play(stage, lv, api) || null; } catch (x) { stage.innerHTML = '<p class="muted">O\'yinni ochishda xato: ' + e(x.message) + '</p>'; }
    }
    run();
    KM.onLeave(() => { if (stop) { try { stop(); } catch (x) {} stop = null; } if ('speechSynthesis' in window) speechSynthesis.cancel(); });
  }
  const confetti = () => '<div class="gm-conf" aria-hidden="true">' + Array.from({ length: 36 }, (_, i) => '<i style="--x:' + U.rint(-50, 50) + 'vw;--r:' + U.rint(-540, 540) + 'deg;--d:' + (0.9 + Math.random() * 0.9).toFixed(2) + 's;left:' + U.rint(5, 95) + '%;background:' + ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#6a4ce2'][i % 6] + '"></i>').join('') + '</div>';

  function route(h, app) {
    if (!canSee()) { location.hash = 'bosh'; return; }
    const m = /^oyinlar-([a-z0-9]+)(?:-(\d+))?$/.exec(h);
    if (m) page(app, m[1], m[2] ? +m[2] : 0); else hub(app);
  }

  KM.games = { public: true, add: g => G.push(g), list: G, route, canSee, U, SND, page, card, starsOf, BANDS, secName: {} };
})();
