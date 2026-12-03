/* O'yinlar: 1–4-sinf (boshlang'ich). Sichqoncha, qurilmalar, kiritish/chiqarish, robot yo'li, klaviatura, xotira kartalari. */
{
const { U } = KM.games, e = KM.esc;

/* Umumiy: saralash (bitta narsa → savatchalardan biri) */
KM.games.sorter = function (host, api, items, bins, after, opts) {
  let i = 0, busy = false;
  host.innerHTML = '<div class="gs-wrap"><div class="gs-item" id="gsi"></div><p class="gs-why" id="gsw" aria-live="polite"></p><div class="gs-bins">' + bins.map(b => '<button class="gs-bin" data-k="' + b.k + '"><span>' + b.ic + '</span><b>' + e(b.t) + '</b>' + (b.s ? '<small>' + e(b.s) + '</small>' : '') + '</button>').join('') + '</div></div>';
  const w0 = () => host.querySelector('#gsw');
  const show = () => { const it = items[i]; api.step(i, items.length); host.querySelector('#gsi').innerHTML = '<span class="gs-ic">' + it.ic + '</span><b>' + e(it.t) + '</b>'; host.querySelector('#gsi').classList.remove('gs-in'); void host.offsetWidth; host.querySelector('#gsi').classList.add('gs-in'); };
  host.querySelector('.gs-bins').onclick = ev => {
    const b = ev.target.closest('.gs-bin'); if (!b || busy) return;
    const it = items[i], w = host.querySelector('#gsw');
    if (b.dataset.k === it.b) { api.ok(b); if (opts && opts.explain && it.why) { w.innerHTML = '<span class="gs-good">' + e(it.why) + '</span>'; next(1700); } else { w.textContent = ''; next(300); } }
    else { api.miss(b); busy = true; const r = host.querySelector('.gs-bin[data-k="' + it.b + '"]'); r.classList.add('gs-right'); w.innerHTML = '✗ ' + e(it.why || (it.t + ': ' + bins.find(x => x.k === it.b).t)); setTimeout(() => { r.classList.remove('gs-right'); w.textContent = ''; busy = false; next(0); }, 2200); }
  };
  function next(d) { busy = true; setTimeout(() => { busy = false; w0().textContent = ''; i++; if (i >= items.length) { api.step(1, 1); if (after) after(); else api.done(); } else show(); }, d); }
  show();
};

/* Umumiy: juftlash (chapdagini o'ngdagisiga ulash) */
KM.games.matcher = function (host, api, pairs, onDone) {
  const L = U.shuffle(pairs.map((p, i) => ({ i, ic: p[0], t: p[1] }))), R = U.shuffle(pairs.map((p, i) => ({ i, t: p[2] })));
  let sel = null, got = 0;
  host.innerHTML = '<div class="gp"><div class="gp-col">' + L.map(x => '<button class="gp-b gp-l" data-i="' + x.i + '"><span>' + x.ic + '</span>' + e(x.t) + '</button>').join('') + '</div><div class="gp-col">' + R.map(x => '<button class="gp-b gp-r" data-i="' + x.i + '">' + e(x.t) + '</button>').join('') + '</div></div>';
  api.step(0, pairs.length);
  host.querySelector('.gp').onclick = ev => {
    const b = ev.target.closest('.gp-b'); if (!b || b.disabled) return;
    if (!sel || sel.classList.contains(b.classList.contains('gp-l') ? 'gp-l' : 'gp-r')) { if (sel) sel.classList.remove('on'); sel = b; b.classList.add('on'); api.tap(); return; }
    if (sel.dataset.i === b.dataset.i) {
      const c = got % 6; [sel, b].forEach(x => { x.classList.remove('on'); x.classList.add('gp-done', 'c' + c); x.disabled = true; }); api.ok(b); got++; api.step(got, pairs.length); sel = null;
      if (got === pairs.length) setTimeout(() => onDone ? onDone() : api.done(), 400);
    } else { api.miss(b); sel.classList.remove('on'); sel = null; }
  };
};

/* 1. Sichqoncha ustasi */
KM.games.add({ id: 'sichqon', t: 'Sichqoncha ustasi', d: 'Bosish, ikki marta bosish va sudrab olib borishni mashq qilish', band: 'b', skill: 'Kompyuter ko\'nikmasi', ic: '🖱️', c1: '#fde68a', c2: '#f59e0b', levels: 4,
  how: lv => ['Sharlarni bir marta bosib yorib yuboring!', 'Yulduzlar qochadi. Tez bosing!', 'Sovg\'alarni <b>ikki marta</b> tez bosing.', 'Olmalarni sudrab savatga olib boring.'][lv - 1],
  play(host, lv, api) {
    host.innerHTML = '<div class="gm-field" id="gf"></div>'; const F = host.querySelector('#gf'); let n = 0, timers = [];
    const N = [8, 8, 6, 5][lv - 1];
    const place = el => { const W = F.clientWidth, H = F.clientHeight, s = el.offsetWidth || 80; el.style.left = U.rint(8, Math.max(9, W - s - 8)) + 'px'; el.style.top = U.rint(8, Math.max(9, H - s - 8)) + 'px'; };
    api.step(0, N);
    if (lv === 4) {
      F.innerHTML = '<div class="gm-basket" id="gb">🧺</div>';
      const B = F.querySelector('#gb');
      for (let k = 0; k < N; k++) {
        const a = document.createElement('div'); a.className = 'gm-drag'; a.textContent = '🍎'; F.appendChild(a);
        a.style.left = (12 + k * 62) % Math.max(60, F.clientWidth - 200) + 'px'; a.style.top = U.rint(12, Math.max(13, F.clientHeight - 90)) + 'px';
        a.onpointerdown = ev => {
          ev.preventDefault(); a.setPointerCapture(ev.pointerId); const r = F.getBoundingClientRect(), ox = ev.clientX - a.offsetLeft - r.left, oy = ev.clientY - a.offsetTop - r.top; a.classList.add('drag');
          a.onpointermove = m => { a.style.left = (m.clientX - r.left - ox) + 'px'; a.style.top = (m.clientY - r.top - oy) + 'px'; };
          a.onpointerup = () => {
            a.onpointermove = a.onpointerup = null; a.classList.remove('drag');
            const p = a.getBoundingClientRect(), q = B.getBoundingClientRect(), cx = p.left + p.width / 2, cy = p.top + p.height / 2;
            if (cx > q.left && cx < q.right && cy > q.top && cy < q.bottom) { a.remove(); api.ok(B); n++; api.step(n, N); if (n === N) api.done(); }
          };
        };
      }
      return;
    }
    const ic = ['🎈', '⭐', '🎁'][lv - 1];
    const spawn = () => {
      const t = document.createElement('button'); t.className = 'gm-tgt' + (lv === 2 ? ' sm' : ''); t.textContent = ic; t.setAttribute('aria-label', 'Nishon'); F.appendChild(t); place(t);
      let lastTap = 0;
      const hit = () => { t.classList.add('pop'); api.ok(t); n++; api.step(n, N); setTimeout(() => t.remove(), 250); if (n === N) setTimeout(() => api.done(), 300); else setTimeout(spawn, 250); };
      if (lv === 3) {
        t.onclick = () => { const now = Date.now(); if (now - lastTap < 450) { lastTap = 0; hit(); } else { lastTap = now; t.classList.add('wig'); setTimeout(() => t.classList.remove('wig'), 300); } };
      } else t.onclick = hit;
      if (lv === 2) { const mv = setInterval(() => { if (!t.isConnected) return clearInterval(mv); place(t); }, 1400); timers.push(mv); }
    };
    F.onclick = ev => { if (ev.target === F && lv !== 3) api.miss(null); };
    spawn();
    return () => timers.forEach(clearInterval);
  } });

/* 2. Qurilma nima qiladi? */
const DEV = [['🖥️', 'Monitor', 'Rasm va matnni ko\'rsatadi'], ['⌨️', 'Klaviatura', 'Harf va raqam yozadi'], ['🖱️', 'Sichqoncha', 'Ko\'rsatkichni yuritadi'], ['🖨️', 'Printer', 'Qog\'ozga chop etadi'], ['🔊', 'Kolonka', 'Ovoz chiqaradi'], ['🎤', 'Mikrofon', 'Ovozni yozib oladi'], ['📷', 'Veb-kamera', 'Video tasvir oladi'], ['💾', 'Fleshka', 'Fayllarni saqlaydi'], ['🧠', 'Protsessor', 'Hisob-kitob qiladi'], ['📡', 'Router', 'Internetni tarqatadi'], ['🎧', 'Quloqchin', 'Ovozni faqat sizga eshittiradi'], ['🖲️', 'Sensorli panel', 'Barmoq bilan boshqaradi']];
KM.games.add({ id: 'qism', t: 'Qurilma nima qiladi?', d: 'Kompyuter qurilmasini uning vazifasi bilan juftlash', band: 'b', skill: 'Kompyuter qurilmalari', ic: '🖥️', c1: '#bfdbfe', c2: '#3b82f6', levels: 4,
  how: 'Chapdagi qurilmani, keyin o\'ngdan uning vazifasini bosing.',
  play(host, lv, api) { KM.games.matcher(host, api, U.pick(lv < 3 ? DEV.slice(0, 8) : DEV, [3, 4, 5, 6][lv - 1])); } });

/* 3. Kiritish yoki chiqarish? */
const IO = { in: [['⌨️', 'Klaviatura'], ['🖱️', 'Sichqoncha'], ['🎤', 'Mikrofon'], ['📷', 'Veb-kamera'], ['🖨️', 'Skaner', 'Skaner qog\'ozdagi rasmni kompyuterga KIRITADI'], ['🕹️', 'Joystik'], ['🖲️', 'Sensorli panel'], ['🏷️', 'Shtrix-kod skaneri']], out: [['🖥️', 'Monitor'], ['🖨️', 'Printer'], ['🔊', 'Kolonka'], ['🎧', 'Quloqchin'], ['📽️', 'Proyektor']], mem: [['💾', 'Fleshka'], ['🗄️', 'Qattiq disk'], ['💽', 'CD disk'], ['🃏', 'Xotira kartasi'], ['☁️', 'Bulutli xotira']] };
KM.games.add({ id: 'kirchiq', t: 'Kiritish yoki chiqarish?', d: 'Qurilmalarni turiga qarab savatchalarga ajratish', band: 'b', skill: 'Kompyuter qurilmalari', ic: '🧺', c1: '#bbf7d0', c2: '#16a34a', levels: 4,
  how: lv => lv < 4 ? 'Qurilma ma\'lumotni kompyuterga <b>kiritadimi</b> yoki kompyuterdan <b>chiqaradimi</b>?' : 'Endi uchinchi savatcha ham bor: ma\'lumotni <b>saqlaydigan</b> qurilmalar.',
  play(host, lv, api) {
    const mk = (a, b, word) => a.map(x => ({ ic: x[0], t: x[1], b, why: x[2] || (x[1] + ' ma\'lumotni ' + word) }));
    const ins = mk(IO.in, 'in', 'kompyuterga KIRITADI'), outs = mk(IO.out, 'out', 'kompyuterdan CHIQARADI'), mems = mk(IO.mem, 'mem', 'SAQLAYDI');
    const n = [6, 8, 10, 10][lv - 1];
    const items = lv < 4 ? U.shuffle(U.pick(ins, Math.ceil(n / 2)).concat(U.pick(outs, Math.floor(n / 2)))) : U.shuffle(U.pick(ins, 4).concat(U.pick(outs, 3), U.pick(mems, 3)));
    const bins = [{ k: 'in', ic: '⬅️💻', t: 'Kiritish', s: 'kompyuterga kiradi' }, { k: 'out', ic: '💻➡️', t: 'Chiqarish', s: 'kompyuterdan chiqadi' }].concat(lv === 4 ? [{ k: 'mem', ic: '🗃️', t: 'Saqlash', s: 'xotira qurilmasi' }] : []);
    KM.games.sorter(host, api, items, bins);
  } });

/* 4. Robot yo'li (algoritm) */
KM.games.add({ id: 'robot', t: 'Robot yo\'li', d: 'Buyruqlar ketma-ketligini tuzib, robotni manzilga olib borish', band: 'b', skill: 'Algoritm', ic: '🤖', c1: '#ddd6fe', c2: '#7c3aed', levels: 5,
  how: lv => lv < 3 ? 'Strelkalar bilan dastur tuzing va ▶ ni bosing. Robot 🏁 ga yetsin.' : 'Avval hamma ⭐ ni yig\'ib, keyin 🏁 ga boring. Devorlar 🧱 dan o\'tib bo\'lmaydi.',
  play(host, lv, api) {
    const CF = [[4, 0, 0], [5, 3, 0], [5, 5, 1], [6, 7, 2], [6, 9, 2]][lv - 1], N = CF[0], ROUNDS = 2;
    let round = 0, M, prog = [], running = false, alive = true;
    const D = { u: [0, -1, '⬆️'], d: [0, 1, '⬇️'], l: [-1, 0, '⬅️'], r: [1, 0, '➡️'] };
    function gen() {
      for (let tries = 0; tries < 400; tries++) {
        const cells = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells.push([x, y]);
        const sh = U.shuffle(cells), start = sh[0], flag = sh[1], coins = sh.slice(2, 2 + CF[2]), walls = sh.slice(2 + CF[2], 2 + CF[2] + CF[1]);
        if (Math.abs(start[0] - flag[0]) + Math.abs(start[1] - flag[1]) < N - 1) continue;
        const W = new Set(walls.map(c => c + '')), seen = new Set([start + '']), q = [start];
        while (q.length) { const [x, y] = q.shift(); for (const k in D) { const nx = x + D[k][0], ny = y + D[k][1], key = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= N || ny >= N || W.has(key) || seen.has(key)) continue; seen.add(key); q.push([nx, ny]); } }
        if (seen.has(flag + '') && coins.every(c => seen.has(c + ''))) return { start, flag, coins, W };
      }
      return { start: [0, 0], flag: [N - 1, N - 1], coins: [], W: new Set() };
    }
    host.innerHTML = '<div class="gr"><div class="gr-board" id="grb" style="--n:' + N + '"></div><div class="gr-side"><div class="gr-prog" id="grp" aria-label="Dastur"></div><div class="gr-keys">' + Object.entries(D).map(([k, v]) => '<button class="gr-k" data-k="' + k + '" aria-label="' + ({ u: 'Yuqoriga', d: 'Pastga', l: 'Chapga', r: 'O\'ngga' })[k] + '">' + v[2] + '</button>').join('') + '</div><div class="gr-acts"><button class="btn" data-a="back">⌫ O\'chirish</button><button class="btn" data-a="clr">Tozalash</button><button class="btn pri" data-a="run">▶ Ishga tushir</button></div><p class="gr-msg" id="grm" aria-live="polite"></p></div></div>';
    const B = host.querySelector('#grb'), Pg = host.querySelector('#grp'), msg = t => { host.querySelector('#grm').textContent = t; };
    function draw(pos, got) {
      let s = '';
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = x + ',' + y, c = M.W.has(k) ? '🧱' : (M.flag + '' === k ? '🏁' : M.coins.some(c => c + '' === k) && !got.has(k) ? '⭐' : ''); s += '<div class="gr-c' + (M.W.has(k) ? ' w' : '') + '">' + c + '</div>'; }
      B.innerHTML = s + '<div class="gr-bot" style="--x:' + pos[0] + ';--y:' + pos[1] + '">🤖</div>';
    }
    const drawProg = () => { Pg.innerHTML = prog.length ? prog.map(k => '<span>' + D[k][2] + '</span>').join('') : '<em>Dastur bo\'sh: strelkalarni bosing</em>'; };
    function newRound() { M = gen(); prog = []; draw(M.start, new Set()); drawProg(); msg(''); api.step(round, ROUNDS); }
    const add = k => { if (running || prog.length >= 20) return; prog.push(k); api.tap(); drawProg(); };
    host.querySelector('.gr-keys').onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) add(b.dataset.k); };
    host.querySelector('.gr-acts').onclick = async ev => {
      const a = ev.target.closest('[data-a]'); if (!a || running) return; a.blur();
      if (a.dataset.a === 'back') { prog.pop(); drawProg(); return; }
      if (a.dataset.a === 'clr') { prog = []; drawProg(); return; }
      if (!prog.length) return msg('Avval dastur tuzing!');
      running = true; let p = M.start.slice(); const got = new Set(); let ok = true;
      for (let i = 0; i < prog.length && alive; i++) {
        Pg.children[i] && Pg.children[i].classList.add('cur');
        const nx = p[0] + D[prog[i]][0], ny = p[1] + D[prog[i]][1];
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || M.W.has(nx + ',' + ny)) { ok = false; B.querySelector('.gr-bot').classList.add('bump'); msg('Voy! Robot ' + (M.W.has(nx + ',' + ny) ? 'devorga' : 'chetga') + ' urildi. ' + (i + 1) + '-buyruqni tekshiring.'); break; }
        p = [nx, ny]; if (M.coins.some(c => c + '' === p + '')) got.add(p + '');
        draw(p, got); await U.sleep(330);
      }
      if (!alive) return;
      await U.sleep(250);
      if (ok && p + '' === M.flag + '' && got.size === M.coins.length) { api.ok(B); round++; msg('Barakalla! 🎉'); await U.sleep(700); running = false; if (round >= ROUNDS) { api.step(1, 1); api.done(); } else newRound(); return; }
      if (ok) msg(got.size < M.coins.length ? 'Hamma yulduzlar yig\'ilmadi. Dasturni o\'zgartiring.' : 'Robot 🏁 ga yetmadi. Dasturni davom ettiring.');
      api.miss(B); await U.sleep(900); draw(M.start, new Set()); drawProg(); running = false;
    };
    const key = ev => { const m = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[ev.key]; if (m && !ev.target.closest('input,textarea')) { ev.preventDefault(); add(m); } };
    document.addEventListener('keydown', key);
    newRound();
    return () => { alive = false; document.removeEventListener('keydown', key); };
  } });

/* 5. Klaviatura ustasi */
const WORDS = [['kod', 'bit', 'net', 'web', 'fayl', 'disk', 'sayt', 'chip', 'chat'], ['ekran', 'robot', 'parol', 'dastur', 'printer', 'kursor', 'papka', 'tarmoq'], ['internet', 'kompyuter', 'algoritm', 'klaviatura', 'monitor', 'brauzer', 'protsessor']];
KM.games.add({ id: 'klav', t: 'Klaviatura ustasi', d: 'Harf va so\'zlarni tez va to\'g\'ri terish', band: 'b', skill: 'Klaviatura', ic: '⌨️', c1: '#fbcfe8', c2: '#db2777', levels: 4,
  how: lv => ['Asosiy qatordagi harflar: tugmani bosing (ekrandagi yoki haqiqiy klaviaturada).', 'Hamma harflar. Vaqt tugamasidan bosing!', 'Qisqa so\'zlarni teriing.', 'Uzun so\'zlar. Diqqat bilan!'][lv - 1].replace('teriing', 'tering'),
  play(host, lv, api) {
    const N = lv < 3 ? 12 : 8, T = [6, 5, 9, 13][lv - 1] * 1000;
    const pool = lv === 1 ? 'asdfjkl'.split('') : lv === 2 ? 'abcdefghijklmnopqrstuvwxyz'.split('') : lv === 3 ? WORDS[0].concat(WORDS[1].slice(0, 3)) : WORDS[1].concat(WORDS[2]);
    const targets = Array.from({ length: N }, () => pool[Math.floor(Math.random() * pool.length)]);
    let i = 0, pos = 0, tm = null, t0 = 0, raf = null, alive = true;
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    host.innerHTML = '<div class="gk"><div class="gk-t" id="gkt"></div><div class="gk-time"><i id="gki"></i></div><div class="gk-kb">' + rows.map(r => '<div>' + r.split('').map(c => '<button class="gk-k' + ('asdfjkl'.includes(c) && lv === 1 ? ' home' : '') + '" data-c="' + c + '">' + c + '</button>').join('') + '</div>').join('') + '</div></div>';
    const T_ = host.querySelector('#gkt'), I = host.querySelector('#gki');
    const show = () => { const w = targets[i]; T_.innerHTML = w.split('').map((c, k) => '<span class="' + (k < pos ? 'done' : k === pos ? 'cur' : '') + '">' + c + '</span>').join(''); host.querySelectorAll('.gk-k').forEach(b => b.classList.toggle('hint', b.dataset.c === w[pos])); };
    const tick = () => { if (!alive) return; const p = Math.min(1, (Date.now() - t0) / T); I.style.width = (100 - p * 100) + '%'; if (p >= 1) { api.miss(T_); next(); return; } raf = requestAnimationFrame(tick); };
    function next() { cancelAnimationFrame(raf); i++; pos = 0; api.step(i, N); if (i >= N) { alive = false; host.querySelectorAll('.gk-k').forEach(b => b.classList.remove('hint')); return api.done(); } t0 = Date.now(); show(); raf = requestAnimationFrame(tick); }
    function press(c) {
      if (!alive) return; const w = targets[i], b = host.querySelector('.gk-k[data-c="' + c + '"]');
      if (c === w[pos]) { pos++; if (b) { b.classList.add('pr'); setTimeout(() => b.classList.remove('pr'), 120); } if (pos >= w.length) { api.ok(T_); next(); } else { api.tap(); show(); } }
      else api.miss(b || T_);
    }
    host.querySelector('.gk-kb').onclick = ev => { const b = ev.target.closest('[data-c]'); if (b) press(b.dataset.c); };
    const key = ev => { if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return; const c = ev.key.toLowerCase(); if (/[a-z]/.test(c)) { ev.preventDefault(); press(c); } };
    document.addEventListener('keydown', key);
    api.step(0, N); t0 = Date.now(); show(); raf = requestAnimationFrame(tick);
    return () => { alive = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); };
  } });

/* 6. IT xotira kartalari */
const MEM = [['💻', 'Noutbuk'], ['🖥️', 'Monitor'], ['⌨️', 'Klaviatura'], ['🖱️', 'Sichqoncha'], ['🖨️', 'Printer'], ['💾', 'Disket'], ['📱', 'Smartfon'], ['🎧', 'Quloqchin'], ['📷', 'Kamera'], ['🔋', 'Batareya'], ['📡', 'Antenna'], ['🤖', 'Robot']];
KM.games.add({ id: 'xotira', t: 'IT xotira kartalari', d: 'Yopiq kartalar orasidan bir xil juftlarni topish', band: 'b', skill: 'Xotira va diqqat', ic: '🃏', c1: '#fed7aa', c2: '#ea580c', levels: 4,
  how: 'Ikkita kartani oching. Bir xil bo\'lsa, ochiq qoladi.',
  play(host, lv, api) {
    const P = [3, 4, 6, 8][lv - 1], cards = U.shuffle(U.pick(MEM, P).flatMap((m, i) => [{ i, m }, { i, m }]));
    let open = [], got = 0, tries = 0, lock = false;
    host.innerHTML = '<div class="gc" style="--cols:' + (P <= 3 ? 3 : 4) + '">' + cards.map((c, k) => '<button class="gc-c" data-k="' + k + '" aria-label="Yopiq karta"><span class="gc-f">?</span><span class="gc-b"><span>' + c.m[0] + '</span><b>' + e(c.m[1]) + '</b></span></button>').join('') + '</div>';
    api.step(0, P);
    host.querySelector('.gc').onclick = ev => {
      const b = ev.target.closest('.gc-c'); if (!b || lock || b.classList.contains('up')) return;
      b.classList.add('up'); b.setAttribute('aria-label', cards[+b.dataset.k].m[1]); open.push(b); api.tap();
      if (open.length < 2) return;
      tries++; const [a, c] = open; open = [];
      if (cards[+a.dataset.k].i === cards[+c.dataset.k].i) { a.classList.add('ok'); c.classList.add('ok'); api.ok(c); got++; api.step(got, P); if (got === P) { const extra = tries - P; setTimeout(() => api.done(extra <= Math.ceil(P / 3) ? 3 : extra <= P ? 2 : 1), 450); } }
      else { lock = true; setTimeout(() => { a.classList.remove('up'); c.classList.remove('up'); a.setAttribute('aria-label', 'Yopiq karta'); c.setAttribute('aria-label', 'Yopiq karta'); lock = false; }, 850); }
    };
  } });
}
