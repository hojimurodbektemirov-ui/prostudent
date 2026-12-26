/* Cyber bilim (#cyber): kiberxavfsizlik va tarmoq darslari. Har darsda matn, mashq va test; alohida 8 ta o'yin va lug'at.
   Manzillar: #cyber, #cyber-<dars>, #cyber-lugat, #cyber-<o'yin>[-bosqich]. Matn va savollar: content/cyber.js
   O'yinlar O'yinlar dvigatelida ishlaydi (games.js), sec: 'cyber'. Progress: store.s.cyber[dars] = { at, m: mashq, q, n } */
(function () {
  if (!KM.games || !KM.cyber) return;
  const { U } = KM.games, C = KM.cyber, e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const SEC = 'cyber', XPM = 5, XPL = 5;
  KM.games.secName[SEC] = 'Cyber bilim';
  const ALL = C.mods.flatMap(m => m.l.map(l => Object.assign(l, { mod: m }))), byId = id => ALL.find(l => l.id === id);
  const P = () => { const s = KM.store.s; return s.cyber = s.cyber || {}; };
  const doneL = l => { const p = P()[l.id]; return !!(p && p.q != null); };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } };
  const add = g => KM.games.add(Object.assign({ sec: SEC, levels: 3 }, g));

  /* Jonli viktorina uchun tayyor to'plamlar: har modulning savollari */
  if (KM.vikBank) C.mods.forEach(m => KM.vikBank.push({ id: 'cyber-' + m.id, sec: SEC, ic: m.ic, t: 'Cyber bilim: ' + m.t, qs: m.l.flatMap(l => l.q) }));

  /* ======================= Dars mashqi: juftlash, tartiblash, ajratish ======================= */
  function drill(host, m, onDone) {
    let miss = 0, over = false;
    const flash = (b, c) => { b.classList.remove('gm-ok', 'gm-bad'); void b.offsetWidth; b.classList.add(c); };
    const ok = b => { KM.games.SND.ok(); flash(b, 'gm-ok'); }, bad = b => { miss++; KM.games.SND.miss(); flash(b, 'gm-bad'); };
    const end = () => { if (over) return; over = true; onDone(miss); };
    const say = t => { const s = $('.cb-say', host); if (s) s.textContent = t; };
    const wrap = h => { host.innerHTML = '<p class="cb-task">' + e(m.d) + '</p>' + h + '<p class="cb-say" role="status"></p>'; };
    if (m.k === 'match') {
      const R = U.shuffle(m.p.map((x, i) => i)), L = U.shuffle(m.p.map((x, i) => i)); let sel = null, got = 0;
      wrap('<div class="cb-pairs"><div>' + L.map(i => '<button type="button" class="cb-it" data-l="' + i + '" aria-pressed="false">' + e(m.p[i][0]) + '</button>').join('') + '</div><div>' + R.map(i => '<button type="button" class="cb-it" data-r="' + i + '">' + e(m.p[i][1]) + '</button>').join('') + '</div></div>');
      say('Avval chapdan, keyin o\'ngdan tanlang.');
      host.onclick = ev => {
        const l = ev.target.closest('[data-l]'), r = ev.target.closest('[data-r]');
        if (l) { $$('[data-l]', host).forEach(x => { x.classList.toggle('on', x === l); x.setAttribute('aria-pressed', x === l); }); sel = l; return; }
        if (!r) return; if (!sel) return say('Avval chap tomondan tanlang.');
        if (r.dataset.r === sel.dataset.l) { got++; [sel, r].forEach(x => { x.disabled = true; x.classList.remove('on'); x.classList.add('ok'); x.dataset.n = got; }); sel = null; ok(r); say('✓ To\'g\'ri juftlik.'); if (got === m.p.length) end(); }
        else { bad(r); say('✗ Bu juft emas. Boshqasini tanlang.'); }
      };
    } else if (m.k === 'order') {
      let n = 0; wrap('<div class="cb-order">' + U.shuffle(m.s.map((x, i) => i)).map(i => '<button type="button" class="cb-it" data-i="' + i + '"><i aria-hidden="true">?</i>' + e(m.s[i]) + '</button>').join('') + '</div>');
      host.onclick = ev => {
        const b = ev.target.closest('[data-i]'); if (!b || b.disabled) return;
        if (+b.dataset.i === n) { n++; b.disabled = true; b.classList.add('ok'); $('i', b).textContent = n; ok(b); say('✓ ' + n + '-qadam.'); if (n === m.s.length) end(); }
        else { bad(b); say('✗ Hali erta. ' + (n + 1) + '-qadam qaysi?'); }
      };
    } else {
      const Q = U.shuffle(m.i); let i = 0, wait = false;
      const show = () => { wait = false; host.innerHTML = '<p class="cb-task">' + e(m.d) + '</p><div class="cb-sort"><span class="muted">' + (i + 1) + ' / ' + Q.length + '</span><p class="cb-card">' + e(Q[i][0]) + '</p><div class="cb-2">' + m.c.map((t, k) => '<button type="button" class="cb-it" data-c="' + k + '">' + e(t) + '</button>').join('') + '</div></div><p class="cb-say" role="status"></p><div class="acts cb-nx" hidden><button type="button" class="btn pri" data-nx="1">' + (i + 1 < Q.length ? 'Keyingisi →' : 'Tugatish') + '</button></div>'; };
      host.onclick = ev => {
        const b = ev.target.closest('[data-c]');
        if (b && !wait) { wait = true; const q = Q[i], good = +b.dataset.c === q[1]; if (good) ok(b); else bad(b); $$('[data-c]', host).forEach(x => { x.disabled = true; if (+x.dataset.c === q[1]) x.classList.add('ok'); }); say((good ? '✓ ' : '✗ ') + (q[2] || '')); $('.cb-nx', host).hidden = false; $('[data-nx]', host).focus({ preventScroll: true }); return; }
        if (ev.target.closest('[data-nx]')) { i++; if (i < Q.length) { show(); $('[data-c]', host).focus({ preventScroll: true }); } else { $('.cb-nx', host).hidden = true; end(); } }
      };
      show();
    }
  }

  /* ======================= O'yinlar ======================= */
  /* Savol-javob oqimi: q → { h: html, opts: [[yozuv, to'g'rimi]], why } */
  function flow(host, api, qs, view, ms) {
    let i = 0, busy = false, alive = true;
    const show = () => { api.step(i, qs.length); host.innerHTML = view(qs[i]) + '<p class="tf-why" role="status"></p>'; };
    host.onclick = ev => {
      const b = ev.target.closest('[data-a]'); if (!b || busy) return; busy = true;
      const q = qs[i], good = b.dataset.a === String(q.a); if (good) api.ok(b); else api.miss(b);
      $$('[data-a]', host).forEach(x => { if (x.dataset.a === String(q.a)) x.classList.add('cb-right'); });
      $('.tf-why', host).textContent = (good ? '✓ ' : '✗ ') + q.why;
      setTimeout(() => { if (!alive) return; busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, good ? ms || 1700 : (ms || 1700) + 1300);
    };
    show(); return () => { alive = false; };
  }

  /* 1. Sir qutisi */
  const SIR = [
    [['🎨', 'Sevimli rangim', 0, 'Rang bilan sizni topib bo\'lmaydi.'], ['🏠', 'Uy manzilim', 1, 'Manzil bilan uyingizni topish mumkin.'], ['🔑', 'Parolim', 1, 'Parol hech kimga aytilmaydi.'], ['🐱', 'Mushukni yaxshi ko\'raman', 0, 'Bu xavfsiz gap.'], ['📞', 'Onamning telefon raqami', 1, 'Raqamni begonaga bermang.'], ['⚽', 'Futbolni yoqtiraman', 0, 'Bemalol aytsa bo\'ladi.']],
    [['🏫', 'Maktabim raqami', 1, 'Maktab nomi bilan sizni kutib olishlari mumkin.'], ['🍎', 'Eng mazali meva: olma', 0, 'Bu sir emas.'], ['🕒', 'Bugun kechgacha uyda yolg\'izman', 1, 'Buni begona bilmasligi kerak.'], ['📚', 'Yaqinda o\'qigan ertagim', 0, 'Kitob haqida gaplashish yaxshi.'], ['💳', 'Otamning kartasi rasmi', 1, 'Karta rasmini hech kimga yubormang.'], ['🎵', 'Yoqtirgan qo\'shig\'im', 0, 'Bemalol aytsa bo\'ladi.']],
    [['📸', 'Maktab formasidagi rasmim', 1, 'Formada maktab nomi ko\'rinishi mumkin.'], ['🗺️', 'Hozir turgan joyim xaritada', 1, 'Joylashuvni faqat oilangiz bilishi kerak.'], ['🧩', 'O\'yindagi 3-bosqich qiyin ekan', 0, 'O\'yin haqida gaplashsa bo\'ladi.'], ['✈️', 'Ertaga butun oila sayohatga ketamiz', 1, 'Uy bo\'sh qolishini begonalar bilmasin.'], ['🌧️', 'Yomg\'irni yaxshi ko\'raman', 0, 'Bu xavfsiz gap.'], ['🔢', 'Telefonimga kelgan kod', 1, 'Kod bilan akkauntingizga kirishadi.']]
  ];
  add({ id: 'cbsir', t: 'Sir qutisi', d: 'Notanish odamga nimani aytsa bo\'ladi, nima esa sir?', band: 'b', skill: 'Shaxsiy ma\'lumot', ic: '🤫', c1: '#fbcfe8', c2: '#db2777',
    how: lv => ['Internetda notanish odam bilan gaplashyapsiz. Kartani to\'g\'ri tugmaga ajrating.', 'Endi qiyinroq. O\'ylab bosing.', 'Diqqat! Ba\'zi gaplar oddiy ko\'rinadi, lekin sir.'][lv - 1],
    play: (host, lv, api) => flow(host, api, U.shuffle(SIR[lv - 1]).map(x => ({ ic: x[0], t: x[1], a: x[2], why: x[3] })), q => '<div class="tf"><div class="tf-card"><span class="cb-em" aria-hidden="true">' + q.ic + '</span>' + e(q.t) + '</div><div class="tf-btns"><button class="t" data-a="0">Aytsa bo\'ladi</button><button class="f" data-a="1">Bu sir</button></div></div>') });

  /* 2. Fishing detektivi: shubhali joylarni topish. Qism: 'oddiy matn' yoki [matn, shubhalimi, izoh] */
  const FISH = [
    [
      { k: 'Telegram xabari', p: [['Yutuq markazi 🎁', 1, 'Bunday rasmiy xizmat yo\'q, nomi mavhum.'], '\n', ['Salom!', 0], ' ', ['Siz telefon yutdingiz', 1, 'Qatnashmagan o\'yinda yutib bo\'lmaydi.'], '. ', ['Faqat 10 daqiqa qoldi!', 1, 'Shoshiltirish o\'ylashga vaqt qoldirmaydi.'], '\n', ['Rahmat', 0], '. ', ['Kelgan kodni shu yerga yozing', 1, 'Kod akkauntingizga kirish uchun kerak.']] },
      { k: 'SMS', p: [['+998 90 ••• 11 22', 1, 'Bank oddiy telefon raqamidan yozmaydi.'], '\n', ['Hurmatli mijoz', 0], ', ', ['kartangiz bloklandi', 1, 'Qo\'rqitish usuli.'], '. ', ['Ochish uchun havola:', 0], ' ', ['namunabank.uz-karta.click', 1, 'Egasi uz-karta.click, bank emas.']] }
    ],
    [
      { k: 'Email', p: ['Kimdan: ', ['xavfsizlik@namunabank.help-uz.com', 1, '@ dan keyingi domen egasi help-uz.com.'], '\nMavzu: ', ['OXIRGI OGOHLANTIRISH!!!', 1, 'Katta harflar va undovlar bosim uchun.'], '\n\n', ['Assalomu alaykum', 0], '.\n', ['Hisobingiz 1 soatda o\'chiriladi', 1, 'Muddat bilan qo\'rqitish.'], '.\nIlova: ', ['hisobot.pdf.exe', 1, 'Oxiri .exe, demak bu dastur.'], '\n\n', ['Hurmat bilan, xizmat', 0]] },
      { k: 'Guruhdagi e\'lon', p: [['Sinfdoshlar', 0], ', ', ['do\'stimning qizi tanlovda', 0], ', ovoz bering: ', ['ovoz-ber.top/tanlov', 1, 'Notanish domen, tanlovning rasmiy sayti emas.'], '\n', ['Telefon raqam va kelgan kodni kiriting', 1, 'Ovoz berish uchun kod kerak emas: akkaunt o\'g\'irlanadi.'], '\n', ['Ovoz berganga 50 000 so\'m', 1, 'Pul va\'dasi qarmoqdagi yem.'], '\n', ['Oldindan rahmat', 0]] }
    ],
    [
      { k: 'Sayt sahifasi', p: ['🔒 ', ['https://', 0], ['kabinet-rnaktab.uz', 1, 'maktab emas: r va n harflari m ga o\'xshatilgan.'], ['/kirish', 0], '\n\n', ['Elektron kundalik', 0], '\n', ['Login', 0], '\n', ['Parol', 0], '\n', ['Karta raqami va CVV', 1, 'Kundalikka kirish uchun karta kerak emas.'], '\n', ['Parolni ikki marta kiriting, birinchisi xato', 1, 'Soxta sahifa shu yo\'l bilan ko\'proq parol yig\'adi.']] },
      { k: 'Ish taklifi', p: [['HR bo\'limi', 0], ':\n', ['Kuniga 1 soat, oyiga 15 000 000 so\'m', 1, 'Haddan tashqari yaxshi shart.'], '\n', ['Vazifa: videolarga layk bosish', 1, 'Bunday «ish» ko\'pincha pul yig\'ish sxemasi.'], '\n', ['Ish vaqti erkin', 0], '\n', ['Boshlash uchun 100 000 so\'m to\'lang', 1, 'Ish beruvchi ishchidan pul so\'ramaydi.'], '\n', ['Hujjat: ariza.apk', 1, 'Ariza ilova bo\'lib kelmaydi, bu zararli dastur.']] }
    ]
  ];
  add({ id: 'cbfish', t: 'Fishing detektivi', d: 'Xabar va saytlardagi shubhali joylarni topib, bosish', band: 'o', skill: 'Fishing', ic: '🔎', c1: '#fde68a', c2: '#e8590c',
    how: lv => ['Xabardagi hamma shubhali joyni bosing. Oddiy so\'zlarga tegmang.', 'Email va guruh e\'loni. Manzil va fayl nomlariga qarang.', 'Ustalar uchun: sayt manzili va «ish taklifi».'][lv - 1],
    play(host, lv, api) {
      const D = FISH[lv - 1], total = D.reduce((a, d) => a + d.p.filter(x => x[1] === 1).length, 0); let k = 0, got = 0, alive = true;
      const show = () => {
        const d = D[k], left = () => d.p.filter(x => x[1] === 1).length - $$('.cb-ph.ok', host).length;
        host.innerHTML = '<div class="cb-doc"><div class="cb-doc-h">' + e(d.k) + '<span id="cbl"></span></div><div class="cb-doc-b">' + d.p.map((x, i) => typeof x === 'string' ? e(x).replace(/\n/g, '<br>') : '<button type="button" class="cb-ph" data-i="' + i + '">' + e(x[0]) + '</button>').join('') + '</div></div><ul class="cb-found" aria-live="polite"></ul><p class="tf-why" id="cbw" role="status"></p>';
        $('#cbl', host).textContent = 'Qoldi: ' + left();
        host.onclick = ev => {
          const b = ev.target.closest('.cb-ph'); if (!b || b.disabled) return; const x = d.p[+b.dataset.i];
          if (!x[1]) { api.miss(b); $('#cbw', host).textContent = '«' + x[0] + '» o\'zi shubhali emas.'; return; }
          b.disabled = true; b.classList.add('ok'); api.ok(b); got++; api.step(got, total); $('#cbw', host).textContent = '';
          $('.cb-found', host).insertAdjacentHTML('beforeend', '<li><b>' + e(x[0]) + '</b> ' + e(x[2]) + '</li>'); $('#cbl', host).textContent = 'Qoldi: ' + left();
          if (!left()) setTimeout(() => {
            if (!alive) return; $('#cbw', host).innerHTML = '<button type="button" class="btn pri" id="cbn">' + (k + 1 < D.length ? 'Keyingi xabar →' : 'Tugatish') + '</button>';
            $('#cbn', host).onclick = () => { if (++k < D.length) show(); else api.done(); };
          }, 500);
        };
      };
      api.step(0, total); show(); return () => { alive = false; };
    } });

  /* 3. Shifr ustasi */
  const WORDS = ['PAROL', 'KALIT', 'TARMOQ', 'VIRUS', 'HIMOYA', 'ROUTER', 'XAKER', 'SERVER', 'MAXFIY', 'BAYROQ', 'QALQON'];
  const sh = (s, k) => s.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 2600) % 26 + 65)).replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + k + 2600) % 26 + 97));
  add({ id: 'cbshifr', t: 'Shifr ustasi', d: 'Sezar g\'ildiragini aylantirib, yashirin so\'zni ochish', band: 'o', skill: 'Kriptografiya', ic: '🗝️', c1: '#ddd6fe', c2: '#6a4ce2',
    how: lv => ['Kalit noma\'lum. G\'ildirakni suring: ma\'noli so\'z chiqqanda «Topdim»ni bosing.', 'Kalit ma\'lum. Har harfni orqaga surib, so\'zni o\'zingiz yozing.', 'Vijener shifri: har harfning o\'z kaliti bor. To\'g\'ri harfni tanlang.'][lv - 1],
    play(host, lv, api) {
      const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', strip = k => '<div class="cb-abc" aria-hidden="true"><div>' + AB.split('').map(c => '<span>' + c + '</span>').join('') + '</div><div>' + AB.split('').map(c => '<span>' + sh(c, k) + '</span>').join('') + '</div></div>';
      let i = 0, alive = true; const T = f => setTimeout(() => { if (alive) f(); }, 900), next = (n, show) => T(() => { i++; if (i >= n) { api.step(1, 1); api.done(); } else show(); });
      if (lv === 3) {
        const [w, key] = U.pick([['TARMOQ', 'BED'], ['HIMOYA', 'FACE'], ['SERVER', 'DEB'], ['BAYROQ', 'CAFE']], 1)[0], ks = w.split('').map((c, j) => AB.indexOf(key[j % key.length])), ct = w.split('').map((c, j) => sh(c, ks[j]));
        const show = () => {
          api.step(i, w.length); const opts = U.shuffle([w[i]].concat(U.pick(AB.split('').filter(c => c !== w[i]), 3)));
          host.innerHTML = '<div class="cb-ci"><p class="muted">Kalit so\'z: <b>' + key + '</b></p><div class="cb-vg">' + ct.map((c, j) => '<div class="' + (j === i ? 'on' : '') + '"><small>' + key[j % key.length] + ' = ' + ks[j] + '</small><b>' + c + '</b><span>' + (j < i ? w[j] : '?') + '</span></div>').join('') + '</div><p class="cb-task"><b>' + ct[i] + '</b> harfini ' + ks[i] + ' qadam <b>orqaga</b> suring.</p><div class="hk-opts">' + opts.map(o => '<button type="button" data-o="' + o + '">' + o + '</button>').join('') + '</div>' + '<div class="cb-abc one" aria-hidden="true"><div>' + AB.split('').map(c => '<span' + (c === ct[i] ? ' class="on"' : '') + '>' + c + '</span>').join('') + '</div></div></div>';
        };
        let busy = false; host.onclick = ev => { const b = ev.target.closest('[data-o]'); if (!b || busy) return; if (b.dataset.o === w[i]) { busy = true; api.ok(b); next(w.length, () => { busy = false; show(); }); } else api.miss(b); };
        show(); return () => { alive = false; };
      }
      const qs = U.pick(WORDS, 4).map(w => ({ w, k: U.rint(2, lv === 1 ? 24 : 5) }));
      const show = () => {
        const q = qs[i], ct = sh(q.w, q.k); let busy = false; api.step(i, qs.length);
        if (lv === 1) {
          host.innerHTML = '<div class="cb-ci"><p class="muted">Ushlangan xabar</p><p class="cb-ct">' + ct + '</p><p class="cb-pt" id="cbp" aria-live="polite"></p><label class="cb-sl">Kalit: <b id="cbk">0</b><input type="range" min="0" max="25" value="0" id="cbr"></label><div id="cbs"></div><button type="button" class="btn pri big" id="cbg">Topdim</button></div>';
          const r = $('#cbr', host), upd = () => { $('#cbk', host).textContent = r.value; $('#cbp', host).textContent = sh(ct, -r.value); $('#cbs', host).innerHTML = strip(+r.value); }; r.oninput = upd; upd();
          $('#cbg', host).onclick = () => { if (busy) return; if (sh(ct, -r.value) === q.w) { busy = true; api.ok($('#cbp', host)); next(qs.length, show); } else api.miss($('#cbp', host)); };
        } else {
          host.innerHTML = '<form class="cb-ci"><p class="muted">Kalit: <b>' + q.k + '</b>. Pastki qatordan shifr harfini topib, uning ustidagi harfni yozing.</p><p class="cb-ct">' + ct + '</p>' + strip(q.k) + '<label class="lab" for="cbi">Ochilgan so\'z</label><input class="pw-in" id="cbi" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="10"><button class="btn pri big">Tekshirish</button></form>';
          const inp = $('#cbi', host); inp.focus({ preventScroll: true });
          $('form', host).onsubmit = ev => { ev.preventDefault(); if (busy || !inp.value.trim()) return; if (inp.value.trim().toUpperCase() === q.w) { busy = true; api.ok(inp); next(qs.length, show); } else api.miss(inp); };
        }
      };
      show(); return () => { alive = false; };
    } });

  /* 4. Paket yo'li: qisqa yo'l (RIP, OSPF, uzilish) */
  const RT = { A: [9, 50], B: [31, 17], C: [31, 83], D: [50, 50], E: [69, 17], F: [69, 83], G: [91, 50] };
  const LK = ['AB', 'AC', 'BD', 'CD', 'BE', 'CF', 'DE', 'DF', 'EG', 'FG', 'DG'];
  function short(w, a, b) { /* Dijkstra: narx va yo'l */
    const d = { [a]: 0 }, prev = {}, Q = new Set(Object.keys(RT));
    while (Q.size) { let u = null; Q.forEach(x => { if (d[x] != null && (u === null || d[x] < d[u])) u = x; }); if (u === null) break; Q.delete(u); Object.keys(w).forEach(l => { if (!l.includes(u)) return; const v = l.replace(u, ''); if (d[v] == null || d[u] + w[l] < d[v]) { d[v] = d[u] + w[l]; prev[v] = u; } }); }
    if (d[b] == null) return null; const p = [b]; while (p[0] !== a) p.unshift(prev[p[0]]); return { c: d[b], p };
  }
  const key = (a, b) => [a, b].sort().join('');
  add({ id: 'cbpaket', t: 'Paket yo\'li', d: 'Routerlar orasidan eng yaxshi yo\'lni topib, paketni yetkazish', band: 'y', skill: 'Marshrutlash', ic: '📦', c1: '#a5f3fc', c2: '#0891b2',
    how: lv => ['RIP qoidasi: eng kam qadamli yo\'l. Yashil routerdan boshlab, qo\'shnilarni ketma-ket bosing.', 'OSPF qoidasi: sonlar yig\'indisi eng kichik yo\'l. Qadam ko\'p bo\'lishi mumkin!', 'Eng yaxshi yo\'ldagi kanal uzildi. Yangi eng arzon yo\'lni toping.'][lv - 1],
    play(host, lv, api) {
      const N = 4; let r = 0, alive = true;
      const round = () => {
        api.step(r, N); let w, a, b, S, cut = '';
        do { w = {}; LK.forEach(l => { w[l] = lv === 1 ? 1 : U.rint(1, 9); }); [a, b] = lv === 1 ? U.pick(Object.keys(RT), 2) : ['A', 'G']; S = short(w, a, b); if (lv === 3 && S) { const i = U.rint(0, S.p.length - 2); cut = key(S.p[i], S.p[i + 1]); delete w[cut]; S = short(w, a, b); } } while (!S || S.p.length < 3);
        let path = [a], busy = false;
        host.innerHTML = '<div class="net"><div class="net-map cb-map"><svg class="net-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>' + LK.map(l => { const p = RT[l[0]], q = RT[l[1]]; return l === cut ? '<span class="cb-w cut" style="left:' + (p[0] + q[0]) / 2 + '%;top:' + (p[1] + q[1]) / 2 + '%">✂</span>' : lv > 1 ? '<span class="cb-w" style="left:' + (p[0] + q[0]) / 2 + '%;top:' + (p[1] + q[1]) / 2 + '%">' + w[l] + '</span>' : ''; }).join('') +
          Object.keys(RT).map(k => '<button type="button" class="net-d cb-r" data-k="' + k + '" style="left:' + RT[k][0] + '%;top:' + RT[k][1] + '%">' + (k === a ? '📦' : k === b ? '🎯' : '📡') + '<b>' + k + '</b></button>').join('') + '</div><div class="net-ctl"><button type="button" class="btn sm" id="cbu">↶ Orqaga</button><b id="cbc"></b><span class="muted" id="cbm" role="status"></span></div></div>';
        const cost = p => p.slice(1).reduce((x, k, i) => x + w[key(p[i], k)], 0);
        const draw = best => {
          const on = new Set(path.slice(1).map((k, i) => key(path[i], k))), bs = new Set(best ? best.slice(1).map((k, i) => key(best[i], k)) : []);
          $('svg', host).innerHTML = LK.filter(l => l !== cut).map(l => { const p = RT[l[0]], q = RT[l[1]]; return '<line class="' + (bs.has(l) ? 'best' : on.has(l) ? 'on' : 'idle') + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '" vector-effect="non-scaling-stroke"/>'; }).join('');
          $$('.cb-r', host).forEach(x => { x.classList.toggle('ok', path.includes(x.dataset.k)); });
          $('#cbc', host).textContent = path.join(' → ') + (path.length > 1 ? (lv === 1 ? ' · ' + (path.length - 1) + ' qadam' : ' · narxi ' + cost(path)) : '');
        };
        const say = t => { $('#cbm', host).textContent = t; }; draw(); say(a + ' dan ' + b + ' ga yetkazing.');
        $('#cbu', host).onclick = () => { if (!busy && path.length > 1) { path.pop(); draw(); } };
        $('.cb-map', host).onclick = ev => {
          const x = ev.target.closest('.cb-r'); if (!x || busy) return; const k = x.dataset.k, last = path[path.length - 1];
          if (k === last) return; if (path.length > 1 && k === path[path.length - 2]) { path.pop(); return draw(); }
          if (!w[key(last, k)]) { say(last + ' va ' + k + ' to\'g\'ridan-to\'g\'ri ulanmagan.'); return; }
          if (path.includes(k)) { say('Halqa hosil bo\'ladi: bu routerdan o\'tib bo\'ldingiz.'); return; }
          path.push(k); api.tap(); draw(); if (k !== b) return;
          busy = true; const c = cost(path);
          if (c === S.c) { api.ok(x); say('✓ Eng yaxshi yo\'l!'); setTimeout(() => { if (!alive) return; if (++r >= N) { api.step(1, 1); api.done(); } else round(); }, 1300); }
          else { api.miss(x); draw(S.p); say('✗ Sizniki ' + c + ', eng yaxshisi ' + S.c + ': ' + S.p.join(' → ') + '. Endi yangi xarita.'); setTimeout(() => { if (alive) round(); }, 3200); }
        };
      };
      round(); return () => { alive = false; };
    } });

  /* 5. Server mudofaasi: botlarni bloklash */
  const TRF = [
    { n: 14, t: 9, gap: 1.5, ok: ['1 so\'rov/s', '2 so\'rov/s', '1 so\'rov/s'], bot: ['900 so\'rov/s', '4 000 so\'rov/s', '700 so\'rov/s'] },
    { n: 18, t: 8, gap: 1.2, ok: ['3 so\'rov/s', '8 so\'rov/s', '1 so\'rov/s'], bot: ['85 so\'rov/s', '120 so\'rov/s', '300 so\'rov/s'] },
    { n: 18, t: 8.5, gap: 1.3, ok: ['SYN, keyin ACK', '1 marta login', 'Bosh sahifa ×2', 'Rasm yukladi'], bot: ['SYN ×500, ACK yo\'q', 'Login ×90 marta', 'Qidiruv ×400', 'Bosh sahifa ×800'] }
  ];
  add({ id: 'cbddos', t: 'Server mudofaasi', d: 'DDoS hujumida botlarni bloklab, oddiy mijozlarni o\'tkazish', band: 'y', skill: 'DDoS', ic: '🌊', c1: '#fecaca', c2: '#e5484d',
    how: lv => ['So\'rovlar serverga tushyapti. Haddan tashqari ko\'p so\'rov yuborayotgan botlarni bosib bloklang. Oddiy mijozlarga tegmang!', 'Farq kichikroq: bir odam soniyasiga 10 tadan ko\'p so\'rov yubormaydi.', 'Endi xatti-harakatga qarang: kim odamga o\'xshamaydi?'][lv - 1],
    play(host, lv, api) {
      const T = TRF[lv - 1]; let raf = 0, alive = true;
      const start = () => {
        const kinds = U.shuffle(Array.from({ length: T.n }, (_, i) => i % 2)); let i = 0, hp = 3, next = .3, last = 0, live = [], done = 0, lane = 0;
        host.innerHTML = '<div class="cb-dd"><div class="cb-dd-h"><span id="cbh"></span><span class="muted" role="status" id="cbm">Botlarni bosing</span></div><div class="cb-dd-f"></div><div class="cb-dd-s">🗄️ Server</div></div>';
        const F = $('.cb-dd-f', host), hud = () => { $('#cbh', host).textContent = 'Server: ' + '🟩'.repeat(hp) + '⬜'.repeat(3 - hp); }, msg = t => { $('#cbm', host).textContent = t; };
        hud(); api.step(0, T.n);
        const out = p => { live = live.filter(x => x !== p); p.el.disabled = true; done++; api.step(done, T.n); };
        const stop = () => { cancelAnimationFrame(raf); raf = 0; };
        const tick = ts => {
          if (!alive || !host.isConnected) return; const dt = last ? Math.min(.1, (ts - last) / 1000) : 0; last = ts; next -= dt;
          if (i < T.n && next <= 0) {
            const bot = kinds[i++], b = document.createElement('button'); b.type = 'button'; b.className = 'cb-pk'; lane = (lane + U.rint(1, 2)) % 3; b.style.left = [18, 50, 82][lane] + '%';
            b.innerHTML = '<b>' + U.rint(11, 223) + '.' + U.rint(1, 254) + '.•.' + U.rint(1, 254) + '</b><span>' + e(U.pick(bot ? T.bot : T.ok, 1)[0]) + '</span>'; F.appendChild(b);
            const p = { el: b, bot, y: 0 }; live.push(p); next = T.gap;
            b.onclick = () => { if (!live.includes(p)) return; out(p); if (p.bot) { api.ok(b); msg('✓ Bot bloklandi.'); } else { api.miss(b); msg('✗ Bu oddiy mijoz edi.'); } b.classList.add(p.bot ? 'blk' : 'err'); setTimeout(() => b.remove(), 350); };
          }
          const H = F.clientHeight;
          live.slice().forEach(p => { p.y += dt / T.t; p.el.style.transform = 'translate(-50%,' + (p.y * H - 56) + 'px)'; if (p.y >= 1.1) { out(p); p.el.remove(); if (p.bot) { hp--; hud(); api.miss($('.cb-dd-s', host)); msg('✗ Bot serverga yetdi!'); } } });
          if (hp <= 0) { stop(); F.innerHTML = '<div class="cb-dd-x"><b>Server ishdan chiqdi</b><p>Botlar hamma resursni band qildi.</p><button type="button" class="btn pri" id="cbre">Qayta urinish</button></div>'; $('#cbre', host).onclick = start; return; }
          if (done >= T.n) { stop(); api.done(); return; }
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      };
      start(); return () => { alive = false; cancelAnimationFrame(raf); };
    } });

  /* 6. NAT daftari */
  const DEVS = [['💻', 'Noutbuk'], ['📱', 'Telefon'], ['🖥️', 'Kompyuter'], ['📺', 'Televizor'], ['🎮', 'Pristavka'], ['🖨️', 'Printer']];
  add({ id: 'cbnat', t: 'NAT daftari', d: 'Internetdan kelgan paketni port bo\'yicha to\'g\'ri qurilmaga berish', band: 'y', skill: 'NAT', ic: '📒', c1: '#d9f99d', c2: '#65a30d',
    how: lv => ['Siz routersiz. Paket portini daftardan toping va qurilmani tanlang.', 'Portlar bir-biriga o\'xshash. Daftarda yo\'q portga kelgan paketni tashlab yuboring.', 'Endi server manzilini ham tekshiring: qurilma gaplashmagan serverdan kelgan paket o\'tmaydi.'][lv - 1],
    play(host, lv, api) {
      const n = [3, 4, 5][lv - 1], base = U.rint(400, 480) * 100, ports = U.shuffle([10, 11, 12, 20, 21, 22]).slice(0, n).map(x => base + (lv === 1 ? x * 3 : x)), srv = U.shuffle(['93.184.10.4', '142.250.7.9', '151.101.1.6', '104.16.3.8', '185.15.59.2']);
      const R = U.pick(DEVS, n).map((d, i) => ({ d, ip: '192.168.1.' + (10 + i), out: ports[i], s: srv[i] }));
      const good = r => ({ p: r.out, s: r.s, a: R.indexOf(r), why: r.out + '-port daftarda ' + r.d[1] + ' uchun yozilgan.' });
      const qs = U.shuffle(R.map(good).concat(lv === 1 ? U.pick(R, 2).map(good) : []).concat(lv > 1 ? [1, 5].map(x => ({ p: base + 30 + x, s: srv[0], a: 'x', why: (base + 30 + x) + '-port daftarda yo\'q, paket tashlanadi.' })) : []).concat(lv === 3 ? [{ p: R[0].out, s: '45.9.148.3', a: 'x', why: 'Port to\'g\'ri, lekin ' + R[0].d[1] + ' bu server bilan gaplashmagan.' }] : []));
      return flow(host, api, qs, q => '<div class="cb-nat"><table class="cb-tb"><caption>Router daftari · tashqi IP 203.0.113.5</caption><thead><tr><th>Ichki qurilma</th><th>Tashqi port</th>' + (lv === 3 ? '<th>Server</th>' : '') + '</tr></thead><tbody>' + R.map(r => '<tr><td>' + r.d[0] + ' ' + r.ip + '</td><td>' + r.out + '</td>' + (lv === 3 ? '<td>' + r.s + '</td>' : '') + '</tr>').join('') + '</tbody></table><div class="cb-pkt"><small>Paket keldi</small><span>Kimdan: <b>' + q.s + '</b></span><span>Kimga: <b>203.0.113.5:' + q.p + '</b></span></div><div class="cb-devs">' + R.map((r, i) => '<button type="button" data-a="' + i + '"><span aria-hidden="true">' + r.d[0] + '</span>' + e(r.d[1]) + '</button>').join('') + (lv > 1 ? '<button type="button" data-a="x"><span aria-hidden="true">🗑️</span>Tashlash</button>' : '') + '</div></div>', 1500);
    } });

  /* 7. Firewall qo'riqchisi. Qoida: [ruxsat 1|0, manba ('*' yoki boshlanishi), port ('*' yoki son)] */
  const FW = [
    { r: [[1, '*', 443], [1, '*', 80], [0, '*', '*']], p: [['91.20.3.4', 443], ['8.8.4.4', 22], ['77.1.2.3', 80], ['45.9.8.7', 3389], ['5.6.7.8', 443], ['31.2.2.2', 53]] },
    { r: [[0, '45.9.', '*'], [1, '192.168.1.', 22], [1, '*', 443], [0, '*', '*']], p: [['45.9.8.7', 443], ['192.168.1.15', 22], ['91.20.3.4', 22], ['91.20.3.4', 443], ['45.9.1.1', 22], ['192.168.1.20', 443], ['192.168.1.20', 80]] },
    { r: [[1, '10.0.5.', 3389], [0, '10.0.', 3389], [1, '10.0.', '*'], [0, '*', 22], [1, '*', 443], [0, '*', '*']], p: [['10.0.5.9', 3389], ['10.0.7.9', 3389], ['10.0.7.9', 22], ['91.20.3.4', 22], ['91.20.3.4', 443], ['91.20.3.4', 3389], ['10.0.1.2', 80], ['77.1.2.3', 80]] }
  ];
  const SRV = { 443: 'https', 80: 'http', 22: 'SSH', 53: 'DNS', 3389: 'masofaviy ish stoli' };
  add({ id: 'cbfw', t: 'Firewall qo\'riqchisi', d: 'Qoidalarni yuqoridan pastga o\'qib, paketga ruxsat berish yoki to\'sish', band: 'y', skill: 'Firewall', ic: '🧱', c1: '#fed7aa', c2: '#c2410c',
    how: lv => ['Birinchi mos kelgan qoida ishlaydi. Paket o\'tadimi?', 'Endi qoidada manba manzili ham bor. Tartib muhim!', 'Istisnolar: umumiy taqiqdan yuqorida turgan ruxsatga qarang.'][lv - 1],
    play(host, lv, api) {
      const F = FW[lv - 1], hit = p => F.r.findIndex(r => (r[1] === '*' || p[0].startsWith(r[1])) && (r[2] === '*' || r[2] === p[1]));
      const qs = U.shuffle(F.p).map(p => { const h = hit(p), a = F.r[h][0]; return { p, a, h, why: (h + 1) + '-qoida birinchi mos keldi: ' + (a ? 'ruxsat.' : 'blok.') }; });
      return flow(host, api, qs, q => '<div class="cb-nat"><table class="cb-tb"><caption>Qoidalar, yuqoridan pastga</caption><thead><tr><th>№</th><th>Manba</th><th>Port</th><th>Amal</th></tr></thead><tbody>' + F.r.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + (r[1] === '*' ? 'har qanday' : r[1] + (r[1].split('.').length > 3 ? '*' : '*.*')) + '</td><td>' + (r[2] === '*' ? 'har qanday' : r[2]) + '</td><td class="' + (r[0] ? 'y' : 'n') + '">' + (r[0] ? '✓ ruxsat' : '✗ blok') + '</td></tr>').join('') + '</tbody></table><div class="cb-pkt"><small>Paket keldi</small><span>Manba: <b>' + q.p[0] + '</b></span><span>Port: <b>' + q.p[1] + '</b> (' + SRV[q.p[1]] + ')</span></div><div class="tf-btns"><button type="button" class="t" data-a="1">✓ Ruxsat</button><button type="button" class="f" data-a="0">✗ Blok</button></div></div>', 1900);
    } });

  /* 8. Mini CTF: brauzerdagi o'quv terminali (haqiqiy tizimga ulanmaydi) */
  const b64 = s => btoa(s), LOG = [['09:01', '10.0.0.14', 'aziza', 1], ['09:03', '185.7.33.9', 'admin', 0], ['09:03', '185.7.33.9', 'root', 0], ['09:04', '10.0.0.21', 'bobur', 0], ['09:04', '185.7.33.9', 'test', 0], ['09:04', '10.0.0.21', 'bobur', 1], ['09:05', '185.7.33.9', 'ustoz', 0], ['09:05', '10.0.0.30', 'malika', 1], ['09:05', '185.7.33.9', 'admin1', 0], ['09:07', '10.0.0.14', 'aziza', 0], ['09:07', '10.0.0.14', 'aziza', 1], ['09:08', '185.7.33.9', 'user', 0]];
  const CTF = [
    { f: 'bayroq{nuqta_bilan_yashirindi}', fs: { 'salom.txt': 'Xush kelibsiz! Bayroq shu papkada, lekin ko\'rinmaydi.\nLinux\'da nomi nuqta bilan boshlangan fayl yashirin bo\'ladi.', 'reja.txt': '1. ls buyrug\'ini sinash\n2. ls -a buyrug\'ini sinash\n3. cat bilan o\'qish', '.sir.txt': 'Topdingiz! bayroq{nuqta_bilan_yashirindi}' }, h: ['Avval ls deb yozing, fayllar ro\'yxati chiqadi.', 'ls -a yashirin fayllarni ham ko\'rsatadi.', 'cat .sir.txt faylni o\'qiydi.'] },
    { f: 'bayroq{185.7.33.9}', fs: { 'vazifa.txt': 'Kimdir parollarni saralab, tizimga kirmoqchi bo\'lgan.\nkirish.log faylidan hujumchining IP manzilini toping.\nJavob ko\'rinishi: bayroq{IP}', 'kirish.log': LOG.map(l => l[0] + ' ' + l[1] + ' login=' + l[2] + ' ' + (l[3] ? 'OK' : 'XATO')).join('\n') }, h: ['cat vazifa.txt bilan topshiriqni o\'qing.', 'grep XATO kirish.log faqat xato urinishlarni chiqaradi.', 'Qaysi IP har xil login bilan ko\'p xato qilgan? Uni bayroq{...} ichiga yozing.'] },
    { f: 'bayroq{ikki_qavatli_sir}', fs: { 'vazifa.txt': 'Xabar ikki qavat yashirilgan: avval Sezar shifri (kalit 3), keyin base64.\nTeskari tartibda oching.', 'maktub.txt': b64(sh('bayroq{ikki_qavatli_sir}', 3)) }, h: ['base64 -d maktub.txt birinchi qavatni ochadi.', 'Chiqqan matnni sezar 3 MATN buyrug\'i bilan orqaga suring.', 'Tayyor bayroqni terminalga yozib yuboring.'] }
  ];
  add({ id: 'cbctf', t: 'Mini CTF', d: 'Terminal buyruqlari bilan yashirin «bayroq»ni topish', band: 'y', skill: 'Linux va CTF', ic: '🚩', c1: '#bbf7d0', c2: '#0f5132',
    how: lv => ['Papkada bayroq yashiringan. Uni toping va terminalga yozing.', 'Jurnalni tekshiring: hujumchi qaysi IP dan kelgan?', 'Ikki qavatli shifrni oching.'][lv - 1] + ' Bu o\'quv terminali, haqiqiy kompyuterga ulanmaydi.',
    play(host, lv, api) {
      const L = CTF[lv - 1], hist = []; let hi = 0, hn = 0, won = false, alive = true;
      host.innerHTML = '<div class="cb-term"><div class="term-bar"><i></i><i></i><i></i><span>oquvchi@cyber: ~</span></div><div class="cb-out" aria-live="polite"></div><form class="cb-in"><label for="cbt">$</label><input id="cbt" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Buyruq yozing"><button class="btn sm pri">Bajarish</button></form></div><div class="cb-keys">' + ['help', 'ls', lv === 1 ? 'ls -a' : 'cat vazifa.txt'].map(c => '<button type="button" class="btn sm" data-c="' + c + '">' + c + '</button>').join('') + '<button type="button" class="btn sm" id="cbh">💡 Maslahat</button><span class="muted" id="cbm" role="status"></span></div>';
      const O = $('.cb-out', host), I = $('#cbt', host), put = (t, c) => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = t; O.appendChild(d); O.scrollTop = O.scrollHeight; };
      put('help deb yozsangiz, buyruqlar ro\'yxati chiqadi.', 'dim'); api.step(0, 1);
      const read = n => { if (!n) return 'Fayl nomini yozing. Masalan: cat ' + Object.keys(L.fs)[0]; return Object.prototype.hasOwnProperty.call(L.fs, n) ? L.fs[n] : n + ': bunday fayl yo\'q'; };
      const has = n => Object.prototype.hasOwnProperty.call(L.fs, n || '');
      function run(s) {
        s = s.trim(); if (!s || won) return; hist.push(s); hi = hist.length; put('$ ' + s, 'cmd');
        const a = s.split(/\s+/), c = a[0].toLowerCase();
        if (/^bayroq\{.*\}$/i.test(s)) { if (s.toLowerCase() === L.f) { won = true; put('🚩 To\'g\'ri! Bayroq qabul qilindi.', 'good'); api.ok(O); api.step(1, 1); setTimeout(() => { if (alive) api.done(); }, 900); } else { api.miss(O); put('Bu bayroq noto\'g\'ri.', 'bad'); } return; }
        if (c === 'help') put('ls            fayllar ro\'yxati\nls -a         yashirin fayllar bilan\ncat FAYL      faylni o\'qish\ngrep SO\'Z FAYL  so\'z bor qatorlar\nbase64 -d FAYL  base64 ni ochish\nsezar N MATN  matnni N qadam orqaga surish\nclear         ekranni tozalash\nbayroq{...}   javobni yuborish');
        else if (c === 'ls') put(Object.keys(L.fs).filter(n => /^-\w*a/.test(a[1] || '') || n[0] !== '.').join('   '));
        else if (c === 'cat') put(read(a[1]));
        else if (c === 'grep') { if (!a[1] || !has(a[2])) put('Namuna: grep SO\'Z FAYL', 'bad'); else put(L.fs[a[2]].split('\n').filter(x => x.toLowerCase().includes(a[1].toLowerCase())).join('\n') || '(topilmadi)'); }
        else if (c === 'base64') { if (a[1] !== '-d' || !has(a[2])) put('Namuna: base64 -d FAYL', 'bad'); else { let t; try { t = atob(L.fs[a[2]]); } catch (x) { t = 'Bu fayl base64 emas'; } put(t); } }
        else if (c === 'sezar') { const t = a.slice(2).join(' '); if (!/^\d+$/.test(a[1] || '') || !t) put('Namuna: sezar 3 MATN', 'bad'); else put(sh(has(t) ? L.fs[t] : t, -(a[1] % 26))); }
        else if (c === 'clear') O.textContent = '';
        else if (c === 'pwd') put('/home/oquvchi'); else if (c === 'whoami') put('oquvchi');
        else put(a[0] + ': bunday buyruq yo\'q. help deb yozing.', 'bad');
      }
      $('form', host).onsubmit = ev => { ev.preventDefault(); run(I.value); I.value = ''; };
      I.onkeydown = ev => { if (ev.key === 'ArrowUp' && hi > 0) { ev.preventDefault(); I.value = hist[--hi]; } else if (ev.key === 'ArrowDown' && hi < hist.length) { ev.preventDefault(); I.value = hist[++hi] || ''; } };
      $$('[data-c]', host).forEach(b => b.onclick = () => run(b.dataset.c));
      $('#cbh', host).onclick = () => { $('#cbm', host).textContent = L.h[Math.min(hn++, L.h.length - 1)]; };
      return () => { alive = false; };
    } });

  /* ======================= Sahifalar ======================= */
  const mine = () => KM.games.list.filter(g => g.sec === SEC);
  const src = '<p class="cb-src">Mavzular <a href="https://cyberbilim.uz" target="_blank" rel="noopener">CyberBilim.uz</a> platformasi yo\'nalishlaridan ilhomlangan. Matn, mashq va savollar ProStudent uchun alohida yozilgan. Chuqurroq kurslar uchun o\'sha platformaga kiring.</p>';
  const lcard = l => { const p = P()[l.id] || {}, d = doneL(l); return '<a class="cb-l' + (d ? ' done' : '') + '" href="#cyber-' + l.id + '"><span class="cb-li" aria-hidden="true">' + l.ic + '</span><span class="cb-lt"><b>' + e(l.t) + '</b><small>' + e(l.lead) + '</small><span class="cb-ls"><span>' + KM.games.BANDS[l.b][0] + '</span><span>' + l.min + ' daqiqa</span>' + (p.m ? '<span class="y">Mashq ✓</span>' : '') + (d ? '<span class="y">Test ' + p.q + '/' + p.n + '</span>' : '') + '</span></span></a>'; };
  const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  function hub(app) {
    const B = KM.games.BANDS; let f = ls('km-cb-band') || ''; if (!B[f]) f = '';
    const G = mine(), st = G.reduce((a, g) => a + KM.games.starsOf(g), 0), dn = ALL.filter(doneL).length, nx = ALL.find(l => !doneL(l) && (!f || l.b === f)) || ALL.find(l => !doneL(l));
    app.innerHTML = '<section class="sv-hero cb-hero"><div class="wrap sv-hero-in"><div><h1>Cyber bilim</h1><p class="lead">Parol va firibgarlardan tortib, internet qanday ishlashigacha. Har darsda qisqa matn, mashq va test bor.</p><div class="acts">' +
      (nx ? '<a class="btn pri big" href="#cyber-' + nx.id + '">' + (dn ? 'Davom etish' : 'Boshlash') + ': ' + e(nx.t) + '</a>' : '<a class="btn pri big" href="#cyber-cbctf">Hammasi tugadi! Mini CTF</a>') + '<a class="btn ghost big" href="#cyber-lugat">Lug\'at</a></div></div>' +
      '<div class="ty-stats"><div><b>' + dn + '/' + ALL.length + '</b><span>dars<br>tugatildi</span></div><div><b>★ ' + st + '</b><span>' + G.length * 9 + ' ta<br>yulduzdan</span></div></div></div></section>' +
      '<section class="band"><div class="wrap"><nav class="cb-jump" aria-label="Modullar">' + C.mods.map(m => '<a href="#cyber" data-m="' + m.id + '">' + m.ic + ' ' + e(m.t) + '</a>').join('') + '<a href="#cyber" data-m="oyin">🎮 O\'yinlar</a></nav>' +
      '<div class="gm-filter" role="group" aria-label="Sinflar">' + [['', 'Hammasi']].concat(Object.entries(B).map(([k, v]) => [k, v[0]])).map(([k, t]) => '<button type="button" class="st-tab' + (f === k ? ' on' : '') + '" data-b="' + k + '" aria-pressed="' + (f === k) + '">' + t + '</button>').join('') + '</div><div id="cbL"></div>' + src + '</div></section>';
    const draw = () => {
      $('#cbL').innerHTML = C.mods.map(m => { const L = m.l.filter(l => !f || l.b === f); return L.length ? '<div class="sv-sec" id="cb-' + m.id + '"><div class="sv-sh"><span class="sv-ic" aria-hidden="true">' + m.ic + '</span><div><h2>' + e(m.t) + '</h2><p class="muted">' + e(m.d) + '</p></div></div><div class="cb-g">' + L.map(lcard).join('') + '</div></div>' : ''; }).join('') +
        '<div class="sv-sec" id="cb-oyin"><div class="sv-sh"><span class="sv-ic" aria-hidden="true">🎮</span><div><h2>O\'yinlar</h2><p class="muted">Har birida 3 bosqich</p></div></div><div class="gm-grid">' + G.filter(g => !f || g.band === f).map(KM.games.card).join('') + '</div></div>';
      $$('.cb-jump [data-m]').forEach(a => { a.hidden = !$('#cb-' + a.dataset.m); });
      $$('.gm-filter [data-b]').forEach(b => { b.classList.toggle('on', b.dataset.b === f); b.setAttribute('aria-pressed', b.dataset.b === f); });
    };
    $('.gm-filter').onclick = ev => { const b = ev.target.closest('[data-b]'); if (b) { f = b.dataset.b; ls('km-cb-band', f); draw(); } };
    $('.cb-jump').onclick = ev => { const a = ev.target.closest('[data-m]'); if (!a) return; ev.preventDefault(); const t = $('#cb-' + a.dataset.m); if (t) t.scrollIntoView({ behavior: smooth() }); };
    draw();
  }

  function lesson(app, l) {
    const i = ALL.indexOf(l), prev = ALL[i - 1], next = ALL[i + 1], st = KM.store, save = () => { const p = P(); return p[l.id] = p[l.id] || { at: Date.now() }; };
    if (st.act) st.act('cyber', l.id, '');
    app.innerHTML = '<div class="lbar st-orta"><div class="lbar-in"><a class="back" href="#cyber">← Cyber bilim</a><h1 class="lt">' + e(l.t) + '</h1><div class="acts" style="margin:0"><button type="button" class="btn sm ghost" id="cbpr">Sinfda ko\'rsatish</button></div></div></div>' +
      '<article class="band inf-art"><div class="wrap inf-lay"><div class="theory cb-th"><p class="crumb">' + e(l.mod.t) + ' · ' + KM.games.BANDS[l.b][0] + ' · ' + l.min + ' daqiqa</p><h2 class="th-h">' + e(l.lead) + '</h2>' + l.h + '<p class="note">' + e(l.note) + '</p>' + (l.lab ? '<div class="cb-lab" id="cblab"></div>' : '') + '</div>' +
      '<aside class="inf-side"><nav class="hw-card blue cb-steps" aria-label="Dars qadamlari"><b>Dars qadamlari</b><ol><li>Matnni o\'qing</li><li><a href="#cyber-' + l.id + '" data-go="cbm">Mashqni bajaring</a></li><li><a href="#cyber-' + l.id + '" data-go="q">Testni yeching</a></li></ol></nav><div class="pn">' + (prev ? '<a class="btn" href="#cyber-' + prev.id + '">← Oldingi</a>' : '<span></span>') + (next ? '<a class="btn" href="#cyber-' + next.id + '">Keyingi →</a>' : '') + '</div></aside></div></article>' +
      '<section class="band" id="cbm"><div class="wrap narrow"><h2 class="sub0">Mashq</h2><div class="cb-dr" id="cbd"></div><div id="cbdr"></div></div></section>' +
      '<section class="band alt" id="q"><div class="wrap narrow"><h2 class="sub0">Test</h2><div id="qz"></div><div id="rd"></div></div></section>';
    $$('[data-go]', app).forEach(a => a.onclick = ev => { ev.preventDefault(); $('#' + a.dataset.go).scrollIntoView({ behavior: smooth() }); });
    if (l.lab) lab($('#cblab'));
    const startDrill = () => {
      $('#cbdr').innerHTML = '';
      drill($('#cbd'), l.m, miss => {
        const p = save(), first = !p.m; p.m = 1; if (first && !KM.isStaff()) st.addXP(XPM); else st.save(); KM.header();
        $('#cbdr').innerHTML = '<div class="win" role="status"><div><b>Mashq bajarildi!</b>' + (miss ? 'Xatolar: ' + miss : 'Xatosiz') + (first && !KM.isStaff() ? ' · +' + XPM + ' XP' : '') + '</div><div class="acts" style="margin:0"><button type="button" class="btn" id="cbag">Qayta</button><button type="button" class="btn pri" id="cbq">Testga o\'tish</button></div></div>';
        $('#cbag').onclick = startDrill; $('#cbq').onclick = () => $('#q').scrollIntoView({ behavior: smooth() });
      });
    };
    startDrill();
    /* log: false: bilim tahlili (jurnal) faqat dastur darslari uchun */
    KM.quiz.box($('#qz'), l.q, { key: 'cyber-' + l.id, title: 'Cyber bilim: ' + l.t, href: '#cyber-' + l.id, log: false, onFinish: r => {
      const p = save(), first = p.q == null; if (first || r.first > p.q) p.q = r.first; p.n = r.total; if (first && !KM.isStaff()) st.addXP(XPL); else st.save(); KM.header();
      $('#rd').innerHTML = '<div class="win" role="status"><div><b>Dars tugadi!</b></div>' + (next ? '<a class="btn pri" href="#cyber-' + next.id + '">Keyingi: ' + e(next.t) + '</a>' : '<a class="btn pri" href="#cyber">Hamma darslar</a>') + '</div>';
    } });
    const pr = $('#cbpr'), set = on => { document.body.classList.toggle('present', on); pr.textContent = on ? 'Ko\'rsatishni tugatish' : 'Sinfda ko\'rsatish'; };
    pr.onclick = () => { const on = !document.body.classList.contains('present'); set(on); try { const r = on ? document.documentElement.requestFullscreen && document.documentElement.requestFullscreen() : document.fullscreenElement && document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (x) {} };
    const fs = () => { if (!document.fullscreenElement) set(false); }; document.addEventListener('fullscreenchange', fs);
    KM.onLeave(() => { document.removeEventListener('fullscreenchange', fs); document.body.classList.remove('present'); });
  }
  /* Xesh laboratoriyasi: matn hech qayerga yuborilmaydi */
  function lab(host) {
    if (!(window.crypto && crypto.subtle)) { host.remove(); return; }
    host.innerHTML = '<h3>Sinab ko\'ring: SHA-256</h3><label class="lab" for="cbx">Istalgan matn (haqiqiy parolingizni yozmang)</label><input class="inp" id="cbx" value="salom" autocomplete="off" spellcheck="false"><output class="cb-hash" for="cbx"></output><p class="muted">Bitta harfni o\'zgartiring va kodga qarang.</p>';
    const inp = $('input', host), out = $('output', host); let n = 0, old = '';
    const upd = async () => { const k = ++n, b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(inp.value)); if (k !== n) return; const h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); out.innerHTML = h.split('').map((c, i) => old && old[i] !== c ? '<mark>' + c + '</mark>' : c).join(''); old = h; };
    inp.oninput = upd; upd();
  }
  function dict(app) {
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap"><a class="back" href="#cyber">← Cyber bilim</a><h1>Lug\'at</h1><p class="lead">' + C.terms.length + ' ta atama. Bosilsa, tegishli dars ochiladi.</p></div></section><section class="band"><div class="wrap narrow"><label class="lab" for="cbs">Atama qidirish</label><input class="inp" id="cbs" type="search" autocomplete="off" placeholder="Masalan: NAT"><dl class="cb-dl" id="cbD"></dl></div></section>';
    const draw = () => { const q = $('#cbs').value.trim().toLowerCase(), L = C.terms.filter(t => !q || (t[0] + ' ' + t[1]).toLowerCase().includes(q)); $('#cbD').innerHTML = L.length ? L.map(t => '<div><dt><a href="#cyber-' + t[2] + '">' + e(t[0]) + '</a></dt><dd>' + e(t[1]) + '</dd></div>').join('') : '<p class="muted">Bunday atama topilmadi. Boshqacha yozib ko\'ring.</p>'; };
    $('#cbs').oninput = draw; draw();
  }
  function route(h, app) {
    const m = /^cyber(?:-([a-z0-9]+))?(?:-(\d+))?$/.exec(h); if (!m) return KM.notFound(); if (!m[1]) return hub(app);
    if (m[1] === 'lugat') return dict(app); if (mine().some(g => g.id === m[1])) return KM.games.page(app, m[1], m[2] ? +m[2] : 0);
    const l = byId(m[1]); if (l) lesson(app, l); else KM.notFound();
  }
  KM.cyber.route = route; KM.cyber.lesson = byId;
})();
