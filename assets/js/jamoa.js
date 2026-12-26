/* Jamoaviy o'yinlar: bitta ekran (doska yoki proyektor) oldida 2–4 jamoa. Savollar informatika darslari testlaridan.
   Arqon tortish (ikki jamoa bir vaqtda), Raketa poygasi, Sirli sandiqlar, Bilim blitsi. Natija saqlanmaydi. */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const U = KM.games.U, SND = KM.games.SND, TC = ['#2563eb', '#dc2626', '#16a34a', '#d97706'], NM = ['Zukkolar', 'Bilimdonlar', 'Chaqqonlar', 'Topqirlar'];
  const GM = [
    ['arqon', '🪢', 'Arqon tortish', 'Ikki jamoa bir vaqtda javob beradi. To\'g\'ri javob arqonni o\'zingizga tortadi.', '5–10 daqiqa', [2]],
    ['raketa', '🚀', 'Raketa poygasi', 'Navbat bilan javob bering. Birinchi bo\'lib oyga yetgan jamoa yutadi.', '10–15 daqiqa', [2, 3, 4]],
    ['sandiq', '🧰', 'Sirli sandiqlar', 'Sandiqni tanlang, savolni yeching va ichidagi syurprizni oling.', '10–15 daqiqa', [2, 3, 4]],
    ['blits', '⚡', 'Bilim blitsi', 'Har bir jamoaga 60 soniya. Kim ko\'p savolga ulguradi?', '5 daqiqa', [2, 3, 4]]
  ];
  const cfg = { g: 'arqon', n: 2, names: NM.slice(), sc: null };

  function page(app, head) {
    const L = KM.inflab;
    app.innerHTML = head + '<section class="band"><div class="wrap jm-set"><div class="jm-g">' + GM.map(g => '<button type="button" class="jm-c" data-g="' + g[0] + '"><span aria-hidden="true">' + g[1] + '</span><b>' + g[2] + '</b><small>' + g[3] + '</small><em>⏱ ' + g[4] + ' · 👥 ' + (g[5].length > 1 ? '2–4' : '2') + ' jamoa</em></button>').join('') + '</div><div class="as-c"><h2>Savollar</h2><div id="jmS"></div><h2>Jamoalar</h2><div class="gm-filter" id="jmN"></div><div class="jm-names" id="jmT"></div><button type="button" class="btn pri big wide" id="jmGo">▶ O\'yinni boshlash</button><p class="msg bad-t" id="jmE" role="alert"></p></div></div></section>';
    const sc = L.scope($('#jmS'), cfg.sc, v => { cfg.sc = v; });
    const draw = () => {
      const g = GM.find(x => x[0] === cfg.g); if (!g[5].includes(cfg.n)) cfg.n = 2;
      $$('[data-g]').forEach(b => { b.classList.toggle('on', b.dataset.g === cfg.g); b.setAttribute('aria-pressed', b.dataset.g === cfg.g); });
      $('#jmN').innerHTML = g[5].map(n => '<button type="button" class="st-tab' + (n === cfg.n ? ' on' : '') + '" data-n="' + n + '">' + n + ' ta</button>').join('');
      $('#jmT').innerHTML = Array.from({ length: cfg.n }, (_, i) => '<input class="inp" maxlength="18" data-i="' + i + '" value="' + e(cfg.names[i]) + '" style="border-color:' + TC[i] + '" aria-label="' + (i + 1) + '-jamoa nomi">').join('');
    };
    $('.jm-g').onclick = ev => { const b = ev.target.closest('[data-g]'); if (b) { cfg.g = b.dataset.g; draw(); } };
    $('#jmN').onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { cfg.n = +b.dataset.n; draw(); } };
    $('#jmT').oninput = ev => { cfg.names[+ev.target.dataset.i] = ev.target.value; };
    $('#jmGo').onclick = () => { const q = L.bank(sc()); if (q.length < 8) { $('#jmE').textContent = 'Savol kam (' + q.length + ' ta). Ko\'proq dars tanlang, kamida 8 ta savol kerak.'; return; } play(app, q, () => page(app, head)); };
    draw();
  }

  function play(app, Q, exit) {
    const g = GM.find(x => x[0] === cfg.g), T = Array.from({ length: cfg.n }, (_, i) => ({ i, n: cfg.names[i].trim() || NM[i], c: TC[i], s: 0, ok: 0 })), tms = new Set();
    /* Kechiktirilgan ishlar: sahifadan chiqilsa bekor bo'ladi */
    const later = (f, ms) => { const t = setTimeout(() => { tms.delete(t); f(); }, ms); tms.add(t); return t; }; let iv = null, kd = null, alive = true;
    let pool = [], qi = 0; const next = () => { if (qi >= pool.length) { pool = U.shuffle(Q); qi = 0; } const q = pool[qi++], o = U.shuffle(q[1].map((_, k) => k)); return { q: q[0], o: o.map(k => q[1][k]), a: o.indexOf(q[2]) }; };
    const clean = () => { alive = false; tms.forEach(clearTimeout); clearInterval(iv); if (kd) document.removeEventListener('keydown', kd); };
    const leave = () => { clean(); document.body.classList.remove('jm-on'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    KM.onLeave(leave); document.body.classList.add('jm-on');
    app.innerHTML = '<section class="jm" id="jm"><div class="jm-top"><button type="button" class="dk-b" id="jmX">← Chiqish</button><b>' + g[1] + ' ' + g[2] + '</b><button type="button" class="dk-b" id="jmF">⛶ To\'liq ekran</button></div><div class="jm-b" id="jmB"></div></section>';
    $('#jmX').onclick = () => { leave(); exit(); }; $('#jmF').onclick = () => { try { const r = document.fullscreenElement ? document.exitFullscreen() : $('#jm').requestFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (x) {} };
    const Bx = $('#jmB'), qhtml = (q, keys) => '<p class="jm-q">' + e(q.q) + '</p><div class="jm-o">' + q.o.map((t, k) => '<button type="button" data-k="' + k + '"><i>' + (keys ? keys[k] : 'ABCD'[k]) + '</i><span>' + e(t) + '</span></button>').join('') + '</div>';
    const mark = (el, q, k) => { $$('[data-k]', el).forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === k) b.classList.add('no'); }); k === q.a ? SND.ok() : SND.miss(); };
    const board = cur => '<div class="jm-sc">' + T.map(t => '<div class="' + (t.i === cur ? 'on' : '') + '" style="--c:' + t.c + '"><b>' + e(t.n) + '</b><span>' + t.s + '</span></div>').join('') + '</div>';
    function finish(unit) {
      if (!alive) return; clearInterval(iv); if (kd) { document.removeEventListener('keydown', kd); kd = null; } SND.win();
      const r = T.slice().sort((a, b) => b.s - a.s), top = r.filter(t => t.s === r[0].s);
      Bx.innerHTML = '<div class="jm-win"><span aria-hidden="true">🏆</span><h1>' + (top.length > 1 ? 'Durang: ' + top.map(t => e(t.n)).join(', ') : e(r[0].n) + ' g\'olib!') + '</h1><ol>' + r.map(t => '<li style="--c:' + t.c + '"><b>' + e(t.n) + '</b><span>' + t.s + ' ' + unit + '</span></li>').join('') + '</ol><div class="acts"><button type="button" class="btn pri big" id="jmA">↻ Yana o\'ynash</button><button type="button" class="btn big" id="jmE2">Boshqa o\'yin</button></div></div>';
      $('#jmA').onclick = () => { leave(); play(app, Q, exit); }; $('#jmE2').onclick = () => { leave(); exit(); };
    }

    /* ---------- Arqon tortish ---------- */
    function arqon() {
      const N = 5, KS = [['1', '2', '3', '4'], ['7', '8', '9', '0']]; let p = 0, over = false; const cur = [null, null], lock = [false, false];
      Bx.innerHTML = '<div class="aq"><div class="aq-t"><b style="color:' + T[0].c + '">' + e(T[0].n) + '</b><b style="color:' + T[1].c + '">' + e(T[1].n) + '</b></div><div class="aq-f"><div class="aq-r" id="aqR"><span class="aq-p">🧒👧🧑</span><i></i><span class="aq-k">🚩</span><i></i><span class="aq-p f">🧑👧🧒</span></div><u style="left:' + 18 + '%"></u><u class="m"></u><u style="left:82%"></u></div><div class="aq-q"><div style="--c:' + T[0].c + '"></div><div style="--c:' + T[1].c + '"></div></div></div>';
      const P = $$('.aq-q > div'), ask = i => { if (over || !alive) return; cur[i] = next(); lock[i] = false; P[i].innerHTML = qhtml(cur[i], KS[i]); };
      const ans = (i, k) => {
        if (over || lock[i] || !cur[i] || k >= cur[i].o.length) return; lock[i] = true; const ok = k === cur[i].a; mark(P[i], cur[i], k);
        if (ok) { p += i ? 1 : -1; T[i].s++; $('#aqR').style.setProperty('--p', p / N); if (Math.abs(p) >= N) { over = true; T.forEach(t => { t.s = t.i === (p > 0 ? 1 : 0) ? 1 : 0; }); return later(() => finish('g\'alaba'), 1300); } }
        later(() => ask(i), ok ? 700 : 2600);
      };
      P.forEach((d, i) => d.onclick = ev => { const b = ev.target.closest('[data-k]'); if (b && !b.disabled) ans(i, +b.dataset.k); });
      kd = ev => { KS.forEach((K, i) => { const k = K.indexOf(ev.key); if (k >= 0) ans(i, k); }); }; document.addEventListener('keydown', kd); ask(0); ask(1);
    }

    /* Navbatli savol: o'ng tomonda taymer */
    function ask(host, team, cb) {
      const q = next(); let left = 30, done = false; clearInterval(iv);
      host.innerHTML = '<div class="jm-ask" style="--c:' + team.c + '"><div class="jm-w"><b>' + e(team.n) + '</b><span>⏱ <em>30</em></span></div>' + qhtml(q) + '<div class="acts" hidden><button type="button" class="btn pri big">Davom etish →</button></div></div>';
      const end = k => { if (done) return; done = true; clearInterval(iv); const ok = k === q.a; mark(host, q, k); if (ok) team.ok++; const A = $('.acts', host); A.hidden = false; const b = $('.btn', A); b.onclick = () => cb(ok); b.focus({ preventScroll: true }); };
      host.onclick = ev => { const b = ev.target.closest('[data-k]'); if (b && !b.disabled) end(+b.dataset.k); };
      iv = setInterval(() => { left--; const x = $('.jm-w em', host); if (x) x.textContent = left; if (left <= 0) end(-1); }, 1000);
    }

    function raketa() {
      const N = 6; let t = 0;
      Bx.innerHTML = '<div class="rk"><div class="rk-s">' + T.map(x => '<div class="rk-l" style="--c:' + x.c + '"><b>' + e(x.n) + '</b><div><i>🚀</i><em>🌕</em></div></div>').join('') + '</div><div id="rkQ"></div></div>';
      const turn = () => { $$('.rk-l').forEach((l, i) => l.classList.toggle('on', i === t)); ask($('#rkQ'), T[t], ok => { if (ok) { T[t].s++; $$('.rk-l')[t].style.setProperty('--p', T[t].s / N); } t = (t + 1) % T.length; /* hamma jamoa teng navbat olsin */ if (!t && T.some(x => x.s >= N)) return later(() => finish('qadam'), 900); turn(); }); }; turn();
    }

    function sandiq() {
      const n = 12, G = U.shuffle([['+100', 100], ['+100', 100], ['+200', 200], ['+200', 200], ['+200', 200], ['+300', 300], ['+300', 300], ['+500', 500], ['x2', 'x2'], ['x2', 'x2'], ['🎁', 'gift'], ['🔄', 'swap']]), op = new Set(); let t = 0;
      const lead = i => T.filter(x => x.i !== i).sort((a, b) => b.s - a.s)[0], low = i => T.filter(x => x.i !== i).sort((a, b) => a.s - b.s)[0];
      const show = msg => {
        if (op.size === n) return finish('ball');
        Bx.innerHTML = board(t) + '<p class="jm-m">' + (msg ? msg + '<br>' : '') + '<b style="color:' + T[t].c + '">' + e(T[t].n) + '</b>, sandiq tanlang!</p><div class="sd">' + G.map((x, i) => '<button type="button" data-s="' + i + '"' + (op.has(i) ? ' disabled' : '') + '><span>' + (op.has(i) ? x[0] : '🧰') + '</span><b>' + (i + 1) + '</b></button>').join('') + '</div>';
        $('.sd').onclick = ev => {
          const b = ev.target.closest('[data-s]'); if (!b || b.disabled) return; const i = +b.dataset.s, me = T[t];
          ask(Bx, me, ok => {
            Bx.onclick = null; op.add(i); const v = G[i][1]; let m;
            if (!ok) m = 'Javob noto\'g\'ri. Sandiqda <b>' + G[i][0] + '</b> bor edi.';
            else if (v === 'x2') { const add = Math.max(100, me.s); me.s += add; m = '✨ Ball ikki baravar: +' + add; }
            else if (v === 'gift') { const o = low(t); me.s += 200; o.s += 100; m = '🎁 Sizga +200, «' + e(o.n) + '» jamoasiga +100'; }
            else if (v === 'swap') { const o = lead(t); if (o.s > me.s) { [o.s, me.s] = [me.s, o.s]; m = '🔄 «' + e(o.n) + '» bilan ball almashdi!'; } else { me.s += 200; m = '🔄 Siz oldindasiz: almashish o\'rniga +200'; } }
            else { me.s += v; m = '🎉 «' + e(me.n) + '»: +' + v; }
            t = (t + 1) % T.length; show(m);
          });
        };
      };
      show('');
    }

    function blits() {
      let t = 0;
      const ready = () => {
        if (t >= T.length) return finish('to\'g\'ri');
        Bx.innerHTML = board(t) + '<div class="jm-win"><span aria-hidden="true">⚡</span><h1 style="color:' + T[t].c + '">' + e(T[t].n) + '</h1><p>60 soniya. Tayyormisiz?</p><button type="button" class="btn pri big" id="blG">Boshlash</button></div>';
        $('#blG').onclick = () => {
          let left = 60, q, busy = false, on = true; Bx.innerHTML = '<div class="jm-ask" style="--c:' + T[t].c + '"><div class="jm-w"><b>' + e(T[t].n) + ' · <span id="blS">0</span></b><span>⏱ <em>60</em></span></div><div id="blQ"></div></div>';
          const H = $('#blQ'), nx = () => { if (!on || !alive) return; q = next(); busy = false; H.innerHTML = qhtml(q); };
          H.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b || busy || !on) return; busy = true; const ok = +b.dataset.k === q.a; mark(H, q, +b.dataset.k); if (ok) { T[t].s++; $('#blS').textContent = T[t].s; } later(nx, ok ? 350 : 1200); };
          iv = setInterval(() => { left--; const x = $('.jm-w em'); if (x) x.textContent = left; if (left <= 0) { clearInterval(iv); on = false; $$('[data-k]', H).forEach(b => { b.disabled = true; }); later(() => { t++; ready(); }, 1200); } }, 1000); nx();
        };
      }; ready();
    }
    ({ arqon, raketa, sandiq, blits })[cfg.g](); window.scrollTo(0, 0);
  }
  KM.jamoa = { page };
})();
