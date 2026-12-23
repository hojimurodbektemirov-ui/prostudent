/* Jonli viktorina maydoni: kutish zali, savol, natija, reyting, shohsupa, hisobot.
   Boshlovchi ekrani proyektorga, o'yinchi ekrani telefon yoki kompyuterga mo'ljallangan.
   Server: supabase/v15_viktorina.sql va v16_viktorina.sql. U o'rnatilmagan bo'lsa (state.v yo'q) asosiy o'yin ishlaydi, unga bog'liq sozlamalar o'chiq turadi. */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const Q = () => KM.api.quiz, LET = ['A', 'B', 'C', 'D'];
  const isStaff = () => ['admin', 'teacher'].includes(KM.session.user.role), noXP = () => KM.session.user.role !== 'student';
  const site = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const REACT = ['👏', '🔥', '😂', '😮', '❤️', '💪'];
  const AVA = ['🦁', '🐯', '🦊', '🐼', '🐨', '🐸', '🐵', '🦄', '🐲', '🦅', '🦉', '🐧', '🐬', '🐙', '🦖', '🐢', '🐝', '🦋', '🐱', '🐶', '🐰', '🐺', '🤖', '👾', '👻', '🚀', '⚡', '🌟'];
  const TEAMS = [['Burgutlar', '#2f6bff'], ['Yo\'lbarslar', '#e8590c'], ['Bo\'rilar', '#7c5cff'], ['Lochinlar', '#0f9d7a']];
  const POW = { half: ['50/50', 'Ikkita xato javobni olib tashlaydi'], x2: ['Ball x2', 'To\'g\'ri javob balli ikki barobar'], shield: ['Qalqon', 'Xato qilsangiz ham ketma-ketlik saqlanadi'] };
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const isHero = p => !!KM.hero.parse(p.av) || !AVA.includes(p.av);
  const heroOf = p => KM.hero.parse(p.av) ? p.av : KM.hero.seed(p.name);
  const avOf = p => AVA.includes(p.av) ? p.av : AVA[hash(p.name) % AVA.length];
  const calm = () => (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || (KM.theme && KM.theme.get() === 'eye');
  const toast = t => { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'alert'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); };

  /* ---------- Shu qurilmada saqlanadigan sozlamalar: keyingi o'yinda ham shunday qoladi ---------- */
  const PK = 'km-arena', DEF = { theme: 'tun', music: 'ipak', vol: 60, fx: true, contrast: false, autoplay: false, reactions: true, shuffle_q: false, shuffle_a: true, unlimited: false, powers: true, teams: 0, limit: 0 };
  const THEMES = [['tun', 'Tungi madrasa'], ['bahor', 'Navro\'z bog\'i'], ['shafaq', 'Registon shafag\'i'], ['koinot', 'Koinot']];
  const SERVER = ['reactions', 'shuffle_q', 'shuffle_a', 'unlimited', 'powers', 'teams', 'limit'];
  const pref = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(PK) || '{}')); } catch (x) { return Object.assign({}, DEF); } })();
  const savePref = () => { try { localStorage.setItem(PK, JSON.stringify(pref)); } catch (x) {} };

  /* ---------- Ovoz: musiqa va effektlar shu yerda sintez qilinadi, audio fayl yuklanmaydi ---------- */
  const TRACKS = {
    /* n: nom, b: temp, l: kuy, s: bas (yarim tonlar, null — pauza), d: past zarb, t: yuqori zarb. 16 qadam x 2 */
    ipak: { n: 'Ipak yo\'li', b: 108, w: 'triangle', l: [0, null, 1, 4, null, 5, 4, 1, 0, null, null, 1, 4, 5, 7, null, 8, null, 7, 5, null, 4, 5, 7, 5, 4, 1, null, 0, null, null, null], s: [0, null, null, 0, null, null, 0, null, 0, null, null, 0, null, null, 7, null, 5, null, null, 5, null, null, 5, null, 0, null, null, 0, null, null, 0, null], d: 'x..x..x.x..x..x.', t: '..x..x.x..x..xxx' },
    raketa: { n: 'Raketa', b: 128, w: 'square', l: [0, 7, 12, 7, 3, 7, 12, 15, 0, 7, 12, 7, 3, 7, 10, 7, -4, 3, 8, 3, 0, 3, 8, 12, -2, 5, 10, 5, 2, 5, 10, 14], s: [0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 0, null, -4, null, -4, null, -4, null, -4, null, -2, null, -2, null, -2, null, -2, null], d: 'x...x...x...x...', t: '..x...x...x...xx' },
    qish: { n: 'Qish oqshomi', b: 84, w: 'sine', l: [12, null, null, 7, null, null, 9, null, 5, null, null, 9, null, 7, null, null, 4, null, null, 7, null, null, 12, null, 11, null, null, 7, null, null, null, null], s: [0, null, null, null, 7, null, null, null, 5, null, null, null, 0, null, null, null, 0, null, null, null, 7, null, null, null, 7, null, null, null, 7, null, null, null], d: 'x.......x.......', t: '................' }
  };
  const THINK = { b: 104, w: 'triangle', l: [0, null, null, null, 3, null, null, null, 2, null, null, null, 3, null, 2, null, 0, null, null, null, -2, null, null, null, -4, null, null, null, -2, null, null, null], s: [0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 0, null, -4, null, -4, null, -4, null, -4, null, -5, null, -5, null, -5, null, -5, null], d: 'x.......x.......', t: '....x.......x...' };
  const snd = (() => {
    let ac = null, out = null, mus = null, timer = null, step = 0, at = 0, cur = null, noise = null;
    const ready = () => {
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; ac = new C(); out = ac.createGain(); out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; mus.connect(out); level();
        noise = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
      return true;
    };
    const level = () => { if (out) out.gain.value = Math.pow(pref.vol / 100, 1.6) * .9; };
    const tone = (f, t, len, g, w, dst, to) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = w || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a); a.connect(dst || out); o.start(t); o.stop(t + len + .03); };
    const tak = (t, g) => { const s = ac.createBufferSource(), a = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 5200; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + .06); s.connect(f); f.connect(a); a.connect(mus); s.start(t); s.stop(t + .08); };
    const hz = n => 220 * Math.pow(2, n / 12);
    const pump = () => {
      if (!cur || ac.state !== 'running') { at = ac.currentTime + .05; return; }
      const T = cur, dt = 60 / T.b / 2; if (at < ac.currentTime) at = ac.currentTime + .05;
      while (at < ac.currentTime + .3) {
        const i = step % 32, l = T.l[i], b = T.s[i], k = i % 16;
        if (l != null) tone(hz(l + 12), at, dt * 1.7, T.w === 'square' ? .05 : .14, T.w, mus);
        if (b != null) tone(hz(b - 12), at, dt * 1.5, .22, 'triangle', mus);
        if (T.d[k] === 'x') tone(130, at, .16, .4, 'sine', mus, 48);
        if (T.t[k] === 'x') tak(at, .11);
        step++; at += dt;
      }
    };
    const FX = {
      join: t => { tone(523, t, .1, .2, 'triangle'); tone(784, t + .07, .14, .2, 'triangle'); },
      go: t => [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .08, .2, .22, 'triangle')),
      tick: t => tone(980, t, .06, .2, 'square'),
      gong: t => { tone(196, t, 1.3, .4, 'sine'); tone(294, t, 1, .18, 'sine'); tone(523, t, .5, .1, 'triangle'); },
      right: t => [659, 784, 1047].forEach((f, i) => tone(f, t + i * .09, .25, .24, 'triangle')),
      wrong: t => { tone(233, t, .22, .2, 'sawtooth', null, 175); tone(175, t + .18, .32, .18, 'sawtooth', null, 110); },
      tap: t => tone(620, t, .07, .18, 'triangle'),
      drum: t => { for (let i = 0; i < 26; i++) tone(120, t + i * .1, .09, .1 + i * .008, 'triangle', null, 70); },
      win: t => { [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => tone(f, t + [0, .13, .26, .39, .62, .85, .98, 1.12][i], i === 7 ? 1.1 : .22, .24, 'triangle')); tone(131, t + 1.12, 1.2, .3, 'triangle'); }
    };
    return {
      ready, level,
      play(k) { const T = k === 'think' ? (pref.music === 'off' ? null : THINK) : TRACKS[k] || null; if (T === cur) return; cur = T; step = 0; clearInterval(timer); if (!T || !ready()) return; at = ac.currentTime + .08; pump(); timer = setInterval(pump, 100); },
      stop() { cur = null; clearInterval(timer); },
      fx(k) { if (!pref.fx || !ready() || ac.state !== 'running') return; FX[k](ac.currentTime + .01); },
      close() { cur = null; clearInterval(timer); if (ac) { ac.close().catch(() => {}); ac = null; } }
    };
  })();

  /* ---------- Realtime: Supabase broadcast kanali. Xabar turi k: 's' — bosqich o'zgardi (hamma yangilaydi),
     'a' — o'yinchi kirdi yoki javob berdi (faqat boshlovchi yangilaydi), 'r' — reaksiya. Ulanmasa, har soniyada oddiy so'rov ishlaydi. ---------- */
  function realtime(gid, onMsg) {
    const c = KM.config || {}, topic = 'realtime:zis-game-' + gid, R = { ok: false, send() {}, close() {} };
    if (KM.api.mode !== 'supabase') {
      if (!window.BroadcastChannel) return R;
      const ch = new BroadcastChannel(topic); ch.onmessage = ev => onMsg(ev.data || {});
      R.send = p => ch.postMessage(p); R.close = () => ch.close(); return R;
    }
    if (!window.WebSocket) return R;
    const url = String(c.supabaseUrl).trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '').replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(c.supabaseKey) + '&vsn=1.0.0';
    let ws, ref = 0, hb = null, closed = false, retry = 0;
    const send = (event, payload, t) => { try { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t || topic, event, payload, ref: String(++ref), join_ref: '1' })); } catch (x) {} };
    function open() {
      try { ws = new WebSocket(url); } catch (x) { return; }
      ws.onopen = () => { send('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, postgres_changes: [], private: false } }); hb = setInterval(() => send('heartbeat', {}, 'phoenix'), 25000); };
      ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (x) { return; } if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && m.payload && m.payload.status === 'ok' && !R.ok) { R.ok = true; retry = 0; onMsg({ k: 's' }); }
        else if (m.event === 'broadcast') onMsg((m.payload && m.payload.payload) || {}); };
      ws.onclose = () => { R.ok = false; clearInterval(hb); if (!closed && retry < 8) setTimeout(open, 1000 * ++retry); };
      ws.onerror = () => {};
    }
    R.send = p => send('broadcast', { type: 'broadcast', event: 'tick', payload: p });
    R.close = () => { closed = true; clearInterval(hb); try { ws && ws.close(); } catch (x) {} };
    open();
    return R;
  }

  /* ---------- Chizmalar ---------- */
  const IC = {
    music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>', mute: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>',
    set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', open: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    half: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17"/>', x2: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>', shield: '<path d="M12 3.5 19 6v6c0 4.4-3 7-7 8.5C8 19 5 16.4 5 12V6z"/>'
  };
  const ic = k => '<svg class="ar-ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  /* Maydon: tungi madrasa hovlisi. Peshtoq (uchli ravoq) shohsupada ham takrorlanadi. */
  const arch = (x, y, w, h) => { const r = w / 2, s = y - h; return 'M' + x + ' ' + y + 'V' + (s + r * 1.15) + 'C' + x + ' ' + (s + r * .45) + ' ' + (x + r * .55) + ' ' + (s + r * .2) + ' ' + (x + r) + ' ' + s + 'C' + (x + w - r * .55) + ' ' + (s + r * .2) + ' ' + (x + w) + ' ' + (s + r * .45) + ' ' + (x + w) + ' ' + (s + r * 1.15) + 'V' + y + 'z'; };
  const SCENE = (() => {
    const tower = (x, h) => '<path class="b1" d="M' + (x - 15) + ' 700 L' + (x - 10) + ' ' + (700 - h) + 'h20L' + (x + 15) + ' 700z"/><path class="b2" d="M' + (x - 16) + ' ' + (700 - h) + 'h32l-4-14h-24z"/><path class="dm" d="M' + (x - 11) + ' ' + (686 - h) + 'c-4-16 6-20 11-32 5 12 15 16 11 32z"/>' + [0, 1, 2, 3].map(i => '<path class="tl" d="M' + (x - 12) + ' ' + (690 - h + 40 + i * h / 4.6) + 'h24"/>').join('');
    const hall = (x, w, h) => { const g = w * .16; return '<path class="b1" d="M' + x + ' 700V' + (700 - h) + 'h' + w + 'V700z"/><path class="tl" d="M' + (x + g * .5) + ' 700V' + (700 - h + g * .5) + 'h' + (w - g) + 'V700"/><path class="b2" d="' + arch(x + g, 700, w - 2 * g, h * .84) + '"/><path class="gl" d="' + arch(x + g * 2.1, 700, w - 4.2 * g, h * .56) + '"/>'; };
    const wing = (x, n, h) => { let s = '<path class="b0" d="M' + x + ' 700V' + (700 - h) + 'h' + n * 74 + 'V700z"/>'; for (let i = 0; i < n; i++) s += '<path class="' + (i % 2 ? 'b2' : 'gl2') + '" d="' + arch(x + 14 + i * 74, 690, 46, h * .62) + '"/>'; return s; };
    const dome = (x, w) => '<path class="b1" d="M' + (x - w * .42) + ' 480h' + w * .84 + 'v40h-' + w * .84 + 'z"/><path class="dm" d="M' + (x - w * .46) + ' 482c-' + w * .16 + '-' + w * .5 + ' ' + w * .3 + '-' + w * .56 + ' ' + w * .46 + '-' + w * .86 + ' ' + w * .16 + ' ' + w * .3 + ' ' + w * .62 + ' ' + w * .36 + ' ' + w * .46 + ' ' + w * .86 + 'z"/>';
    let st = ''; for (let i = 0; i < 70; i++) st += '<circle cx="' + (hash('a' + i * 7) % 1600) + '" cy="' + (hash('b' + i * 13) % 420) + '" r="' + (1 + (i % 3) * .6) + '" opacity="' + (.35 + (i % 5) * .13) + '"/>';
    let floor = ''; for (let i = -12; i <= 12; i++) floor += '<path d="M' + (800 + i * 60) + ' 700L' + (800 + i * 210) + ' 900"/>'; [716, 738, 768, 808, 858].forEach(y => { floor += '<path d="M0 ' + y + 'H1600"/>'; });
    return '<svg class="ar-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff">' + st + '</g>' + wing(130, 5, 150) + wing(1100, 5, 150) + dome(330, 150) + dome(1270, 150) + hall(40, 210, 270) + hall(1350, 210, 270) + tower(275, 330) + tower(1325, 330) + tower(560, 400) + tower(1040, 400) + hall(600, 400, 390) + '<rect class="fl" y="700" width="1600" height="200"/><g class="fg">' + floor + '</g></svg>';
  })();
  const color = p => p.team != null && TEAMS[p.team] ? TEAMS[p.team][1] : ['#2f6bff', '#0f9d7a', '#c2410c', '#7c5cff', '#d63a40', '#0a7ea4'][hash(p.name) % 6];
  /* Kichik belgi: qahramonning boshi (eski o'yinlarda emoji) */
  const face = (p, cls) => '<span class="ar-av ' + (cls || '') + (isHero(p) ? ' h' : '') + '" style="--av:' + color(p) + '" aria-hidden="true">' + (isHero(p) ? KM.hero.svg(heroOf(p), { head: true }) : avOf(p)) + '</span>';
  /* Butun bo'y. mood: idle, jump, dance, sad */
  const body = (p, mood) => isHero(p) ? '<span class="ar-hero ' + (mood || 'idle') + '" style="--dl:-' + (hash(p.name) % 28) / 10 + 's" aria-hidden="true">' + KM.hero.svg(heroOf(p)) + '</span>' : face(p, 'huge');
  /* O'quvchi yig'gan qahramon shu qurilmada saqlanadi va keyingi o'yinga o'zi kiradi */
  const HK = () => 'km-hero-' + KM.session.user.id;
  const savedHero = () => { try { const h = localStorage.getItem(HK()); return KM.hero.parse(h) ? h : null; } catch (x) { return null; } };
  const saveHero = h => { try { localStorage.setItem(HK(), h); } catch (x) {} };
  const teamTag = i => i == null || !TEAMS[i] ? '' : '<span class="ar-team" style="--t:' + TEAMS[i][1] + '">' + e(TEAMS[i][0]) + '</span>';
  const size = (s, a, b) => s.length > b ? ' xs' : s.length > a ? ' sm' : '';

  function confetti(host, ms) {
    if (calm()) return () => {};
    const c = document.createElement('canvas'); c.className = 'ar-conf'; c.setAttribute('aria-hidden', 'true'); host.appendChild(c);
    const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, C = ['#ffc83d', '#2f6bff', '#19b5c4', '#fff', '#e8590c'];
    const P = Array.from({ length: 170 }, () => ({ x: Math.random() * W, y: -Math.random() * H, w: 6 + Math.random() * 8, v: 2 + Math.random() * 3.4, r: Math.random() * 6, d: Math.random() * .2 - .1, c: C[Math.floor(Math.random() * 5)] }));
    const t0 = performance.now(); let last = t0, id;
    (function f(t) { const k = Math.min(3, (t - last) / 16.7) || 1; last = t; x.clearRect(0, 0, W, H); let live = false;
      P.forEach(p => { p.y += p.v * k; p.x += Math.sin(p.y / 60 + p.r) * k; p.r += p.d * k; if (p.y > H) { if (t - t0 < ms) p.y = -20; else return; } live = true; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); x.restore(); });
      if (live && c.isConnected) id = requestAnimationFrame(f); else c.remove(); })(t0);
    return () => { cancelAnimationFrame(id); c.remove(); };
  }

  /* ---------- O'yin ---------- */
  function game(app, gid) {
    Q().pin(gid);
    let st = null, timer = null, tick = null, startAt = 0, deadline = 0, busy = false, again = false, dead = false, adv = false, advFrom = '', ver = 0, n = 0;
    let view = '', sub = '', subAt = 0, sentFor = -1, picked = -1, pinged = false, applied = false, lastTick = 0, rewarded = false, prev = {}, prevTop = null, noConf = null, lastReact = 0, wake = null, drawer = false;
    let myAv = null, avT = 0, part = 0, sel = 0, refused = -1, late = false; const pics = {};
    const rt = realtime(gid, m => {
      if (dead) return;
      if (m.k === 'r') { if (st && st.host && st.settings && st.settings.reactions !== false) fly(m.e, m.u); return; }
      if (m.k === 'a' && st && !st.host) return;
      poll();
    });
    const stop = () => { if (dead) return; dead = true; clearInterval(timer); clearInterval(tick); clearTimeout(avT); rt.close(); Q().unpin(); snd.close(); if (noConf) noConf(); document.removeEventListener('keydown', keys); document.removeEventListener('pointerdown', unlock); document.removeEventListener('visibilitychange', awake);
      if (wake) wake.release().catch(() => {}); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.body.classList.remove('lv-on'); };
    KM.onLeave(stop);
    document.body.classList.add('lv-on');
    app.innerHTML = '<div class="ar' + (calm() ? ' calm' : '') + '" id="ar"><div class="ar-main" id="am"><div class="ar-load"><span class="caret"></span></div></div><div class="ar-fly" id="afly" aria-hidden="true"></div><div id="adr"></div></div>';
    const unlock = () => { if (st) { snd.ready(); music(); } };
    const awake = async () => { try { if (!document.hidden && navigator.wakeLock && !dead) wake = await navigator.wakeLock.request('screen'); } catch (x) {} };
    document.addEventListener('pointerdown', unlock); document.addEventListener('visibilitychange', awake); awake();
    const S = () => (st && st.settings) || {};

    async function poll() {
      if (dead) return; if (busy || adv) { again = true; return; }
      busy = true; const v0 = ver; let ns, er;
      try { ns = await Q().state(gid); } catch (x) { er = x; }
      busy = false; if (dead) return;
      if (er) {
        /* Ushlangan token eskirgan bo'lsa (boshqa oynada chiqib ketilgan), umumiy token bilan yana bir urinib ko'riladi */
        if (er.code === 'SESSION') { if (Q().unpin()) return poll(); stop(); return KM.logout(); }
        /* Internet bir lahza uzilsa o'yin to'xtamaydi: keyingi so'rovda davom etadi */
        if (er.code === 'NET' && st) { net(true); return; }
        stop(); document.body.classList.add('lv-on'); KM.onLeave(() => document.body.classList.remove('lv-on'));
        $('#adr').innerHTML = ''; $('#am').innerHTML = '<div class="ar-c"><h1>' + e(er.message) + '</h1><a class="btn pri big" href="#viktorina">Viktorinaga qaytish</a></div>'; return;
      }
      net(false);
      if (v0 !== ver || adv) { again = false; return poll(); }
      const old = st; st = ns;
      if (!st.v) { st.settings = {}; if (st.host) st.list = (st.names || []).map(x => ({ id: null, name: x })); }
      const now = Date.now(); startAt = now + (st.lead_ms || 0); deadline = st.remaining_ms == null ? Infinity : startAt + st.remaining_ms;
      if (!st.host && !pinged) { pinged = true; if (st.v >= 16 && st.state === 'lobby' && !KM.hero.parse(st.me.av) && savedHero()) sendAv(savedHero(), true); rt.send({ k: 'a' }); if (!rt.ok) setTimeout(() => rt.send({ k: 'a' }), 1500); }
      if (st.host && st.v && st.state === 'lobby' && !applied) { applied = true; const o = {}; SERVER.forEach(k => { if (S()[k] !== pref[k]) o[k] = pref[k]; }); if (Object.keys(o).length) setOpt(o); }
      if (old && old.host && st.state === 'lobby' && st.players > old.players) snd.fx('join');
      step();
      if (st.host && st.state === 'question' && !st.lead_ms && ((st.remaining_ms != null && st.remaining_ms <= 0) || (st.players > 0 && st.answered >= st.players))) next();
      if (st.state === 'end') { clearInterval(timer); reward(); }
      if (again) { again = false; poll(); }
    }
    const net = off => { const r = $('#ar'); if (r) r.classList.toggle('off', off); };
    function reward() {
      const P = KM.store.s; P.gx = P.gx || {};
      if (st.host || rewarded || !st.me || noXP() || P.gx[gid]) return;
      rewarded = true; P.gx[gid] = 1; const xp = xpOf(st.me.score); if (xp > 0) KM.store.addXP(xp); else KM.store.save();
    }
    const xpOf = s => Math.min(50, Math.round(s / 100));
    /* Bitta bosqichdan faqat bir marta o'tiladi: aks holda taymer va so'rov bir vaqtda o'yinni oxirigacha haydab yuborardi */
    async function next() {
      if (adv || !st || !st.host || dead) return; const k = st.state + ':' + st.q_index; if (k === advFrom) return; advFrom = k; adv = true; ver++;
      if (st.state === 'lobby') snd.fx('go');
      try { await Q().next(gid, st.state, st.q_index); rt.send({ k: 's' }); } catch (x) { advFrom = ''; toast(x.message); const g = $('#go'); if (g) g.disabled = false; }
      adv = false; ver++; poll();
    }
    async function setOpt(o) {
      try { const s = await Q().set(gid, o); st.settings = s; rt.send({ k: 's' }); } catch (x) { toast(x.message); }
      ver++; poll(); if (drawer) drawSet();
    }
    /* Boshlovchi tugmasi: natija → reyting → keyingi savol */
    function forward() {
      if (!st || !st.host) return;
      if (st.state === 'lobby' && !st.players) return;
      if (st.state === 'reveal' && sub !== 'board' && st.q_index + 1 < st.total) { sub = 'board'; subAt = Date.now(); step(); return; }
      if (st.state !== 'end') next();
    }

    /* Qaysi sahna ko'rinishi kerak: o'zgarsa to'liq chiziladi, o'zgarmasa faqat raqamlar yangilanadi */
    function step() {
      const s = st; if (!s || dead) return;
      const lead = s.state === 'question' && Date.now() < startAt;
      if (s.state !== 'reveal') sub = '';
      const done = !s.host && s.state === 'question' && (s.me.answered || sentFor === s.q_index);
      late = !s.host && s.state === 'question' && !done && Date.now() > deadline;
      const v = s.state + ':' + s.q_index + ':' + (lead ? 'lead' : '') + sub + (done ? 'done' : late ? 'late' : '');
      if (v !== view) { const first = !view; view = v; if (s.state === 'reveal' && !sub) subAt = Date.now(); lastTick = 0; (s.host ? hostView : playView)(lead, done, first); music(); }
      else patch();
      clock();
    }
    function music() {
      if (!st || dead) return; if (!st.host) return;
      if (st.state === 'lobby') snd.play(pref.music); else if (st.state === 'question' && Date.now() >= startAt) snd.play('think'); else snd.stop();
    }
    function clock() {
      if (!st || dead) return;
      if (st.state === 'question') {
        const now = Date.now(), lead = now < startAt;
        if (!lead && /:lead$/.test(view)) { if (st.host) snd.fx('gong'); return step(); }
        const bar = $('#abar'); if (bar) bar.style.transform = 'scaleX(' + (lead ? 1 - Math.max(0, startAt - now) / 4000 : deadline === Infinity ? 1 : Math.max(0, deadline - now) / (st.time * 1000)) + ')';
        const cd = $('#cd'); if (cd && deadline !== Infinity) {
          const l = Math.max(0, Math.ceil((deadline - now) / 1000)); if (cd.textContent !== String(l)) cd.textContent = l; cd.parentElement.classList.toggle('hot', l <= 5);
          if (l <= 5 && l > 0 && l !== lastTick) { lastTick = l; if (st.host) snd.fx('tick'); }
        }
        if (st.host && !lead && now > deadline + 300 && !adv) next();
        /* Vaqt tugadi: belgilab ulgurilgan bir nechta javob o'zi yuboriladi, aks holda tugmalar o'rniga xabar chiqadi */
        if (!st.host && !late && now > deadline && sentFor !== st.q_index && !st.me.answered) { if (sel) send(sel); else { step(); setTimeout(poll, 2700); } }
      }
      if (st.host && st.state === 'reveal' && pref.autoplay) { const w = 6000, l = Math.ceil((subAt + w - Date.now()) / 1000), a = $('#auto'); if (a) a.textContent = Math.max(0, l); if (l <= 0) { subAt = Date.now() + 1e7; forward(); } }
    }

    /* ---------- Boshlovchi ekrani ---------- */
    const topBar = mid => '<header class="ar-top"><div class="ar-tt">' + mid + '</div><div class="ar-tools">' +
      (st.state === 'end' ? '' : '<button class="ar-ib" id="tlock" ' + (st.v ? '' : 'hidden') + '></button>') +
      '<button class="ar-ib" id="tmus"></button><button class="ar-ib" id="tset" aria-label="Sozlamalar" title="Sozlamalar" aria-expanded="false">' + ic('set') + '</button>' +
      (document.fullscreenEnabled ? '<button class="ar-ib" id="tfull" aria-label="Butun ekran" title="Butun ekran">' + ic('full') + '</button>' : '') +
      (st.state === 'end' ? '' : '<button class="btn sm ghost" id="tend">Tugatish</button>') + '</div></header>';
    function tools() {
      const L = $('#tlock'), M = $('#tmus');
      if (L) { const on = !!S().lock; L.innerHTML = ic(on ? 'lock' : 'open'); L.classList.toggle('on', on); L.title = on ? 'Kirish qulflangan. Ochish' : 'Kirishni qulflash'; L.setAttribute('aria-label', L.title); L.onclick = () => setOpt({ lock: !S().lock }); }
      if (M) { const on = pref.vol > 0; M.innerHTML = ic(on ? 'music' : 'mute'); M.title = on ? 'Ovozni o\'chirish' : 'Ovozni yoqish'; M.setAttribute('aria-label', M.title); M.onclick = () => { if (pref.vol > 0) { pref.was = pref.vol; pref.vol = 0; } else pref.vol = pref.was || 60; savePref(); snd.level(); tools(); if (drawer) drawSet(); }; }
      const se = $('#tset'); if (se) se.onclick = () => openSet(!drawer);
      const fu = $('#tfull'); if (fu) fu.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
      const en = $('#tend'); if (en && !en.onclick) { en.onclick = () => {}; KM.ui.confirmBtn(en, 'Yana bosing', async () => { const q = st.q_index; try { await Q().end(gid); } catch (x) { return toast(x.message); } rt.send({ k: 's' }); if (q < 0) location.hash = 'viktorina'; else { ver++; poll(); } }); }
      const go = $('#go'); if (go) go.onclick = () => { if (st.state !== 'reveal' || sub === 'board' || st.q_index + 1 >= st.total) go.disabled = true; forward(); };
      $('#ar').classList.toggle('contrast', !!pref.contrast);
    }
    const isR = j => st.mask != null ? !!(st.mask >> j & 1) : j === st.answer;
    const letters = m => LET.filter((_, j) => m >> j & 1).join(', ');
    const badge = () => { const q = st.question; return (q.x === 2 ? '<span class="ar-x2">Ball x2</span>' : q.x === 0 ? '<span class="ar-x0">Ballsiz savol</span>' : ''); };
    const multiNote = () => st.question.multi ? '<p class="ar-k ar-mn">Bir nechta to\'g\'ri javob bor</p>' : '';
    /* Savol rasmi bir marta olinadi; kelguncha joyi bo'sh turadi, savol to'xtab qolmaydi */
    const pic = () => st.question.pic ? '<div class="ar-img" data-pic="' + st.q_index + '"></div>' : '';
    async function showPic() {
      const el = $('[data-pic]'); if (!el) return; const i = +el.dataset.pic;
      if (!pics[i]) pics[i] = Q().image(gid, i).catch(() => { delete pics[i]; return null; });
      const u = await pics[i], b = $('[data-pic="' + i + '"]'); if (!b || b.firstChild || !/^data:image\/(jpeg|png|webp);base64,/.test(u || '')) return;
      const im = new Image(); im.alt = 'Savolga oid rasm'; im.src = u; b.appendChild(im);
    }
    const qn = () => '<b>' + (st.q_index + 1) + ' / ' + st.total + '</b>' + (st.question ? badge() : '');
    const auto = () => pref.autoplay ? ' <span class="ar-auto" id="auto"></span>' : '';
    const opts = (rev) => { const q = st.question, long = Math.max(...q.o.map(o => o.length)); return '<div class="ar-ops n' + q.o.length + (long > 60 ? ' xs' : long > 28 ? ' sm' : '') + (rev ? ' rev' : '') + '">' + q.o.map((o, j) => '<div class="ar-op c' + j + (rev ? (isR(j) ? ' right' : ' dim') : '') + '" style="--i:' + j + '"><i>' + (rev && isR(j) ? '✓' : LET[j]) + '</i><span>' + e(o) + '</span></div>').join('') + '</div>'; };
    function hostView(lead) {
      const s = st, m = $('#am'), q = s.question; if (noConf) { noConf(); noConf = null; }
      $('#ar').dataset.v = s.state; $('#ar').dataset.theme = pref.theme;
      if (s.state === 'lobby') {
        const url = site() + '#viktorina-pin-' + s.pin; let qr = ''; try { const k = qrcode(0, 'M'); k.addData(url); k.make(); qr = k.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (x) {}
        m.innerHTML = SCENE + topBar('<b>' + e(s.title) + '</b><span id="qnt"></span>') +
          '<div class="ar-lob"><section class="ar-join" aria-label="Kirish"><div class="ar-how"><span><b>' + e(site().replace(/^https?:\/\//, '').replace(/\/$/, '')) + '</b> saytiga kiring</span><span><b>Viktorina</b> bo\'limida PIN yozing</span><span>yoki QR kodni skanerlang</span></div><div class="ar-pin"><span>PIN</span><strong id="apin">' + e(s.pin.slice(0, 3) + ' ' + s.pin.slice(3)) + '</strong></div>' + (qr ? '<div class="ar-qr" role="img" aria-label="Kirish uchun QR kod">' + qr + '</div>' : '') + '</section>' +
          '<div class="ar-crowd" id="crowd"></div></div><footer class="ar-foot"><p id="cnt" role="status"></p><button class="btn ar-go big" id="go">Boshlash</button></footer>';
        prev = {}; lobby();
      } else if (s.state === 'question') {
        if (s.q_index === 0) prevTop = null;
        m.innerHTML = topBar(qn() + '<span id="cnt"></span>') + '<div class="ar-c ar-qs' + (lead ? ' prep' : '') + (q.pic ? ' pic' : '') + '"><h1 class="ar-q' + size(q.q, 90, 170) + '">' + e(q.q) + '</h1>' + pic() + multiNote() + (lead ? '' : '<div class="ar-mid">' + (s.remaining_ms == null ? '<div class="ar-cd inf"><small>Vaqt cheklanmagan</small></div>' : '<div class="ar-cd"><span id="cd"></span></div>') + '</div>') + '<div class="ar-bar"><i id="abar"></i></div>' + (lead ? '<p class="ar-k">Savolni o\'qing. Javoblar hozir ochiladi.</p>' : opts()) + '</div><footer class="ar-foot"><span></span><button class="btn ghost" id="go">' + (lead ? 'O\'tkazib yuborish' : 'Javoblarni yopish') + '</button></footer>';
        if (lead) $('#go').hidden = true;
        patch(); showPic();
      } else if (s.state === 'reveal' && sub !== 'board') {
        const all = q.multi ? s.answered : s.counts.reduce((a, b) => a + b, 0), mx = Math.max(1, ...s.counts), last = s.q_index + 1 >= s.total, pc = all ? Math.round(s.counts[s.answer] * 100 / all) : 0;
        m.innerHTML = topBar(qn() + '<span>' + all + ' / ' + s.players + ' javob berdi</span>') + '<div class="ar-c ar-rv"><h1 class="ar-q' + size(q.q, 60, 120) + '">' + e(q.q) + '</h1><div class="ar-bars" role="img" aria-label="Javoblar taqsimoti: ' + s.counts.map((c, j) => LET[j] + ' ' + c).join(', ') + '">' + s.counts.map((c, j) => '<div class="ar-bc c' + j + (isR(j) ? ' right' : '') + '"><b>' + c + '</b><i style="--h:' + (c / mx) + '"></i><span>' + (isR(j) ? '✓ ' : '') + LET[j] + '</span></div>').join('') + '</div>' + (all ? '<p class="ar-k">' + (q.multi ? 'To\'g\'ri javoblar: ' + letters(s.mask) : 'Sinfning ' + pc + ' foizi to\'g\'ri topdi') + '</p>' : '<p class="ar-k">Hech kim javob bermadi</p>') + opts(true) + '</div><footer class="ar-foot"><span></span><button class="btn ar-go big" id="go">' + (last ? 'G\'oliblarni ko\'rish' : 'Reyting') + auto() + '</button></footer>';
        snd.fx('gong');
      } else if (s.state === 'reveal') {
        const P = prevTop || {}, mx = Math.max(1, ...s.top.map(x => x.score)), rows = s.top.slice(0, 5);
        const fire = s.top.filter(x => x.streak >= 3).sort((a, b) => b.streak - a.streak)[0];
        m.innerHTML = topBar(qn() + '<span>' + e(s.title) + '</span>') + '<div class="ar-c ar-bd"><h1>Reyting</h1>' + teamsRow(s.teams) + '<ol class="ar-lb">' + rows.map((x, i) => { const o = P[x.id || x.name], up = o ? o.i - i : 0; return '<li style="--i:' + i + ';--w:' + (x.score / mx) + ';--from:' + (o ? (o.i - i) * 100 : 60) + '%"><em>' + (i + 1) + '</em>' + face(x) + '<span class="nm">' + e(x.name) + (x.streak >= 2 ? '<small class="ar-st">🔥 ' + x.streak + '</small>' : '') + '</span>' + (up > 0 ? '<small class="up" aria-label="' + up + ' o\'rin yuqoriladi">▲ ' + up + '</small>' : '') + '<b data-n="' + x.score + '" data-f="' + (o ? o.s : 0) + '">' + x.score + '</b></li>'; }).join('') + '</ol>' +
          (fire ? '<p class="ar-k">🔥 ' + e(fire.name) + ' ketma-ket ' + fire.streak + ' ta to\'g\'ri javob berdi</p>' : '') + '</div><footer class="ar-foot"><span></span><button class="btn ar-go big" id="go">Keyingi savol' + auto() + '</button></footer>';
        count($$('[data-n]', m)); prevTop = {}; s.top.forEach((x, i) => { prevTop[x.id || x.name] = { i, s: x.score }; });
      } else {
        m.innerHTML = SCENE + topBar('<b>' + e(s.title) + '</b>') + '<div class="ar-c ar-end">' + teamsRow(s.teams, true) + (s.top.length ? podium(s.top) : '<h1>O\'yin tugadi</h1><p class="ar-k">O\'yinchilar bo\'lmadi.</p>') + '<div class="acts ar-acts">' + (s.v && s.q_index >= 0 ? '<button class="btn ar-go big" id="rep">Hisobotni ochish</button>' : '') + '<a class="btn ghost big" href="#viktorina">Viktorinaga qaytish</a></div><div id="repb"></div></div>';
        if (s.top.length) { snd.fx('drum'); setTimeout(() => { if (dead) return; snd.fx('win'); noConf = confetti($('#ar'), 5000); }, calm() ? 0 : 2700); }
        const rb = $('#rep'); if (rb) rb.onclick = () => report(rb);
      }
      tools();
    }
    function count(els) {
      if (calm()) return; const t0 = performance.now();
      els.forEach(el => { el.textContent = el.dataset.f; });
      (function f(t) { const k = Math.min(1, Math.max(0, (t - t0 - 250) / 800)); els.forEach(el => { el.textContent = Math.round(+el.dataset.f + (el.dataset.n - el.dataset.f) * k); }); if (k < 1) requestAnimationFrame(f); })(t0);
      setTimeout(() => els.forEach(el => { el.textContent = el.dataset.n; }), 1300);
    }
    const teamsRow = (T, win) => !T || !T.length ? '' : '<div class="ar-tms">' + T.map((t, i) => '<div class="' + (i === 0 ? 'first' : '') + '" style="--t:' + TEAMS[t.team][1] + '"><b>' + (win && i === 0 ? '🏆 ' : '') + e(TEAMS[t.team][0]) + '</b><span>' + t.score + '</span></div>').join('') + '<small>Jamoa bali: a\'zolarining o\'rtacha bali</small></div>';
    const podium = top => '<h1 class="vh">G\'oliblar</h1><div class="ar-pod">' + [1, 0, 2].map(i => { const x = top[i]; return x ? '<div class="ar-pd p' + (i + 1) + '"><div class="ar-who">' + body(x, 'dance') + '<strong>' + e(x.name) + '</strong><span>' + x.score + ' ball</span></div><svg viewBox="0 0 200 260" preserveAspectRatio="none" aria-hidden="true"><path class="o" d="M0 260V0H200V260z"/><path class="n" d="' + arch(24, 260, 152, 236) + '"/></svg><em>' + (i + 1) + '</em></div>' : '<div class="ar-pd none"></div>'; }).join('') + '</div>' + (top.length > 3 ? '<ol class="ar-rest" start="4">' + top.slice(3, 9).map((x, i) => '<li><em>' + (i + 4) + '</em>' + face(x) + '<span class="nm">' + e(x.name) + '</span><b>' + x.score + '</b></li>').join('') + '</ol>' : '');
    function lobby() {
      const box = $('#crowd'), L = st.list || [], ids = {}; if (!box) return;
      L.forEach(p => { const id = String(p.id || p.name); ids[id] = 1; const sig = p.av + '|' + p.team; if (prev[id] === sig) return;
        let el = $$('.ar-pl', box).find(x => x.dataset.id === id); const isNew = !el;
        if (isNew) { el = document.createElement('div'); el.className = 'ar-pl'; el.dataset.id = id; box.appendChild(el); }
        el.innerHTML = body(p) + '<span class="nm">' + e(p.name) + '</span>' + teamTag(p.team) + (p.id ? '<button aria-label="' + e(p.name) + 'ni o\'yindan chiqarish" title="O\'yindan chiqarish">' + ic('x') + '</button>' : '');
        const b = $('button', el); if (b) b.onclick = async () => { if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = 'Chiqarilsinmi?'; setTimeout(() => { if (b.isConnected) { b.classList.remove('arm'); b.innerHTML = ic('x'); } }, 3000); return; } try { await Q().kick(gid, p.id); rt.send({ k: 's' }); ver++; poll(); } catch (x) { toast(x.message); } };
        if (!isNew) hop(el);
        prev[id] = sig; });
      $$('.ar-pl', box).forEach(x => { if (!ids[x.dataset.id]) { delete prev[x.dataset.id]; x.remove(); } });
      box.classList.toggle('few', L.length < 7); box.classList.toggle('many', L.length > 16); box.classList.toggle('lots', L.length > 30);
      $('#cnt').innerHTML = L.length ? '<b>' + L.length + '</b> o\'yinchi tayyor' : 'O\'quvchilar kirishini kutyapmiz';
      $('#qnt').textContent = st.total + ' ta savol' + (S().unlimited ? ', vaqt cheklanmagan' : ''); $('#go').disabled = !L.length;
    }
    function patch() {
      if (!st.host) { if (st.state === 'lobby') { const c = $('#cnt'); if (c) c.textContent = st.players + ' o\'yinchi'; const t = $('#ptm'); if (t) t.innerHTML = st.me.team != null ? 'Jamoangiz: ' + teamTag(st.me.team) : ''; const r = $('.ar-rx'); if (r) r.hidden = S().reactions === false; } return; }
      if (st.state === 'lobby') { lobby(); tools(); }
      else if (st.state === 'question') { const c = $('#cnt'); if (c) c.textContent = st.answered + ' / ' + st.players + ' javob berdi'; tools(); }
    }
    const hop = el => { const h = $('.ar-hero', el); if (!h) return; h.classList.remove('jump'); void h.offsetWidth; h.classList.add('jump'); setTimeout(() => h.classList.remove('jump'), 700); };
    /* Reaksiya: kutish zalida emoji o'quvchining qahramoni ustidan chiqadi, boshqa paytda ekran bo'ylab uchadi */
    function fly(em, uid) {
      if (!REACT.includes(em)) return;
      const own = uid && $$('#crowd .ar-pl').find(x => x.dataset.id === String(uid));
      if (own) { hop(own); if ($$('.ar-em', own).length < 3) { const s = document.createElement('span'); s.className = 'ar-em'; s.textContent = em; own.appendChild(s); setTimeout(() => s.remove(), 1600); } return; } const f = $('#afly'); if (!f || f.children.length > 40) return;
      const s = document.createElement('span'); s.textContent = em; s.style.left = 4 + Math.random() * 92 + '%'; s.style.setProperty('--x', (Math.random() * 80 - 40) + 'px'); f.appendChild(s); setTimeout(() => s.remove(), 3200);
    }

    /* ---------- Yakuniy hisobot (boshlovchi) ---------- */
    const maskOf = q => q.mask != null ? q.mask : 1 << q.a, texts = (q, m) => q.o.filter((_, j) => m >> j & 1).join('; '), rightText = q => texts(q, maskOf(q));
    async function report(b) {
      b.disabled = true; let R; try { R = await Q().report(gid); } catch (x) { b.disabled = false; return toast(x.message); }
      b.hidden = true; const pc = q => q.n ? Math.round(q.ok * 100 / st.players) : 0, hard = R.questions.filter(q => pc(q) < 60);
      $('#repb').innerHTML = '<section class="ar-rep"><h2>Savollar bo\'yicha</h2><ol class="ar-rq">' + R.questions.map((q, i) => '<li class="' + (pc(q) < 60 ? 'hard' : '') + '"><em>' + (i + 1) + '</em><div><b>' + e(q.q) + '</b><small>To\'g\'ri javob: ' + e(rightText(q)) + '</small></div><span class="pc"><i style="--w:' + pc(q) / 100 + '"></i></span><strong>' + pc(q) + '%</strong></li>').join('') + '</ol><h2>O\'quvchilar</h2><div class="scroll"><table><thead><tr><th>O\'rin</th><th>Ism</th><th>To\'g\'ri</th><th>Eng uzun seriya</th><th>Ball</th></tr></thead><tbody>' + R.players.map((p, i) => '<tr><td>' + (i + 1) + '</td><td>' + e(p.name) + '</td><td>' + p.ok + ' / ' + R.questions.length + '</td><td>' + p.best + '</td><td>' + p.score + '</td></tr>').join('') + '</tbody></table></div><div class="acts ar-acts">' + (hard.length ? '<button class="btn ar-go" id="rehard">Qiyin savollarni qayta o\'ynash (' + hard.length + ')</button>' : '') + '<button class="btn ghost" id="csv">Excel uchun yuklab olish</button></div></section>';
      $('#repb').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
      $('#csv').onclick = () => { const c = KM.csvCell, L = [['O\'rin', 'Ism', 'To\'g\'ri', 'Savollar', 'Eng uzun seriya', 'Ball']].concat(R.players.map((p, i) => [i + 1, p.name, p.ok, R.questions.length, p.best, p.score]), [[]], [['Savol', 'To\'g\'ri javob', 'To\'g\'ri topganlar, %']], R.questions.map(q => [q.q, rightText(q), pc(q)])); KM.ui.download('viktorina-' + new Date().toISOString().slice(0, 10) + '.csv', '\ufeff' + L.map(r => r.map(c).join(';')).join('\r\n'), 'text/csv;charset=utf-8'); };
      const h = $('#rehard'); if (h) h.onclick = async () => { h.disabled = true; try {
        const t = (R.title.replace(/ \(takror\)$/, '').slice(0, 70)) + ' (takror)', old = (await Q().list()).find(z => z.mine && z.title === t);
        const im = st.v >= 16 ? await Promise.all(hard.map(q => Q().image(gid, R.questions.indexOf(q)))) : [];
        const z = await Q().save(old ? old.id : null, t, hard.map((q, i) => { const n = { q: q.q, o: q.o, a: q.a, t: q.t || 20 }; ['m', 'x'].forEach(k => { if (q[k] != null) n[k] = q[k]; }); if (im[i]) n.img = im[i]; return n; })), g = await Q().create(z.id); location.hash = 'oyin-' + g.id; } catch (x) { h.disabled = false; toast(x.message); } };
    }

    /* ---------- Sozlamalar oynasi ---------- */
    function openSet(on) { drawer = on; const b = $('#tset'); if (b) b.setAttribute('aria-expanded', String(on)); if (on) { drawSet(); $('#dx').focus(); } else { $('#adr').innerHTML = ''; if (b) b.focus(); } }
    function drawSet() {
      const lob = st.state === 'lobby', no = !st.v, keep = $('.ar-dr'), y = keep ? keep.scrollTop : 0, foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : '';
      const val = k => SERVER.includes(k) && st.v ? (S()[k] === undefined ? pref[k] : S()[k]) : k === 'lock' ? !!S().lock : pref[k];
      const sw = (k, t, d, dis) => '<button type="button" class="ar-sw" role="switch" data-k="' + k + '" aria-checked="' + !!val(k) + '"' + (dis ? ' disabled' : '') + '><span><b>' + t + '</b><small>' + d + '</small></span><i></i></button>';
      const sel = (k, t, d, o, dis) => '<label class="ar-sl"><span><b>' + t + '</b><small>' + d + '</small></span><select data-k="' + k + '"' + (dis ? ' disabled' : '') + '>' + o.map(x => '<option value="' + x[0] + '"' + (String(val(k)) === String(x[0]) ? ' selected' : '') + '>' + e(x[1]) + '</option>').join('') + '</select></label>';
      $('#adr').innerHTML = '<aside class="ar-dr' + (keep ? ' still' : '') + '" role="dialog" aria-label="Sozlamalar"><header><h2>Sozlamalar</h2><button class="ar-ib" id="dx" aria-label="Yopish">' + ic('x') + '</button></header>' +
        (no ? (isStaff() ? '<p class="ar-note">Bazaga yangilanish o\'rnatilmagan: Supabase, SQL Editor bo\'limida <b>v15_viktorina.sql</b>, keyin <b>v16_viktorina.sql</b> faylini ishga tushiring. Shundan keyin hamma sozlamalar ochiladi.</p>' : '<p class="ar-note">Ayrim sozlamalar hozircha yopiq.</p>') : st.v < 16 && isStaff() ? '<p class="ar-note">O\'quvchilar qahramon yig\'ishi uchun Supabase, SQL Editor bo\'limida <b>v16_viktorina.sql</b> faylini ishga tushiring.</p>' : '') +
        '<h3>Ko\'rinish</h3><div class="ar-ths" role="group" aria-label="Maydon ko\'rinishi">' + THEMES.map(t => '<button type="button" class="ar-th" data-th="' + t[0] + '" aria-pressed="' + (pref.theme === t[0]) + '"><i></i>' + e(t[1]) + '</button>').join('') + '</div>' +
        '<h3>Ovoz</h3>' + sel('music', 'Kutish musiqasi', 'O\'quvchilar kirayotganda yangraydi', Object.keys(TRACKS).map(k => [k, TRACKS[k].n]).concat([['off', 'Musiqasiz']])) +
        '<label class="ar-sl"><span><b>Balandligi</b></span><input type="range" min="0" max="100" step="5" value="' + pref.vol + '" data-k="vol"></label>' + sw('fx', 'Ovoz effektlari', 'Sanoq, gong va g\'oliblar musiqasi') +
        '<h3>Qulaylik</h3>' + sw('contrast', 'Yuqori kontrast', 'Proyektorda yozuvlar aniqroq ko\'rinadi') + sw('unlimited', 'Vaqt cheklanmagan', 'Har bir to\'g\'ri javob 1000 ball, tezlik hisoblanmaydi', no || !lob) +
        '<h3>O\'yin</h3>' + sel('teams', 'Jamoalar', 'O\'quvchilar teng taqsimlanadi', [[0, 'Yakka o\'yin'], [2, '2 jamoa'], [3, '3 jamoa'], [4, '4 jamoa']], no || !lob) + sel('limit', 'Savollar soni', 'Aralashtirish yoqilsa, tasodifiy tanlanadi', [[0, 'Hammasi'], [5, '5 ta'], [10, '10 ta'], [15, '15 ta'], [20, '20 ta']], no || !lob) +
        sw('powers', 'Yordamlar', '50/50, x2 va qalqon: har biri bir marta', no || !lob) + sw('shuffle_q', 'Savollarni aralashtirish', 'Savollar tasodifiy tartibda chiqadi', no || !lob) + sw('shuffle_a', 'Javoblarni aralashtirish', 'A, B, C, D o\'rni har safar almashadi', no || !lob) +
        '<h3>Boshqaruv</h3>' + sw('lock', 'Kirishni qulflash', 'Yangi o\'yinchi kira olmaydi', no) + sw('reactions', 'Reaksiyalar', 'O\'quvchilar ekranga emoji uchiradi', no) + sw('autoplay', 'Avtomatik o\'tish', 'Natija va reyting 6 soniyadan ko\'rsatiladi') +
        (lob || no ? '' : '<p class="ar-note">O\'yin boshlangani uchun ayrim sozlamalarni o\'zgartirib bo\'lmaydi.</p>') + '</aside>';
      const d = $('.ar-dr'); d.scrollTop = y; if (foc) { const f = $('[data-k="' + foc + '"]', d); if (f) f.focus(); }
      $('#dx').onclick = () => openSet(false);
      const put = (k, v) => { if (k !== 'lock') { pref[k] = v; savePref(); } if (k === 'lock' || SERVER.includes(k)) setOpt({ [k]: v }); else { snd.level(); music(); tools(); if (k !== 'vol') drawSet(); } };
      $$('[data-th]', d).forEach(b => b.onclick = () => { pref.theme = b.dataset.th; savePref(); $('#ar').dataset.theme = pref.theme; $$('[data-th]', d).forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
      $$('.ar-sw', d).forEach(b => b.onclick = () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(v)); put(b.dataset.k, v); });
      $$('select', d).forEach(b => b.onchange = () => put(b.dataset.k, b.dataset.k === 'music' ? b.value : +b.value));
      $('input[type=range]', d).oninput = ev => put('vol', +ev.target.value);
    }

    /* ---------- O'yinchi ekrani ---------- */
    const rx = () => '<div class="ar-rx" role="group" aria-label="Reaksiya yuborish"' + (S().reactions === false || !st.v ? ' hidden' : '') + '>' + REACT.map(x => '<button data-r="' + x + '" aria-label="' + x + ' yuborish">' + x + '</button>').join('') + '</div>';
    const pbar = mid => '<header class="ar-top pl"><div class="ar-tt">' + mid + '</div><span class="ar-sc">' + (st.me.streak >= 2 ? '<small class="ar-st">🔥 ' + st.me.streak + '</small>' : '') + '<b>' + st.me.score + '</b> ball</span></header>';
    const meP = () => ({ name: KM.session.user.full_name, av: myAv || st.me.av, team: st.me.team });
    function sendAv(a, now) {
      myAv = a; clearTimeout(avT);
      avT = setTimeout(async () => { try { await Q().avatar(gid, a); rt.send({ k: 'a' }); } catch (x) { if (!dead && x.code === 'NET') toast('Internet uzildi, qahramon saqlanmadi. Yana bir marta tanlang.'); } }, now ? 0 : 450);
    }
    /* Qahramon ustaxonasi: qism tanlanadi, variantlar o'sha zahoti qahramonning o'zida ko'rinadi */
    const maker = () => { const P = KM.hero.PARTS; return '<section class="ar-mk" aria-label="Qahramon yig\'ish"><div class="ar-mt" role="tablist">' + P.map((p, i) => '<button role="tab" data-part="' + i + '" aria-selected="' + (i === part) + '">' + e(p[0]) + '</button>').join('') + '</div><div class="ar-mo" id="mo" role="tabpanel"></div></section>'; };
    function drawMaker(move) {
      const box = $('#mo'); if (!box) return; const cur = KM.hero.parse(heroOf(meP())), P = KM.hero.PARTS;
      $$('[data-part]').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.part === part)));
      box.innerHTML = P[part][1].map((o, j) => { const v = cur.slice(); v[part] = j; return '<button data-opt="' + j + '" aria-pressed="' + (cur[part] === j) + '" aria-label="' + e(P[part][0] + ': ' + o[0]) + '" title="' + e(o[0]) + '">' + KM.hero.svg(KM.hero.make(v), { head: part >= 1 && part <= 5 }) + '</button>'; }).join('');
      if (move) box.scrollTop = 0;
      $$('[data-opt]', box).forEach(b => b.onclick = () => { const v = KM.hero.parse(heroOf(meP())); v[part] = +b.dataset.opt; wear(KM.hero.make(v)); });
    }
    function wear(h) {
      sendAv(h); saveHero(h); snd.fx('tap'); const p = $('#pav'); p.innerHTML = body(meP()); hop(p);
      const v = KM.hero.parse(h), b = $$('[data-opt]'); if (b.length) { const y = $('#mo').scrollTop, f = document.activeElement && document.activeElement.dataset.opt; drawMaker(); $('#mo').scrollTop = y; if (f != null) { const n = $('[data-opt="' + v[part] + '"]'); if (n) n.focus({ preventScroll: true }); } }
    }
    function playView(lead, done) {
      const s = st, m = $('#am'), me = s.me, q = s.question; $('#ar').dataset.v = s.state + (s.state === 'reveal' ? (me.correct ? '-ok' : '-no') : '');
      if (noConf) { noConf(); noConf = null; }
      if (s.state === 'lobby') {
        const mk = s.v >= 16;
        m.innerHTML = SCENE + '<header class="ar-top pl"><div class="ar-tt"><b>' + e(s.title) + '</b><span id="cnt">' + s.players + ' o\'yinchi</span></div><a class="btn sm ghost" href="#viktorina">Chiqish</a></header><div class="ar-c ar-wait' + (mk ? ' ar-lk' : '') + '"><div class="ar-me"><div id="pav">' + body(meP()) + '</div>' + (mk ? '<button class="btn sm ghost" id="rnd">Tasodifiy</button>' : '') + '<h1>' + e(KM.session.user.full_name) + ', o\'yindasiz</h1><p class="ar-k" id="ptm"></p><p class="ar-k">' + (mk ? 'Qahramoningizni yig\'ing: u katta ekranda turibdi.' : 'Ismingiz katta ekranda chiqdi. Boshlovchi o\'yinni boshlashini kuting.') + '</p>' + rx() + '</div>' +
          (mk ? maker() : s.v ? '<div class="ar-pick" role="group" aria-label="Avatar tanlash">' + AVA.map(a => '<button data-av="' + a + '" aria-pressed="' + (a === meP().av) + '" aria-label="' + a + ' avatar">' + a + '</button>').join('') + '</div>' : '') + '</div>';
        if (mk) { drawMaker(); $('#rnd').onclick = () => wear(KM.hero.rand()); $$('[data-part]', m).forEach(b => b.onclick = () => { part = +b.dataset.part; drawMaker(true); const t = b.parentElement; t.scrollLeft = b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2; }); }
        $$('[data-av]', m).forEach(b => b.onclick = async () => { const a = b.dataset.av; myAv = a; $('#pav').innerHTML = face(meP(), 'huge'); $$('[data-av]', m).forEach(x => x.setAttribute('aria-pressed', String(x === b))); snd.fx('tap'); try { await Q().avatar(gid, a); rt.send({ k: 'a' }); } catch (x) { toast(x.message); } });
        patch();
      } else if (s.state === 'question' && lead) m.innerHTML = pbar(qn()) + '<div class="ar-c ar-qs prep"><h1 class="ar-q' + size(q.q, 90, 170) + '">' + e(q.q) + '</h1>' + pic() + multiNote() + '<div class="ar-bar"><i id="abar"></i></div><p class="ar-k">Tayyorlaning</p></div>';
      else if (s.state === 'question' && done) m.innerHTML = pbar(qn()) + '<div class="ar-c ar-wait">' + (picked > 0 && refused !== s.q_index ? '<div class="ar-mine">' + LET.map((l, j) => picked >> j & 1 ? '<i class="c' + j + '">' + l + '</i>' : '').join('') + '</div>' : '') + (refused === s.q_index ? '<h1>Javob ulgurmadi</h1><p class="ar-k">Vaqt tugagan ekan. Keyingi savolda ulgurasiz.</p>' : '<h1>Javob qabul qilindi</h1><p class="ar-k">Natija hamma javob bergach chiqadi.</p>') + rx() + '</div>';
      else if (s.state === 'question' && late) m.innerHTML = pbar(qn()) + '<div class="ar-c ar-wait">' + body(meP(), 'sad') + '<h1>Vaqt tugadi</h1><p class="ar-k">Natija hozir chiqadi. Keyingi savolga tayyorlaning.</p></div>';
      else if (s.state === 'question') {
        picked = -1; sel = 0; let long = Math.max(...q.o.map(o => o.length)); if (long < 29 && q.o.some(o => o.split(/\s+/).some(w => w.length > 11))) long = 29; /* uzun so'z telefonda ikki ustunga sig'maydi */
        m.innerHTML = pbar(qn() + (s.remaining_ms == null ? '' : '<div class="ar-cd mini"><span id="cd"></span></div>')) + '<div class="ar-bar edge"><i id="abar"></i></div><div class="ar-c ar-play' + (q.pic ? ' pic' : '') + '"><h1 class="ar-q' + size(q.q, 90, 170) + '">' + e(q.q) + '</h1>' + pic() + multiNote() + '<div class="ar-ops play n' + q.o.length + (long > 60 ? ' xs' : long > 28 ? ' sm' : '') + '">' + q.o.map((o, j) => '<button class="ar-op c' + j + '" data-c="' + j + '" style="--i:' + j + '"><i>' + LET[j] + '</i><span>' + e(o) + '</span></button>').join('') + '</div>' +
          (q.multi ? '<button class="btn ar-go big" id="snd" disabled>Javobni yuborish</button>' : '') + (S().powers ? '<div class="ar-pw" role="group" aria-label="Yordamlar">' + Object.keys(POW).map(k => '<button data-p="' + k + '" title="' + e(POW[k][1]) + '">' + ic(k) + '<b>' + POW[k][0] + '</b></button>').join('') + '</div>' : '') + '</div>';
        $$('[data-c]', m).forEach(b => { if (q.multi) b.setAttribute('aria-pressed', 'false'); b.onclick = () => answer(+b.dataset.c); });
        const go = $('#snd'); if (go) go.onclick = () => { if (sel) send(sel); };
        $$('[data-p]', m).forEach(b => b.onclick = async () => { b.disabled = true; try { st.me.powers = await Q().power(gid, st.q_index, b.dataset.p); snd.fx('tap'); } catch (x) { toast(x.message); } powers(); });
        powers(); showPic();
      } else if (s.state === 'reveal') {
        const ok = me.correct, near = me.ahead && me.ahead.gap > 0;
        m.innerHTML = pbar(qn()) + '<div class="ar-c ar-res"><div class="ar-rh">' + body(meP(), ok ? 'dance' : 'sad') + '<div class="ar-star">' + (ok ? '✓' : me.answered ? '✕' : '…') + '</div></div><h1>' + (ok ? (me.streak >= 3 ? 'Ketma-ket ' + me.streak + ' ta!' : 'To\'g\'ri!') : me.answered ? 'Bu safar emas' : 'Javob berilmadi') + '</h1>' + (ok ? (q.x === 0 ? '<p class="ar-k">Bu savolga ball berilmaydi</p>' : '<p class="ar-plus">+' + me.points + '</p>') : '<p class="ar-right">To\'g\'ri javob: <b>' + (q.multi ? letters(s.mask) + ') ' + e(texts(q, s.mask)) : LET[s.answer] + ') ' + e(q.o[s.answer])) + '</b></p>') + '<p class="ar-rank"><b>' + me.rank + '-o\'rin</b>' + (near ? '<span>' + e(me.ahead.name) + 'dan ' + me.ahead.gap + ' ball orqadasiz</span>' : '') + '</p>' + rx() + '</div>';
        snd.fx(ok ? 'right' : 'wrong'); try { if (navigator.vibrate) navigator.vibrate(ok ? [40, 40, 90] : 160); } catch (x) {}
      } else {
        m.innerHTML = SCENE + '<header class="ar-top pl"><div class="ar-tt"><b>' + e(s.title) + '</b></div></header><div class="ar-c ar-wait ar-fin">' + body(meP(), 'dance') + '<h1>' + me.rank + '-o\'rin</h1><p class="ar-plus">' + me.score + ' ball</p>' + (noXP() ? '' : '<p class="ar-k">+' + xpOf(me.score) + ' XP hisobingizga qo\'shildi</p>') + (me.best >= 2 ? '<p class="ar-k">🔥 Eng uzun seriya: ' + me.best + ' ta to\'g\'ri javob</p>' : '') + teamsRow(s.teams, true) + '<div class="acts ar-acts">' + (s.v ? '<button class="btn ar-go big" id="mist">Javoblarimni ko\'rish</button>' : '') + (isHero(meP()) ? '<button class="btn ghost big" id="card">Esdalik rasmni saqlash</button>' : '') + '<a class="btn ghost big" href="#viktorina">Viktorinaga qaytish</a></div><div id="repb"></div></div>';
        if (me.rank <= 3) { snd.fx('win'); noConf = confetti($('#ar'), 3500); }
        const cd = $('#card'); if (cd) cd.onclick = () => card(cd);
        const b = $('#mist'); if (b) b.onclick = async () => { b.disabled = true; try { const R = await Q().report(gid); b.hidden = true; $('#repb').innerHTML = '<section class="ar-rep"><h2>' + R.mine.filter(x => x.correct).length + ' / ' + R.mine.length + ' to\'g\'ri</h2><ol class="ar-rq mine">' + R.mine.map((x, i) => '<li class="' + (x.correct ? 'fine' : 'hard') + '"><em>' + (x.correct ? '✓' : '✕') + '</em><div><b>' + e(x.q) + '</b>' + (x.correct ? '' : '<small>Siz: ' + (x.choice == null ? 'javob berilmadi' : e(x.multi ? texts(x, x.choice) : x.o[x.choice])) + '</small>') + '<small class="ok">To\'g\'ri javob: ' + e(rightText(x)) + '</small></div></li>').join('') + '</ol></section>'; $('#repb').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); } catch (x) { b.disabled = false; toast(x.message); } };
      }
      $$('[data-r]', m).forEach(b => b.onclick = () => { const t = Date.now(); if (t - lastReact < 600) return; lastReact = t; rt.send({ k: 'r', e: b.dataset.r, u: KM.session.user.id }); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); });
    }
    function powers() {
      const P = st.me.powers || {}, h = P.half && P.half.q === st.q_index ? P.half.hide || [] : [];
      $$('[data-p]').forEach(b => { const w = P[b.dataset.p], now = !!w && w.q === st.q_index; b.disabled = !!w || (b.dataset.p === 'half' && st.question.o.length < (st.question.multi ? 4 : 3)); b.classList.toggle('on', now); b.classList.toggle('used', !!w && !now); });
      $$('[data-c]').forEach(b => { if (h.includes(+b.dataset.c)) { b.disabled = true; b.classList.add('gone'); } });
    }
    /* Esdalik rasm: qahramon, ism, o'rin va ball. Shu qurilmada chiziladi, hech qayerga yuborilmaydi. */
    async function card(b) {
      b.disabled = true;
      try {
        const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'), P = meP(), me = st.me; c.width = W; c.height = H;
        try { await Promise.all([document.fonts.load('800 80px Unbounded'), document.fonts.load('700 40px Manrope')]); } catch (z) {}
        const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07102b'); g.addColorStop(1, '#1b3fae'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { x.globalAlpha = .25 + (i % 5) * .12; x.beginPath(); x.arc(hash('a' + i * 7) % W, hash('b' + i * 13) % 700, 2 + i % 3, 0, 7); x.fill(); } x.globalAlpha = 1;
        x.fillStyle = '#ffc83d'; x.fill(new Path2D(arch(150, 1000, 780, 800))); x.fillStyle = '#0d1c4a'; x.fill(new Path2D(arch(180, 1000, 720, 760)));
        const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(KM.hero.svg(heroOf(P)).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="496" height="704" ')); await im.decode();
        x.drawImage(im, 540 - 240, 318, 496, 704);
        const line = (t, y, px, col, fam, w) => { let s = px; do { x.font = w + ' ' + s + 'px ' + fam; s -= 2; } while (x.measureText(t).width > W - 120 && s > 20); x.fillStyle = col; x.textAlign = 'center'; x.fillText(t, W / 2, y); };
        line(st.title, 120, 44, '#b9c8ee', 'Manrope, sans-serif', 700); line(P.name, 1095, 64, '#fff', 'Unbounded, sans-serif', 800);
        line(me.rank + '-o\'rin', 1195, 84, '#ffc83d', 'Unbounded, sans-serif', 800); line(me.score + ' ball, ' + new Date().toLocaleDateString('ru-RU'), 1265, 40, '#fff', 'Manrope, sans-serif', 700);
        const blob = await new Promise(z => c.toBlob(z, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'viktorina-esdalik.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      } catch (z) { toast('Rasm tayyorlanmadi. Yana bir marta bosing.'); }
      b.disabled = false;
    }
    /* Bitta to'g'ri javobli savol darhol yuboriladi, bir nechtalisida variantlar belgilanadi */
    function answer(c) {
      if (st.state !== 'question' || sentFor === st.q_index || late || Date.now() < startAt) return; const b = $('[data-c="' + c + '"]'); if (!b || b.disabled) return;
      if (!st.question.multi) return send(c);
      sel ^= 1 << c; b.classList.toggle('picked', !!(sel >> c & 1)); b.setAttribute('aria-pressed', String(!!(sel >> c & 1))); snd.ready(); snd.fx('tap'); $('#snd').disabled = !sel;
    }
    async function send(c) {
      const qi = st.q_index; if (sentFor === qi) return; const mask = st.question.multi ? c : 1 << c;
      sentFor = qi; picked = mask; sel = 0; snd.ready(); snd.fx('tap'); $$('[data-c]').forEach(x => { x.disabled = true; x.classList.toggle('picked', !!(mask >> +x.dataset.c & 1)); });
      try { await Q().answer(gid, qi, c); rt.send({ k: 'a' }); }
      catch (x) { view = ''; if (x.code === 'NET') { if (st.q_index === qi) sentFor = -1; toast(x.message); } else refused = qi; }
      ver++; poll();
    }
    function keys(ev) {
      if (!st || ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return;
      if (ev.key === 'Escape' && drawer) { openSet(false); return; }
      if (ev.target.closest && ev.target.closest('button,a,input,select,textarea,.ar-dr')) return;
      if (st.host) { if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'ArrowRight') { ev.preventDefault(); if (st.state !== 'question') forward(); } return; }
      if (ev.key === 'Enter' && sel && st.state === 'question') return send(sel);
      const i = ['1', '2', '3', '4'].indexOf(ev.key), j = 'abcd'.indexOf(ev.key.toLowerCase()); if (st.state === 'question' && ev.key.length === 1 && (i >= 0 || j >= 0)) answer(i >= 0 ? i : j);
    }
    document.addEventListener('keydown', keys);
    /* Realtime ulangan bo'lsa 4 soniyada bir, bo'lmasa har soniyada tekshiriladi */
    timer = setInterval(() => { if (!rt.ok || late || ++n % 4 === 0) poll(); }, 1000); tick = setInterval(clock, 100); poll();
  }
  KM.arena = { game };
})();
