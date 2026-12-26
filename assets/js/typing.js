/* Tez yozish: 10 barmoq bilan yozish darslari.
   Ekrandagi klaviatura va qo'llar har bir harf qaysi barmoq bilan bosilishini ko'rsatadi.
   Natija: tezlik (so'z/daqiqa, 5 belgi = 1 so'z), aniqlik va 5 tagacha yulduz.
   Qo'shimcha: darajani aniqlash sinovi, qiyin tugmalar xaritasi va mashqi, kunlik 15 daqiqa maqsadi, "So'z yomg'iri" o'yini.
   Progress: KM.store.s.typing = { done, best, from, place, miss, days, game } */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const S = () => KM.store.s, T = () => { const t = S().typing = S().typing || {}; t.done = t.done || {}; t.miss = t.miss || {}; t.days = t.days || {}; return t; };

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
  const SHIFTED = { '"': '\'', ':': ';', '<': ',', '>': '.', '?': '/', '!': '1', '@': '2', '#': '3', '%': '5', '*': '8', '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']' };
  const baseKey = c => SHIFTED[c] || c.toLowerCase();

  /* ---------- So'zlar va matnlar (o'zbekcha, lotin) ---------- */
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
    'Ertalab badantarbiya qilish foydali.', 'Kutubxonada juda ko\'p qiziqarli kitoblar bor.',
    'Bahorda dalalar yam-yashil bo\'lib ketadi.', 'Singlim rasm chizishni yaxshi ko\'radi.', 'Dasturchi muammoni kichik qismlarga bo\'ladi.',
    'Fayllarni papkalarga ajratib saqlash qulay.', 'Qishda tog\'larda qalin qor yog\'adi.', 'Bobom bog\'da olma va o\'rik ekdi.',
    'Sport bilan shug\'ullanish sog\'liqni mustahkamlaydi.', 'Yangi so\'zlarni daftarga yozib boraman.', 'Har bir dars oldidan uy vazifasini tekshiraman.',
    'Samarqand qadimiy va go\'zal shahar.', 'Klaviaturaga qaramasdan yozish odat bo\'lib qoladi.', 'Sabr bilan qilingan mashq natija beradi.',
    'Kompyuterni o\'chirishdan oldin ishni saqlang.', 'Onam bugun mazali palov pishirdi.'
  ];
  const PUNCT = [
    'Salom, do\'stim! Qalaysan?', 'Diqqat: dars soat 9:30 da boshlanadi.', 'Nima uchun osmon ko\'k? Bunga fizika javob beradi.',
    'Ro\'yxat: daftar, ruchka, chizg\'ich va o\'chirg\'ich.', 'Ustoz dedi: "Avval o\'ylang, keyin yozing."', 'Bugun (seshanba) sinov bor.',
    'Voy, qanday chiroyli! Bu rasmni kim chizdi?', 'Eslatma: parol kamida 8 belgidan iborat bo\'lsin.', 'Kim birinchi? Albatta, eng aniq yozgan o\'quvchi!',
    'Savol: 12 + 8 nechaga teng? Javob: 20.'
  ];
  const CODE = [
    'print("Salom, dunyo!")', 'x = 5 + 3', 'ism = input("Ismingiz: ")', 'if x > 10:', 'for i in range(5):', 'print(i * 2)',
    'sonlar = [1, 2, 3, 4]', 'def salom(ism):', 'return ism + "!"', 'while n < 100:', 'n = n + 1', 'print(len(sonlar))'
  ];

  /* ---------- Darslar ---------- */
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
    ] },
    { k: 'mahorat', t: 'Mahorat', d: 'Tinish belgilari, uzun matn, dastur kodi va chidamlilik sinovi.', ls: [
      L('m1', 'Tinish belgilari', '', '', 'punct'),
      L('m2', 'Uzun matn', '', '', 'story'),
      L('m3', 'Dastur kodi', '', '', 'code'),
      L('m4', 'Uch daqiqalik sinov', '', '', 'test', { time: 180 })
    ] }
  ];
  const ALL = STAGES.flatMap(s => s.ls.map(l => Object.assign(l, { st: s })));
  const XST = { k: 'extra', t: 'Mashq' };
  const PLACE = L('tk', 'Darajani aniqlash', 'abcdefghijklmnopqrstuvwxyz ', '', 'words', { time: 60, st: XST });
  const WEAK = L('xk', 'Qiyin tugmalar mashqi', '', '', 'weak', { st: XST });
  const TARGET = { asosiy: 12, yuqori: 15, pastki: 18, ozbek: 20, mahorat: 25, extra: 20 };
  const GOAL = 15; // kunlik maqsad, daqiqa

  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fits = (w, keys) => w.split('').every(c => keys.includes(c));
  const fill = (pool, n) => { const out = []; while (out.join(' ').length < n) out.push(rnd(pool)); return out.join(' '); };
  /* Eng ko'p xato qilingan harflar (to'g'ri bosilganda asta-sekin kamayadi) */
  const weakKeys = () => Object.entries(T().miss).filter(x => x[1] >= 1 && /^[a-z']$/.test(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
  function makeText(l) {
    const keys = l.keys;
    if (l.kind === 'drill' || l.kind === 'weak') {
      const focus = l.kind === 'weak' ? (weakKeys().length ? weakKeys() : ['f', 'j']) : (l.newK || '').split('');
      const letters = l.kind === 'weak' ? 'asdfghjkl'.split('').concat(focus) : keys.replace(/ /g, '').split('');
      const out = [];
      focus.forEach(c => out.push(c.repeat(3), c.repeat(3)));
      if (focus.length === 2) out.push((focus[0] + focus[1]).repeat(2), (focus[1] + focus[0]).repeat(2));
      const real = l.kind === 'weak' ? WORDS.filter(w => focus.some(c => w.includes(c))) : WORDS.filter(w => w.length > 1 && fits(w, keys));
      while (out.join(' ').length < (l.kind === 'weak' ? 150 : 120)) {
        if (real.length && Math.random() < (l.kind === 'weak' ? .6 : .45)) out.push(rnd(real));
        else { const n = 2 + Math.floor(Math.random() * 3); let w = ''; for (let i = 0; i < n; i++) w += Math.random() < .5 && focus.length ? rnd(focus) : rnd(letters); out.push(w); }
      }
      return out.join(' ');
    }
    if (l.kind === 'words') {
      const pool = WORDS.filter(w => fits(w, keys) && !w.includes('\''));
      return fill(pool.length > 8 ? pool : WORDS.filter(w => !w.includes('\'')), l.time ? 600 : 140);
    }
    if (l.kind === 'apos') return fill(WORDS.filter(w => w.includes('\'')), 130);
    if (l.kind === 'digraph') return fill(WORDS.filter(w => /sh|ch|ng/.test(w)), 130);
    if (l.kind === 'caps') { const cap = w => w[0].toUpperCase() + w.slice(1); return fill(['Toshkent', 'Samarqand', 'Buxoro', 'Xiva', 'Farg\'ona', 'Termiz', 'Navoiy', 'Jizzax', 'Andijon', 'Namangan', 'Qarshi', 'Nukus', 'Guliston', 'Urganch'].concat(WORDS.filter(w => w.length > 3).slice(0, 60).map(cap)), 130); }
    if (l.kind === 'sent') return shuffle(SENTENCES).slice(0, 4).join(' ');
    if (l.kind === 'punct') return shuffle(PUNCT).slice(0, 5).join(' ');
    if (l.kind === 'story') return shuffle(SENTENCES).slice(0, 8).join(' ');
    if (l.kind === 'code') return shuffle(CODE).slice(0, 7).join(' ');
    if (l.kind === 'nums') { const out = []; while (out.join(' ').length < 110) out.push(Math.random() < .5 ? String(1000 + Math.floor(Math.random() * 9000)) : rnd(['2026', '11', '5', '100', '365', '24', '7', '12', '60', '1991', '9', '1']) + ' ' + rnd(['kun', 'yil', 'soat', 'daqiqa', 'kitob', 'o\'quvchi', 'sinf'])); return out.join(' '); }
    return shuffle(SENTENCES.concat(PUNCT)).join(' ');
  }

  /* 5 yulduz: aniqlik va tezlik birga. Eski natijalar 3 yulduzlik shkalada saqlangan (v yo'q) */
  const stars = (l, wpm, acc) => { const t = TARGET[l.st.k]; return acc >= 98 && wpm >= t ? 5 : acc >= 96 && wpm >= t * .85 ? 4 : acc >= 93 && wpm >= t * .65 ? 3 : acc >= 88 ? 2 : 1; };
  const st5 = r => r.v === 5 ? r.stars : [0, 2, 4, 5][r.stars] || 1;
  const starRow = s => '<span class="ty-s" aria-label="' + s + ' yulduz">' + '★'.repeat(s) + '<em>' + '★'.repeat(5 - s) + '</em></span>';
  const unlocked = l => { const i = ALL.indexOf(l); return i < 0 || KM.isStaff() || i === 0 || i <= (T().from || 0) || !!T().done[ALL[i - 1].id]; };
  const STAGE_AT = STAGES.map(s => ALL.indexOf(s.ls[0]));

  /* Kunlik mashq vaqti (oxirgi 14 kun) */
  const day = d => d.toLocaleDateString('en-CA');
  function addTime(s) {
    if (!(s >= 1)) return;
    const d = T().days, k = day(new Date());
    d[k] = Math.round((d[k] || 0) + s);
    Object.keys(d).sort().slice(0, -14).forEach(x => delete d[x]);
  }
  const todayMin = () => Math.floor((T().days[day(new Date())] || 0) / 60);

  /* ---------- Qo'llar (qaysi barmoq bosishini ko'rsatadi) ---------- */
  const HAND = [['l5', 20, 48, 62], ['l4', 52, 26, 84], ['l3', 84, 14, 96], ['l2', 116, 24, 86]];
  function hands() {
    const f = (k, x, y, h) => '<rect class="hf f-' + k + '" data-f="' + k + '" x="' + x + '" y="' + y + '" width="26" height="' + h + '" rx="13"/>';
    return '<svg class="ty-hands" id="tyhd" viewBox="0 0 420 150" aria-hidden="true">' +
      '<rect class="hp" x="18" y="92" width="130" height="52" rx="24"/><rect class="hp" x="272" y="92" width="130" height="52" rx="24"/>' +
      HAND.map(([k, x, y, h]) => f(k, x, y, h) + f('r' + k[1], 420 - x - 26, y, h)).join('') +
      '<rect class="hf f-th" data-f="th" x="150" y="84" width="26" height="56" rx="13" transform="rotate(-35 163 112)"/>' +
      '<rect class="hf f-th" data-f="th" x="244" y="84" width="26" height="56" rx="13" transform="rotate(35 257 112)"/></svg>';
  }

  /* ---------- Bosh sahifa ---------- */
  function hub(app) {
    const t = T(), d = t.done, nDone = ALL.filter(l => d[l.id]).length, best = t.best || 0;
    const accs = Object.values(d).map(x => x.acc), avgAcc = accs.length ? Math.round(accs.reduce((a, b) => a + b, 0) / accs.length) : 0;
    const next = ALL.find((l, i) => !d[l.id] && i >= (t.from || 0)) || ALL.find(l => !d[l.id]) || ALL[ALL.length - 1];
    const mins = todayMin(), weak = weakKeys();
    app.innerHTML = '<section class="ty-hero"><div class="wrap ty-hero-in"><div><p class="pill-tag"><i></i>10 barmoq bilan yozish</p><h1>Tez yozish</h1><p class="lead">Klaviaturaga qaramasdan yozishni o\'rganing. Har bir harf o\'z barmog\'iga ega: ekrandagi klaviatura va qo\'llar qaysi barmoq bilan bosishni ko\'rsatadi.</p>' +
      '<div class="acts"><a class="btn pri big" href="#tezyozish-' + next.id + '">' + (nDone ? 'Davom etish: ' : 'Boshlash: ') + e(next.t) + ' →</a>' + (nDone || t.place ? '' : '<a class="btn ghost big ty-ghost" href="#tezyozish-tk">Darajamni aniqlash</a>') + '</div></div>' +
      '<div class="ty-stats"><div><b>' + best + '</b><span>eng yaxshi tezlik<br>so\'z/daqiqa</span></div><div><b>' + (avgAcc ? avgAcc + '%' : '—') + '</b><span>o\'rtacha<br>aniqlik</span></div><div><b>' + nDone + '/' + ALL.length + '</b><span>dars<br>tugatildi</span></div>' +
      '<div class="ty-goal' + (mins >= GOAL ? ' ok' : '') + '"><b>' + Math.min(mins, 99) + '<small>/' + GOAL + '</small></b><span>bugun, daqiqa<br>' + (mins >= GOAL ? 'maqsad bajarildi ✓' : 'kunlik maqsad') + '</span><i style="--p:' + Math.min(100, Math.round(mins / GOAL * 100)) + '%"></i></div></div></div></section>' +
      '<section class="band"><div class="wrap">' +
      '<div class="ty-tools">' +
      '<div class="ty-tool"><h2>Darajani aniqlash</h2><p class="muted">' + (t.place ? 'Oxirgi natija: <b>' + t.place.wpm + ' so\'z/daqiqa</b>, ' + t.place.acc + '%. Darslar shu darajadan ochildi.' : '1 daqiqa yozing: tizim qaysi bosqichdan boshlashni o\'zi tanlaydi va oldingi darslarni ochib beradi.') + '</p><a class="btn" href="#tezyozish-tk">' + (t.place ? 'Qayta aniqlash' : 'Sinovni boshlash') + '</a></div>' +
      '<div class="ty-tool"><h2>Qiyin tugmalar</h2>' + heat() + '<p class="muted">' + (weak.length ? 'Ko\'p xato: ' + weak.map(c => '<kbd>' + e(c) + '</kbd>').join(' ') : 'Hali ma\'lumot yo\'q. Bir-ikki dars yozing: xato qilgan tugmalaringiz shu yerda qizaradi.') + '</p>' + (weak.length ? '<a class="btn" href="#tezyozish-xk">Shu tugmalarni mashq qilish</a>' : '') + '</div>' +
      '<div class="ty-tool ty-tool-g"><h2>So\'z yomg\'iri</h2><p class="muted">So\'zlar yuqoridan tushadi: yerga yetmasidan yozib ulguring. Har 8 so\'zda tezlik oshadi.</p><p class="ty-gbest">Rekordingiz: <b>' + (t.game || 0) + '</b> ball</p><a class="btn pri" href="#tezyozish-oyin">O\'ynash</a></div>' +
      '<div class="ty-tool"><h2>Hafta</h2>' + week() + '<p class="muted">Har kuni ' + GOAL + ' daqiqa mashq: bir oyda tezlik sezilarli oshadi.</p></div>' +
      '</div>' + handsCard() +
      STAGES.map((s, si) => '<div class="ty-stage"><div class="ty-sh"><span class="ty-n">' + (si + 1) + '</span><div><h2>' + e(s.t) + '</h2><p class="muted">' + e(s.d) + '</p></div></div><div class="ty-grid">' +
        s.ls.map(l => { const r = d[l.id], u = unlocked(l); return '<a class="ty-card' + (r ? ' done' : '') + (u ? '' : ' lock') + '" href="' + (u ? '#tezyozish-' + l.id : '#tezyozish') + '"' + (u ? '' : ' aria-disabled="true" title="Avvalgi darsni tugating"') + '><span class="ty-keys">' + (l.newK ? l.newK.split('').map(c => '<kbd class="f-' + FINGER[c] + '">' + e(c) + '</kbd>').join('') : '<kbd class="ty-w">' + (l.kind === 'code' ? '{ }' : l.time ? l.time / 60 + ' daq' : 'Aa') + '</kbd>') + '</span><b>' + e(l.t) + '</b><span class="ty-r">' + (r ? starRow(st5(r)) + r.wpm + ' s/d · ' + r.acc + '%' : u ? 'Boshlash →' : '🔒 Yopiq') + '</span></a>'; }).join('') + '</div></div>').join('') +
      '</div></section>';
    $$('.ty-card.lock').forEach(a => a.onclick = ev => ev.preventDefault());
  }
  function heat() {
    const m = T().miss, max = Math.max(3, ...Object.values(m));
    return '<div class="ty-heat" aria-hidden="true">' + ROWS.slice(1).map(([r, n]) => '<div class="ty-row r' + n + '">' + r.split('').filter(c => /[a-z']/.test(c)).map(c => '<span style="--p:' + Math.round(Math.min(1, (m[c] || 0) / max) * 85) + '%">' + e(c) + '</span>').join('') + '</div>').join('') + '</div>';
  }
  function week() {
    const d = T().days, now = new Date(), dn = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
    let s = '<div class="ty-week">';
    for (let k = 6; k >= 0; k--) { const x = new Date(now); x.setDate(now.getDate() - k); const m = Math.floor((d[day(x)] || 0) / 60); s += '<div' + (m >= GOAL ? ' class="ok"' : '') + ' title="' + m + ' daqiqa"><i style="--p:' + Math.min(100, Math.round(m / GOAL * 100)) + '%"></i><span>' + dn[x.getDay()] + '</span></div>'; }
    return s + '</div>';
  }
  function handsCard() {
    const f = [['l5', 'Jimjiloq'], ['l4', 'Nomsiz'], ['l3', 'O\'rta'], ['l2', 'Ko\'rsatkich'], ['th', 'Bosh barmoq'], ['r2', 'Ko\'rsatkich'], ['r3', 'O\'rta'], ['r4', 'Nomsiz'], ['r5', 'Jimjiloq']];
    return '<div class="ty-howto"><div><h2>To\'g\'ri o\'tirish</h2><ul><li>Belni tik tuting, ekran ko\'z balandligida bo\'lsin.</li><li>Chap ko\'rsatkich <kbd>F</kbd> da, o\'ng ko\'rsatkich <kbd>J</kbd> da turadi.</li><li>Klaviaturaga emas, ekranga qarang.</li><li>Avval aniqlik, keyin tezlik keladi.</li></ul></div><div>' + hands() + '<div class="ty-legend">' + f.map(x => '<span class="f-' + x[0] + '"><i></i>' + x[1] + '</span>').join('') + '</div></div></div>';
  }

  /* ---------- Dars sahifasi ---------- */
  let stop = null;
  function lesson(app, id) {
    const l = ALL.find(x => x.id === id) || [PLACE, WEAK].find(x => x.id === id); if (!l) return KM.notFound();
    if (!unlocked(l)) { location.hash = 'tezyozish'; return; }
    const i = ALL.indexOf(l), nx = i >= 0 ? ALL[i + 1] : null, extra = i < 0;
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#tezyozish">← Tez yozish</a><h1 class="lt">' + (extra ? '' : e(l.st.t) + ': ') + e(l.t) + '</h1></div></div>' +
      '<section class="band ty-band"><div class="wrap narrow ty-wrap">' +
      (l === PLACE ? '<p class="ty-intro">Odatdagidek yozing, shoshilmang. 1 daqiqadan so\'ng tezlik va aniqlikka qarab mos bosqich ochiladi.</p>' : l === WEAK ? '<p class="ty-intro">Bu matn siz ko\'p xato qilgan tugmalardan tuzildi: ' + (weakKeys().map(c => '<kbd>' + e(c) + '</kbd>').join(' ') || '<kbd>f</kbd> <kbd>j</kbd>') + '</p>' : '') +
      '<div class="ty-live"><div><b id="tyw">0</b><span>so\'z/daqiqa</span></div><div><b id="tya">100%</b><span>aniqlik</span></div><div><b id="tyt">' + (l.time ? l.time : '0') + '</b><span>' + (l.time ? 'soniya qoldi' : 'soniya') + '</span></div><div class="ty-pbar"><i id="typ"></i></div></div>' +
      '<div class="ty-text" id="tytx" tabindex="0" aria-label="Yoziladigan matn. Shu yerni bosib yozishni boshlang"></div>' +
      '<input id="tyin" class="ty-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Shu yerda yozing">' +
      '<p class="ty-hint" id="tyh" aria-live="polite"></p>' +
      '<div class="ty-kb" id="tykb" aria-hidden="true">' + ROWS.map(([r, n]) => '<div class="ty-row r' + n + '">' + r.split('').map(c => '<span class="ty-k f-' + FINGER[c] + ('fj'.includes(c) ? ' bump' : '') + '" data-k="' + e(c) + '">' + e(c) + '</span>').join('') + '</div>').join('') + '<div class="ty-row r4"><span class="ty-k f-th sp" data-k=" ">probel</span></div>' + hands() + '</div>' +
      '<div class="ty-res" id="tyres" hidden></div>' +
      '<p class="muted ty-note">Telefonda emas, haqiqiy klaviaturada mashq qiling. Matnni bosing va yozishni boshlang: vaqt birinchi harfdan hisoblanadi.</p></div></section>';
    run();
    function run() {
      if (stop) stop();
      const text = makeText(l), N = text.length, miss = T().miss;
      let pos = 0, typed = 0, errs = 0, t0 = 0, timer = null, over = false, errAt = new Set();
      const tx = $('#tytx'), inp = $('#tyin'), res = $('#tyres');
      res.hidden = true; tx.hidden = false; $('#tykb').hidden = false;
      tx.innerHTML = text.split('').map((c, k) => '<span data-i="' + k + '"' + (c === ' ' ? ' class="spc"' : '') + '>' + (c === ' ' ? ' ' : e(c)) + '</span>').join('');
      const spans = $$('span', tx), keys = $$('.ty-k'), fingers = $$('#tyhd .hf');
      const focus = () => { inp.focus({ preventScroll: true }); tx.classList.add('fo'); };
      tx.onclick = focus; inp.onblur = () => tx.classList.remove('fo'); focus();
      const show = () => {
        spans.forEach((s, k) => { s.className = (text[k] === ' ' ? 'spc ' : '') + (k < pos ? (errAt.has(k) ? 'bad' : 'ok') : k === pos ? 'cur' : ''); });
        const c = text[pos];
        keys.forEach(k => k.classList.remove('next'));
        if (c != null) {
          const b = baseKey(c), fg = FINGER[b], up = c !== c.toLowerCase() || !!SHIFTED[c];
          const k = $('.ty-k[data-k="' + CSS.escape(b) + '"]'); if (k) k.classList.add('next');
          const shiftF = up ? (fg && fg[0] === 'l' ? 'r5' : 'l5') : '';
          fingers.forEach(h => { h.classList.toggle('on', h.dataset.f === fg); h.classList.toggle('sh', h.dataset.f === shiftF); });
          $('#tyh').innerHTML = (c === ' ' ? 'Probel' : '<kbd>' + e(c) + '</kbd>') + ': ' + (FN[fg] || 'mos') + ' barmoq' + (up ? ' + <kbd>Shift</kbd> (' + (shiftF === 'r5' ? 'o\'ng' : 'chap') + ' jimjiloq)' : '');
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
        if (c === text[pos]) {
          const b = baseKey(c); if (miss[b]) { miss[b] = Math.max(0, miss[b] - .25); if (!miss[b]) delete miss[b]; }
          pos++; if (pos >= N) { show(); return finish(); }
        } else {
          const b = baseKey(text[pos]); if (b !== ' ') miss[b] = Math.min(20, (miss[b] || 0) + 1);
          errs++; errAt.add(pos); tx.classList.remove('shake'); void tx.offsetWidth; tx.classList.add('shake'); if (KM.games && KM.games.SND) KM.games.SND.tap();
        }
        show(); live();
      }
      inp.oninput = () => { const v = inp.value; inp.value = ''; for (const c of v) key(c === '\u2019' || c === '\u2018' || c === '`' && text[pos] === '\'' ? '\'' : c); };
      inp.onkeydown = ev => { if (ev.key === 'Backspace' || ev.key === 'Enter' || ev.key === 'Tab') { if (ev.key !== 'Tab') ev.preventDefault(); } };
      function finish() {
        if (over) return; over = true; clearInterval(timer); live();
        const w = Math.max(0, wpm()), a = acc(), s = stars(l, w, a), d = T().done, prev = d[l.id];
        addTime(Math.min(secs(), l.time || 1e9));
        if (w > (T().best || 0) && a >= 85) T().best = w;
        let xp = 0, msg = '';
        if (l === PLACE) {
          const lvl = a < 85 || w < 12 ? 0 : w < 18 ? 1 : w < 24 ? 2 : w < 30 ? 3 : 4;
          T().place = { wpm: w, acc: a, at: Date.now() };
          T().from = Math.max(T().from || 0, STAGE_AT[lvl]);
          msg = '<p class="ty-place">' + (lvl ? 'Darslar <b>' + e(STAGES[lvl].t) + '</b> bosqichigacha ochildi.' : 'Eng boshidan boshlash tavsiya qilinadi: asosiy qator mustahkam poydevor beradi.') + '</p>';
        } else if (!extra) {
          const p5 = prev ? st5(prev) : 0, improved = !prev || s > p5 || (s === p5 && w > prev.wpm);
          if (improved) d[l.id] = { wpm: w, acc: a, stars: s, v: 5, at: Date.now() };
          xp = !prev ? 5 + s * 3 : s > p5 ? (s - p5) * 3 : 0;
        }
        if (xp) KM.store.addXP(xp); else KM.store.save();
        if (KM.store.act && !extra) KM.store.act('tezyozish', l.id, w + ' s/d');
        if (KM.games && KM.games.SND) KM.games.SND.win();
        tx.hidden = true; $('#tykb').hidden = true; $('#tyh').textContent = '';
        const top = Object.entries(T().miss).sort((x, y) => y[1] - x[1]).slice(0, 3).filter(x => x[1] >= 1).map(x => '<kbd>' + e(x[0]) + '</kbd>');
        res.innerHTML = '<div class="gm-stars" aria-label="' + s + ' yulduz">' + [1, 2, 3, 4, 5].map(k => '<span class="' + (k <= s ? 'on' : '') + '">★</span>').join('') + '</div>' +
          '<h2>' + (s === 5 ? 'Mukammal!' : s === 4 ? 'Ajoyib!' : s === 3 ? 'Yaxshi natija!' : 'Mashqni davom ettiring') + '</h2>' +
          '<div class="ty-sum"><div><b>' + w + '</b><span>so\'z/daqiqa</span></div><div><b>' + a + '%</b><span>aniqlik</span></div><div><b>' + errs + '</b><span>xato</span></div>' + (xp ? '<div><b>+' + xp + '</b><span>XP</span></div>' : '') + '</div>' + msg +
          (l === PLACE ? '' : '<p class="muted">5 yulduz uchun: aniqlik kamida 98% va tezlik kamida ' + TARGET[l.st.k] + ' so\'z/daqiqa.</p>') +
          (top.length && errs ? '<p class="muted">Qiyin tugmalar: ' + top.join(' ') + ' · <a href="#tezyozish-xk">alohida mashq qilish</a></p>' : '') +
          '<p class="muted">Bugun: ' + todayMin() + ' / ' + GOAL + ' daqiqa</p>' +
          '<div class="acts"><button class="btn" id="tyag">↻ Qayta</button>' + (nx ? '<a class="btn pri" href="#tezyozish-' + nx.id + '">Keyingi: ' + e(nx.t) + ' →</a>' : '<a class="btn pri" href="#tezyozish">Barcha darslar</a>') + '</div>';
        res.hidden = false; $('#tyag').onclick = run;
      }
      show();
      stop = () => { if (!over && t0) { addTime(secs()); KM.store.save(); } over = true; clearInterval(timer); };
    }
    KM.onLeave(() => { if (stop) { stop(); stop = null; } });
  }

  /* ---------- O'yin: So'z yomg'iri ---------- */
  function game(app) {
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#tezyozish">← Tez yozish</a><h1 class="lt">So\'z yomg\'iri</h1></div></div>' +
      '<section class="band ty-band"><div class="wrap narrow ty-wrap">' +
      '<div class="ty-live"><div><b id="tgs">0</b><span>ball</span></div><div><b id="tgl" aria-label="Jonlar">❤❤❤</b><span>jon</span></div><div><b id="tgv">1</b><span>daraja</span></div></div>' +
      '<div class="ty-rain" id="tgr"><div class="ty-rain-c" id="tgc"><h2>So\'z yomg\'iri</h2><p>So\'z yerga tushmasidan oldin uni yozing. To\'g\'ri yozilgan so\'z o\'zi yo\'qoladi. 3 ta so\'z tushib ketsa, o\'yin tugaydi.</p><button class="btn pri big" id="tgo">Boshlash</button></div></div>' +
      '<input id="tgi" class="ty-gin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Shu yerga yozing" aria-label="So\'zni yozing" disabled></div></section>';
    const box = $('#tgr'), inp = $('#tgi'), pool = WORDS.filter(w => w.length > 1);
    let ws = [], score = 0, lives = 3, cleared = 0, raf = 0, last = 0, nextAt = 0, t0 = 0, on = false;
    const lvl = () => 1 + Math.floor(cleared / 8);
    const hud = () => { $('#tgs').textContent = score; $('#tgl').textContent = '❤'.repeat(lives) + '♡'.repeat(3 - lives); $('#tgv').textContent = lvl(); };
    function spawn() {
      const w = rnd(pool), el = document.createElement('span');
      el.className = 'ty-drop'; el.textContent = w; el.style.left = (4 + Math.random() * 70) + '%';
      box.appendChild(el); ws.push({ w, el, y: -30 });
    }
    function mark() { const v = inp.value; ws.forEach(o => o.el.classList.toggle('pre', !!v && o.w.startsWith(v))); }
    function tick(t) {
      if (!on) return;
      const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
      const H = box.clientHeight, v = (H / 9) * (1 + (lvl() - 1) * .18);
      if (t >= nextAt) { spawn(); nextAt = t + Math.max(650, 2100 - lvl() * 160); }
      ws = ws.filter(o => {
        o.y += v * dt; o.el.style.transform = 'translateY(' + o.y + 'px)';
        if (o.y < H - 28) return true;
        o.el.remove(); lives--; box.classList.remove('hit'); void box.offsetWidth; box.classList.add('hit'); hud();
        return false;
      });
      if (lives <= 0) return end();
      raf = requestAnimationFrame(tick);
    }
    inp.oninput = () => {
      const v = inp.value.replace(/[\u2019\u2018`]/g, '\'').trim().toLowerCase();
      inp.value = v;
      const hit = ws.find(o => o.w === v);
      if (hit) {
        ws = ws.filter(o => o !== hit); hit.el.classList.add('pop'); setTimeout(() => hit.el.remove(), 250);
        cleared++; score += hit.w.length * 10 * lvl(); inp.value = ''; hud();
        if (KM.games && KM.games.SND) KM.games.SND.tap();
      }
      mark();
    };
    function start() {
      ws.forEach(o => o.el.remove()); ws = []; score = 0; lives = 3; cleared = 0; last = 0; nextAt = 0; t0 = Date.now(); on = true;
      $('#tgc').hidden = true; inp.disabled = false; inp.value = ''; inp.focus(); hud();
      raf = requestAnimationFrame(tick);
    }
    function end() {
      on = false; cancelAnimationFrame(raf); inp.disabled = true; inp.blur();
      const secs = (Date.now() - t0) / 1000, t = T(), rec = score > (t.game || 0);
      addTime(secs);
      let xp = 0; if (rec) { xp = Math.min(15, Math.floor((score - (t.game || 0)) / 100)); t.game = score; }
      if (xp) KM.store.addXP(xp); else KM.store.save();
      if (KM.games && KM.games.SND) KM.games.SND.win();
      const c = $('#tgc'); c.hidden = false;
      c.innerHTML = '<h2>' + (rec ? 'Yangi rekord!' : 'O\'yin tugadi') + '</h2><p><b>' + score + '</b> ball · ' + cleared + ' ta so\'z · ' + lvl() + '-daraja' + (xp ? ' · +' + xp + ' XP' : '') + '</p><p class="muted">Rekordingiz: ' + (t.game || 0) + ' ball</p><button class="btn pri big" id="tgo">Yana o\'ynash</button>';
      $('#tgo').onclick = start;
    }
    $('#tgo').onclick = start;
    KM.onLeave(() => { if (on) { on = false; cancelAnimationFrame(raf); addTime((Date.now() - t0) / 1000); KM.store.save(); } });
  }

  function route(h, app) {
    const m = /^tezyozish-([a-z0-9]+)$/.exec(h);
    if (m && m[1] === 'oyin') game(app); else if (m) lesson(app, m[1]); else hub(app);
  }
  KM.typing = { route, lessons: ALL };
})();
