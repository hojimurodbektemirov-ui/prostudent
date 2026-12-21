/* Tez yozish: 10 barmoq bilan yozish darslari.
   Ekrandagi klaviatura har bir barmoq zonasini rangda ko'rsatadi, keyingi tugma va qaysi barmoq bilan bosish yoziladi.
   Natija: tezlik (so'z/daqiqa, 5 belgi = 1 so'z), aniqlik va 3 tagacha yulduz. Progress: KM.store.s.typing */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const S = () => KM.store.s, T = () => { const t = S().typing = S().typing || {}; t.done = t.done || {}; return t; };

  /* ---------- Klaviatura va barmoqlar ---------- */
  const ROWS = [
    ['`1234567890-=', 0],
    ['qwertyuiop[]', 1],
    ['asdfghjkl;\'', 2],
    ['zxcvbnm,./', 3]
  ];
  const FINGER = {};
  [['`1qaz', 'l5'], ['2wsx', 'l4'], ['3edc', 'l3'], ['45rtfgvb', 'l2'], ['67yuhjnm', 'r2'], ['8ik,', 'r3'], ['9ol.', 'r4'], ['0-=p[];\'/', 'r5']]
    .forEach(([ks, f]) => ks.split('').forEach(k => { FINGER[k] = f; }));
  FINGER[' '] = 'th';
  const FN = { l5: 'chap jimjiloq', l4: 'chap nomsiz', l3: 'chap o\'rta', l2: 'chap ko\'rsatkich', r2: 'o\'ng ko\'rsatkich', r3: 'o\'ng o\'rta', r4: 'o\'ng nomsiz', r5: 'o\'ng jimjiloq', th: 'bosh barmoq' };
  const SHIFTED = { '"': '\'', ':': ';', '<': ',', '>': '.', '?': '/', '!': '1' };
  const baseKey = c => SHIFTED[c] || c.toLowerCase();

  /* ---------- So'zlar (o'zbekcha, lotin) ---------- */
  const WORDS = ('ota ona aka uka opa ish kun tun yil oy suv non osh gul yer tog\' dala shahar qishloq maktab sinf dars kitob daftar qalam ruchka doska ' +
    'stol stul eshik deraza uy hovli bog\' daraxt olma anor uzum qovun tarvuz sabzi piyoz kartoshka guruch shakar tuz choy sut ' +
    'kompyuter klaviatura sichqoncha monitor printer dastur fayl papka internet sayt parol tarmoq robot kod xato algoritm ' +
    'bilim ilm fan tarix adabiyot matematika fizika kimyo biologiya ingliz til so\'z gap harf raqam son hisob savol javob ' +
    'yaxshi chiroyli katta kichik yangi eski tez sekin oson qiyin issiq sovuq baland past uzun qisqa ' +
    'bor yo\'q ha va bilan uchun lekin endi hali doim bugun ertaga kecha hozir ' +
    'kel bor o\'qi yoz ayt ko\'r eshit o\'yla bil ishla yugur sakra yur tur o\'tir ' +
    'do\'st sinfdosh ustoz o\'quvchi oila vatan tinchlik baxt omad sog\'liq kuch g\'alaba ' +
    'qor yomg\'ir quyosh oy yulduz osmon dengiz daryo ko\'l qum tosh shamol bulut ' +
    'qizil sariq yashil ko\'k oq qora jigarrang pushti binafsha ' +
    'dushanba seshanba chorshanba payshanba juma shanba yakshanba ' +
    'salom rahmat iltimos kechirasiz xayr marhamat').split(' ');
  const SENTENCES = [
    'Bugun maktabda informatika darsi bor.', 'Men har kuni kitob o\'qiyman.', 'Kompyuter bizning yaqin yordamchimiz.',
    'Parolni hech kimga aytmang.', 'Ustozimiz bizga yangi dastur ko\'rsatdi.', 'Robot buyruqlarni ketma-ket bajaradi.',
    'Toshkent O\'zbekistonning poytaxti.', 'Kuzda daraxt barglari sarg\'ayadi.', 'Do\'stim bilan birga loyiha qildik.',
    'Internetda faqat ishonchli saytlardan foydalaning.', 'Tez yozish uchun barmoqlar o\'z joyida turadi.',
    'Har bir xato yangi bilim beradi.', 'Biz sinfda jamoa bo\'lib ishlaymiz.', 'Yaxshi kod oddiy va tushunarli bo\'ladi.',
    'Ertalab badantarbiya qilish foydali.', 'Kutubxonada juda ko\'p qiziqarli kitoblar bor.'
  ];

  /* ---------- Darslar ---------- */
  const HOME = 'asdfjkl;', TOP = 'qwertyuiop', BOT = 'zxcvbnm,./';
  const L = (id, t, keys, newK, kind, extra) => Object.assign({ id, t, keys, newK, kind }, extra || {});
  const STAGES = [
    { k: 'asosiy', t: 'Asosiy qator', d: 'Barmoqlar doim shu qatorga qaytadi. F va J tugmalaridagi bo\'rtiqlarni his qiling.', ls: [
      L('a1', 'F va J', 'fj ', 'fj', 'drill'),
      L('a2', 'D va K', 'fjdk ', 'dk', 'drill'),
      L('a3', 'S va L', 'fjdksl ', 'sl', 'drill'),
      L('a4', 'A va ;', 'asdfjkl; ', 'a;', 'drill'),
      L('a5', 'G va H', 'asdfghjkl; ', 'gh', 'drill'),
      L('a6', 'Asosiy qator so\'zlari', 'asdfghjkl ', '', 'words')
    ] },
    { k: 'yuqori', t: 'Yuqori qator', d: 'Barmoq yuqoriga chiqadi va darhol asosiy qatorga qaytadi.', ls: [
      L('y1', 'E va I', 'asdfghjklei ', 'ei', 'drill'),
      L('y2', 'R va U', 'asdfghjkleiru ', 'ru', 'drill'),
      L('y3', 'T va Y', 'asdfghjkleiruty ', 'ty', 'drill'),
      L('y4', 'W va O', 'asdfghjkleirutywo ', 'wo', 'drill'),
      L('y5', 'Q va P', 'asdfghjklqwertyuiop ', 'qp', 'drill'),
      L('y6', 'Ikki qator so\'zlari', 'asdfghjklqwertyuiop ', '', 'words')
    ] },
    { k: 'pastki', t: 'Pastki qator', d: 'Pastga tushganda kaft qimirlamaydi, faqat barmoq egiladi.', ls: [
      L('p1', 'V va M', 'asdfghjklqwertyuiopvm ', 'vm', 'drill'),
      L('p2', 'C va vergul', 'asdfghjklqwertyuiopvmc, ', 'c,', 'drill'),
      L('p3', 'X va nuqta', 'asdfghjklqwertyuiopvmc,x. ', 'x.', 'drill'),
      L('p4', 'B va N', 'asdfghjklqwertyuiopvmc,x.bn ', 'bn', 'drill'),
      L('p5', 'Z', 'abcdefghijklmnopqrstuvwxyz,. ', 'z', 'drill'),
      L('p6', 'Hamma harflar', 'abcdefghijklmnopqrstuvwxyz ', '', 'words')
    ] },
    { k: 'ozbek', t: 'O\'zbekcha matn', d: 'O\', g\' va sh, ch harflari, katta harf (Shift) va tinish belgilari.', ls: [
      L('o1', 'O\' va G\' (apostrof)', 'abcdefghijklmnopqrstuvwxyz\' ', '\'', 'apos'),
      L('o2', 'Sh, ch, ng', 'abcdefghijklmnopqrstuvwxyz\' ', '', 'digraph'),
      L('o3', 'Katta harflar (Shift)', '', '', 'caps'),
      L('o4', 'Gaplar', '', '', 'sent'),
      L('o5', 'Raqamlar', '1234567890 ', '1234567890', 'nums'),
      L('o6', 'Bir daqiqalik sinov', '', '', 'test', { time: 60 })
    ] }
  ];
  const ALL = STAGES.flatMap(s => s.ls.map(l => Object.assign(l, { st: s })));
  const TARGET = { asosiy: 12, yuqori: 15, pastki: 18, ozbek: 20 };

  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fits = (w, keys) => w.split('').every(c => keys.includes(c));
  function makeText(l) {
    const keys = l.keys;
    if (l.kind === 'drill') {
      const letters = keys.replace(/ /g, '').split(''), focus = (l.newK || '').split('');
      const out = [];
      focus.forEach(c => out.push(c.repeat(3), c.repeat(3)));
      if (focus.length === 2) out.push((focus[0] + focus[1]).repeat(2), (focus[1] + focus[0]).repeat(2));
      const real = WORDS.filter(w => w.length > 1 && fits(w, keys));
      while (out.join(' ').length < 120) {
        if (real.length && Math.random() < .45) out.push(rnd(real));
        else { const n = 2 + Math.floor(Math.random() * 3); let w = ''; for (let i = 0; i < n; i++) w += Math.random() < .5 && focus.length ? rnd(focus) : rnd(letters); out.push(w); }
      }
      return out.join(' ');
    }
    if (l.kind === 'words') {
      const pool = WORDS.filter(w => fits(w, keys) && !w.includes('\''));
      const out = []; while (out.join(' ').length < 140) out.push(rnd(pool.length > 8 ? pool : WORDS.filter(w => !w.includes('\''))));
      return out.join(' ');
    }
    if (l.kind === 'apos') { const pool = WORDS.filter(w => w.includes('\'')); const out = []; while (out.join(' ').length < 130) out.push(rnd(pool)); return out.join(' '); }
    if (l.kind === 'digraph') { const pool = WORDS.filter(w => /sh|ch|ng/.test(w)); const out = []; while (out.join(' ').length < 130) out.push(rnd(pool)); return out.join(' '); }
    if (l.kind === 'caps') { const cap = w => w[0].toUpperCase() + w.slice(1); const pool = ['Toshkent', 'Samarqand', 'Buxoro', 'Xiva', 'Farg\'ona', 'Termiz', 'Navoiy', 'Jizzax', 'Andijon', 'Namangan', 'Qarshi', 'Nukus', 'Guliston', 'Urganch'].concat(WORDS.filter(w => w.length > 3).slice(0, 60).map(cap)); const out = []; while (out.join(' ').length < 130) out.push(rnd(pool)); return out.join(' '); }
    if (l.kind === 'sent') return shuffle(SENTENCES).slice(0, 4).join(' ');
    if (l.kind === 'nums') { const out = []; while (out.join(' ').length < 110) out.push(Math.random() < .5 ? String(1000 + Math.floor(Math.random() * 9000)) : rnd(['2026', '11', '5', '100', '365', '24', '7', '12', '60', '1991', '9', '1']) + ' ' + rnd(['kun', 'yil', 'soat', 'daqiqa', 'kitob', 'o\'quvchi', 'sinf'])); return out.join(' '); }
    return shuffle(SENTENCES).join(' ');
  }

  const stars = (l, wpm, acc) => acc >= 97 && wpm >= TARGET[l.st.k] ? 3 : acc >= 92 && wpm >= TARGET[l.st.k] * .6 ? 2 : 1;
  const unlocked = l => KM.isStaff() || ALL.indexOf(l) === 0 || !!T().done[ALL[ALL.indexOf(l) - 1].id];

  /* ---------- Bosh sahifa ---------- */
  function hub(app) {
    const t = T(), d = t.done, nDone = Object.keys(d).length, best = t.best || 0;
    const accs = Object.values(d).map(x => x.acc), avgAcc = accs.length ? Math.round(accs.reduce((a, b) => a + b, 0) / accs.length) : 0;
    const next = ALL.find(l => !d[l.id]) || ALL[ALL.length - 1];
    app.innerHTML = '<section class="ty-hero"><div class="wrap ty-hero-in"><div><p class="pill-tag"><i></i>10 barmoq bilan yozish</p><h1>Tez yozish</h1><p class="lead">Klaviaturaga qaramasdan yozishni o\'rganing. Har bir harf o\'z barmog\'iga ega: ekrandagi rangli klaviatura qaysi barmoq bilan bosishni ko\'rsatadi.</p>' +
      '<div class="acts"><a class="btn pri big" href="#tezyozish-' + next.id + '">' + (nDone ? 'Davom etish: ' : 'Boshlash: ') + e(next.t) + ' →</a><a class="btn ghost big ty-ghost" href="#tezyozish-o6">1 daqiqalik sinov</a></div></div>' +
      '<div class="ty-stats"><div><b>' + best + '</b><span>eng yaxshi tezlik<br>so\'z/daqiqa</span></div><div><b>' + (avgAcc ? avgAcc + '%' : '—') + '</b><span>o\'rtacha<br>aniqlik</span></div><div><b>' + nDone + '/' + ALL.length + '</b><span>dars<br>tugatildi</span></div></div></div></section>' +
      '<section class="band"><div class="wrap">' + handsCard() +
      STAGES.map((s, si) => '<div class="ty-stage"><div class="ty-sh"><span class="ty-n">' + (si + 1) + '</span><div><h2>' + e(s.t) + '</h2><p class="muted">' + e(s.d) + '</p></div></div><div class="ty-grid">' +
        s.ls.map(l => { const r = d[l.id], u = unlocked(l); return '<a class="ty-card' + (r ? ' done' : '') + (u ? '' : ' lock') + '" href="' + (u ? '#tezyozish-' + l.id : '#tezyozish') + '"' + (u ? '' : ' aria-disabled="true" title="Avvalgi darsni tugating"') + '><span class="ty-keys">' + (l.newK ? l.newK.split('').map(c => '<kbd class="f-' + FINGER[c] + '">' + e(c) + '</kbd>').join('') : '<kbd class="ty-w">Aa</kbd>') + '</span><b>' + e(l.t) + '</b><span class="ty-r">' + (r ? '<span class="ty-s">' + '★'.repeat(r.stars) + '<em>' + '★'.repeat(3 - r.stars) + '</em></span>' + r.wpm + ' s/d · ' + r.acc + '%' : u ? 'Boshlash →' : '🔒 Yopiq') + '</span></a>'; }).join('') + '</div></div>').join('') +
      '</div></section>';
    $$('.ty-card.lock').forEach(a => a.onclick = ev => ev.preventDefault());
  }
  function handsCard() {
    const f = [['l5', 'Jimjiloq'], ['l4', 'Nomsiz'], ['l3', 'O\'rta'], ['l2', 'Ko\'rsatkich'], ['th', 'Bosh barmoq'], ['r2', 'Ko\'rsatkich'], ['r3', 'O\'rta'], ['r4', 'Nomsiz'], ['r5', 'Jimjiloq']];
    return '<div class="ty-howto"><div><h2>To\'g\'ri o\'tirish</h2><ul><li>Belni tik tuting, ekran ko\'z balandligida bo\'lsin.</li><li>Chap ko\'rsatkich <kbd>F</kbd> da, o\'ng ko\'rsatkich <kbd>J</kbd> da turadi.</li><li>Klaviaturaga emas, ekranga qarang.</li><li>Avval aniqlik, keyin tezlik keladi.</li></ul></div><div class="ty-legend">' + f.map(x => '<span class="f-' + x[0] + '"><i></i>' + x[1] + '</span>').join('') + '</div></div>';
  }

  /* ---------- Dars sahifasi ---------- */
  let stop = null;
  function lesson(app, id) {
    const l = ALL.find(x => x.id === id); if (!l) return KM.notFound();
    if (!unlocked(l)) { location.hash = 'tezyozish'; return; }
    const i = ALL.indexOf(l), nx = ALL[i + 1];
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#tezyozish">← Tez yozish</a><h1 class="lt">' + e(l.st.t) + ': ' + e(l.t) + '</h1></div></div>' +
      '<section class="band ty-band"><div class="wrap narrow ty-wrap">' +
      '<div class="ty-live"><div><b id="tyw">0</b><span>so\'z/daqiqa</span></div><div><b id="tya">100%</b><span>aniqlik</span></div><div><b id="tyt">' + (l.time ? l.time : '0') + '</b><span>' + (l.time ? 'soniya qoldi' : 'soniya') + '</span></div><div class="ty-pbar"><i id="typ"></i></div></div>' +
      '<div class="ty-text" id="tytx" tabindex="0" aria-label="Yoziladigan matn. Shu yerni bosib yozishni boshlang"></div>' +
      '<input id="tyin" class="ty-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Shu yerda yozing">' +
      '<p class="ty-hint" id="tyh" aria-live="polite"></p>' +
      '<div class="ty-kb" id="tykb" aria-hidden="true">' + ROWS.map(([r, n]) => '<div class="ty-row r' + n + '">' + r.split('').map(c => '<span class="ty-k f-' + FINGER[c] + ('fj'.includes(c) ? ' bump' : '') + '" data-k="' + e(c) + '">' + e(c) + '</span>').join('') + '</div>').join('') + '<div class="ty-row r4"><span class="ty-k f-th sp" data-k=" ">probel</span></div></div>' +
      '<div class="ty-res" id="tyres" hidden></div>' +
      '<p class="muted ty-note">Telefonda emas, haqiqiy klaviaturada mashq qiling. Matnni bosing va yozishni boshlang: vaqt birinchi harfdan hisoblanadi.</p></div></section>';
    run();
    function run() {
      if (stop) stop();
      const text = makeText(l), N = text.length;
      let pos = 0, typed = 0, errs = 0, t0 = 0, timer = null, over = false, errAt = new Set();
      const tx = $('#tytx'), inp = $('#tyin'), res = $('#tyres');
      res.hidden = true; tx.hidden = false; $('#tykb').hidden = false;
      tx.innerHTML = text.split('').map((c, k) => '<span data-i="' + k + '"' + (c === ' ' ? ' class="spc"' : '') + '>' + (c === ' ' ? ' ' : e(c)) + '</span>').join('');
      const spans = $$('span', tx);
      const focus = () => { inp.focus({ preventScroll: true }); tx.classList.add('fo'); };
      tx.onclick = focus; inp.onblur = () => tx.classList.remove('fo'); focus();
      const show = () => {
        spans.forEach((s, k) => { s.className = (text[k] === ' ' ? 'spc ' : '') + (k < pos ? (errAt.has(k) ? 'bad' : 'ok') : k === pos ? 'cur' : ''); });
        const c = text[pos];
        $$('.ty-k').forEach(k => k.classList.remove('next', 'shift'));
        if (c != null) {
          const k = $('.ty-k[data-k="' + CSS.escape(baseKey(c)) + '"]'); if (k) k.classList.add('next');
          const up = c !== c.toLowerCase() || SHIFTED[c];
          $('#tyh').innerHTML = (c === ' ' ? 'Probel' : '<kbd>' + e(c) + '</kbd>') + ': ' + FN[FINGER[baseKey(c)]] + ' barmoq' + (up ? ' + <kbd>Shift</kbd> (boshqa qo\'l bilan)' : '');
          const cur = spans[pos]; if (cur) { const top = cur.offsetTop - tx.offsetTop; if (top > tx.clientHeight - 60) tx.scrollTop = top - 40; else if (top < tx.scrollTop) tx.scrollTop = Math.max(0, top - 40); }
        }
        $('#typ').style.width = Math.round(pos / N * 100) + '%';
      };
      const secs = () => t0 ? (Date.now() - t0) / 1000 : 0;
      const wpm = () => { const s = secs(); return s < 2 ? 0 : Math.round(((typed - errs) / 5) / (s / 60)); };
      const acc = () => typed ? Math.max(0, Math.round((typed - errs) / typed * 100)) : 100;
      const live = () => { $('#tyw').textContent = Math.max(0, wpm()); $('#tya').textContent = acc() + '%'; $('#tyt').textContent = l.time ? Math.max(0, Math.ceil(l.time - secs())) : Math.floor(secs()); if (l.time && secs() >= l.time) finish(); };
      function key(c) {
        if (over) return;
        if (!t0) { t0 = Date.now(); timer = setInterval(live, 250); }
        typed++;
        const kEl = $('.ty-k[data-k="' + CSS.escape(baseKey(c)) + '"]');
        if (kEl) { kEl.classList.add('pr'); setTimeout(() => kEl.classList.remove('pr'), 120); }
        if (c === text[pos]) { pos++; if (pos >= N) { show(); return finish(); } }
        else { errs++; errAt.add(pos); tx.classList.remove('shake'); void tx.offsetWidth; tx.classList.add('shake'); if (KM.games && KM.games.SND) KM.games.SND.tap(); }
        show(); live();
      }
      inp.oninput = () => { const v = inp.value; inp.value = ''; for (const c of v) key(c === '\u2019' || c === '`' && text[pos] === '\'' ? '\'' : c); };
      inp.onkeydown = ev => { if (ev.key === 'Backspace' || ev.key === 'Enter' || ev.key === 'Tab') { if (ev.key !== 'Tab') ev.preventDefault(); } };
      function finish() {
        if (over) return; over = true; clearInterval(timer); live();
        const w = Math.max(0, wpm()), a = acc(), s = stars(l, w, a), d = T().done, prev = d[l.id];
        const improved = !prev || s > prev.stars || (s === prev.stars && w > prev.wpm);
        if (improved) d[l.id] = { wpm: w, acc: a, stars: s, at: Date.now() };
        if (w > (T().best || 0) && a >= 85) T().best = w;
        const xp = !prev ? 5 + s * 5 : improved && s > prev.stars ? (s - prev.stars) * 5 : 0;
        if (xp) KM.store.addXP(xp); else KM.store.save();
        if (KM.store.act) KM.store.act('tezyozish', l.id, w + ' s/d');
        if (KM.games && KM.games.SND) KM.games.SND.win();
        tx.hidden = true; $('#tykb').hidden = true; $('#tyh').textContent = '';
        res.innerHTML = '<div class="gm-stars" aria-label="' + s + ' yulduz">' + [1, 2, 3].map(k => '<span class="' + (k <= s ? 'on' : '') + '">★</span>').join('') + '</div>' +
          '<h2>' + (s === 3 ? 'Ajoyib!' : s === 2 ? 'Yaxshi natija!' : 'Mashqni davom ettiring') + '</h2>' +
          '<div class="ty-sum"><div><b>' + w + '</b><span>so\'z/daqiqa</span></div><div><b>' + a + '%</b><span>aniqlik</span></div><div><b>' + errs + '</b><span>xato</span></div>' + (xp ? '<div><b>+' + xp + '</b><span>XP</span></div>' : '') + '</div>' +
          '<p class="muted">3 yulduz uchun: aniqlik kamida 97% va tezlik kamida ' + TARGET[l.st.k] + ' so\'z/daqiqa.</p>' +
          '<div class="acts"><button class="btn" id="tyag">↻ Qayta</button>' + (nx ? '<a class="btn pri" href="#tezyozish-' + nx.id + '">Keyingi: ' + e(nx.t) + ' →</a>' : '<a class="btn pri" href="#tezyozish">Barcha darslar</a>') + '</div>';
        res.hidden = false; $('#tyag').onclick = run;
      }
      show();
      stop = () => { over = true; clearInterval(timer); };
    }
    KM.onLeave(() => { if (stop) { stop(); stop = null; } });
  }

  function route(h, app) {
    const m = /^tezyozish-([a-z0-9]+)$/.exec(h);
    if (m) lesson(app, m[1]); else hub(app);
  }
  KM.typing = { route, lessons: ALL };
})();
