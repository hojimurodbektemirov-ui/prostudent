/* Savodxonlik: kompyuter savodxonligi, kiberxavfsizlik, tarmoq va multimedia bo'yicha interaktiv amaliyotlar.
   Har bir amaliyot O'yinlar dvigatelida ishlaydi (bosqichlar, yulduzlar, progress), lekin o'z bo'limida ko'rinadi: sec: 'savodxonlik'. */
(function () {
  if (!KM.games) return;
  const { U } = KM.games, e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const SEC = 'savodxonlik';
  KM.games.secName[SEC] = 'Savodxonlik';
  const MODS = [
    ['kompyuter', '💻', 'Kompyuter asoslari', 'Qismlar, portlar va tezkor tugmalar'],
    ['xavfsizlik', '🛡️', 'Kiberxavfsizlik', 'Parol, firibgarlar va internetda xavfsiz yurish'],
    ['tarmoq', '🌐', 'Tarmoq va axborot', 'Qurilmalarni ulash va ma\'lumotni kodlash'],
    ['media', '🎨', 'Raqamli tasvir', 'Ekrandagi ranglar qanday hosil bo\'ladi'],
    ['kichik', '🧸', 'Kichiklar uchun', 'Shakllar va sichqoncha. Boshqa o\'yinlar pastda: 1–4-sinf']
  ];
  const add = g => KM.games.add(Object.assign({ sec: SEC }, g));

  /* ======================= 1. Kompyuter yig'ish ======================= */
  const SLOTS = [
    { k: 'cpu', n: ['Protsessor', 'Hisob-kitob qiladigan «miya»', 'CPU socket'] },
    { k: 'fan', n: ['Sovutgich', 'Protsessorni qizib ketishdan saqlaydi', 'CPU_FAN'] },
    { k: 'ram', n: ['Operativ xotira', 'Ishlayotgan dasturlar vaqtincha turadigan joy', 'DIMM'] },
    { k: 'gpu', n: ['Videokarta', 'Tasvir va o\'yin grafikasini chizadi', 'PCIe x16'], w: 2 },
    { k: 'ssd', n: ['SSD disk', 'Tez doimiy xotira', 'M.2'] },
    { k: 'hdd', n: ['Qattiq disk', 'Katta hajmli doimiy xotira', 'SATA'] },
    { k: 'wifi', n: ['Wi-Fi karta', 'Simsiz internetga ulaydi', 'PCIe x1'] },
    { k: 'psu', n: ['Quvvat bloki', 'Hamma qismlarga tok beradi', 'ATX 24-pin'], w: 3 }
  ];
  const PARTS = { cpu: ['🧠', 'Protsessor', 'Protsessor (CPU) buyruqlarni bajaradi va hisoblaydi.'], fan: ['🌀', 'Sovutgich', 'Sovutgich protsessor ustiga o\'rnatiladi va issiqni chiqaradi.'], ram: ['📏', 'Operativ xotira (RAM)', 'RAM kompyuter o\'chganda tozalanadi. Hajmi qancha katta bo\'lsa, shuncha ko\'p dastur birga ishlaydi.'], gpu: ['🎮', 'Videokarta (GPU)', 'Videokarta monitorga chiqadigan tasvirni tayyorlaydi.'], ssd: ['💾', 'SSD disk', 'SSD fayllarni doimiy saqlaydi va qattiq diskdan ancha tez ishlaydi.'], hdd: ['🗄️', 'Qattiq disk (HDD)', 'HDD aylanuvchi disklarda katta hajmdagi ma\'lumotni saqlaydi.'], wifi: ['📶', 'Wi-Fi karta', 'Wi-Fi karta kompyuterni simsiz tarmoqqa ulaydi.'], psu: ['🔌', 'Quvvat bloki (PSU)', 'Quvvat bloki rozetkadagi tokni qismlarga kerakli kuchlanishga aylantiradi.'] };
  const DECOY = [['🖨️', 'Printer', 'Printer korpus ichiga emas, tashqaridan USB yoki Wi-Fi orqali ulanadi.'], ['🖱️', 'Sichqoncha', 'Sichqoncha tashqi kiritish qurilmasi, u USB portga ulanadi.'], ['🖥️', 'Monitor', 'Monitor tashqi chiqarish qurilmasi, u HDMI yoki DisplayPort orqali ulanadi.'], ['⌨️', 'Klaviatura', 'Klaviatura tashqi kiritish qurilmasi, u USB portga ulanadi.']];
  add({ id: 'pcyig', mod: 'kompyuter', t: 'Kompyuter yig\'ish', d: 'Qismlarni ona platadagi to\'g\'ri uyaga o\'rnatib, kompyuterni yig\'ing', band: 'o', skill: 'Kompyuter qismlari', ic: '🧩', c1: '#bbf7d0', c2: '#0f9d7a', levels: 3,
    how: lv => ['Qismni tanlang, keyin ona platadagi uning joyini bosing. Uyalarda qism nomi yozilgan.', 'Endi uyalarda qism vazifasi yozilgan. Ehtiyot bo\'ling: ba\'zi qurilmalar korpus ichiga kirmaydi!', 'Ustalar darajasi: uyalarda faqat texnik nom bor (CPU socket, DIMM, PCIe…).'][lv - 1],
    play(host, lv, api) {
      const slots = lv === 1 ? SLOTS.filter(s => ['cpu', 'fan', 'ram', 'gpu', 'ssd', 'psu'].includes(s.k)) : SLOTS;
      const parts = U.shuffle(slots.map(s => ({ k: s.k, ic: PARTS[s.k][0], t: PARTS[s.k][1] })).concat(lv > 1 ? U.pick(DECOY, lv === 2 ? 2 : 3).map(d => ({ k: 'x', ic: d[0], t: d[1], why: d[2] })) : []));
      host.innerHTML = '<div class="pcb"><div><div class="pcb-parts">' + parts.map((p, i) => '<button class="pcb-part" data-i="' + i + '"><span>' + p.ic + '</span>' + e(p.t) + '</button>').join('') + '</div><p class="pcb-info" id="pci" aria-live="polite"></p></div>' +
        '<div class="pcb-board" role="group" aria-label="Ona plata">' + slots.map(s => '<button class="pcb-slot' + (s.w ? ' w' + s.w : '') + '" data-k="' + s.k + '"><b>' + e(s.n[lv - 1]) + '</b>' + (lv === 3 ? '' : '<small>bo\'sh uya</small>') + '</button>').join('') + '</div></div>';
      let sel = null, got = 0; api.step(0, slots.length);
      host.onclick = ev => {
        const p = ev.target.closest('.pcb-part'), s = ev.target.closest('.pcb-slot');
        if (p) { $$('.pcb-part', host).forEach(x => x.classList.remove('on')); sel = p; p.classList.add('on'); api.tap(); return; }
        if (!s || s.classList.contains('full')) return;
        if (!sel) { $('#pci', host).textContent = 'Avval chap tomondan qismni tanlang.'; return; }
        const part = parts[+sel.dataset.i];
        if (part.k === s.dataset.k) {
          s.classList.add('full'); s.innerHTML = '<span>' + part.ic + '</span><b>' + e(part.t) + '</b>'; sel.classList.add('used'); sel = null; got++;
          api.ok(s); api.step(got, slots.length); $('#pci', host).innerHTML = '✓ ' + e(PARTS[part.k][2]);
          if (got === slots.length) setTimeout(() => { $('#pci', host).innerHTML = '🎉 Kompyuter yig\'ildi! Endi uni yoqsa bo\'ladi.'; api.done(); }, 700);
        } else { api.miss(s); $('#pci', host).innerHTML = '✗ ' + e(part.why || (part.t + ' bu uyaga to\'g\'ri kelmaydi.')); if (part.k === 'x') { sel.classList.add('used'); sel = null; } }
      };
    } });

  /* ======================= 2. Portlarga ulash ======================= */
  const PORTS = [
    ['🖱️', 'Sichqoncha kabeli', 'USB-A'], ['📱', 'Zamonaviy telefon zaryadi', 'USB-C'], ['🖥️', 'Monitor yoki televizor', 'HDMI'],
    ['🌐', 'Internet kabeli (LAN)', 'Ethernet (RJ-45)'], ['🎧', 'Simli quloqchin', '3,5 mm audio'], ['🎤', 'Simli mikrofon', 'Mikrofon kirishi (pushti)'],
    ['📽️', 'Eski proyektor', 'VGA'], ['🖥️', 'O\'yin monitori (144 Gs)', 'DisplayPort'], ['🔌', 'Noutbuk quvvati', 'Quvvat (DC) kirishi'],
    ['💳', 'Fotoapparat xotira kartasi', 'SD karta o\'rni'], ['🖨️', 'Eski printer kabeli', 'USB-B']
  ];
  add({ id: 'portlar', mod: 'kompyuter', t: 'Portlarga ulash', d: 'Har bir kabel va qurilmani kompyuterning to\'g\'ri portiga ulash', band: 'o', skill: 'Portlar va ulanish', ic: '🔌', c1: '#bfdbfe', c2: '#2f6bff', levels: 3,
    how: lv => ['Chapdagi qurilmani tanlang, keyin u ulanadigan portni bosing.', 'Ko\'proq qurilma. Audio kirish va chiqishni adashtirmang!', 'Hammasi: VGA, DisplayPort, USB-B va SD karta ham bor.'][lv - 1],
    play(host, lv, api) {
      const base = PORTS.slice(0, 5), more = PORTS.slice(5);
      const set = lv === 1 ? U.pick(base, 4) : lv === 2 ? U.pick(base, 4).concat(U.pick(more.slice(0, 4), 2)) : U.pick(PORTS, 8);
      KM.games.matcher(host, api, set);
    } });

  /* ======================= 3. Tezkor tugmalar ======================= */
  const HK = [
    [['Ctrl', 'C'], 'Belgilangan matnni nusxalash', 'Matn: «Salom» belgilangan'],
    [['Ctrl', 'V'], 'Nusxalangan matnni qo\'yish', 'Kursor bo\'sh joyda turibdi'],
    [['Ctrl', 'X'], 'Matnni qirqib olish', 'Gap belgilangan, uni boshqa joyga ko\'chiramiz'],
    [['Ctrl', 'Z'], 'Oxirgi amalni bekor qilish', 'Bir so\'z xato o\'chirib yuborildi'],
    [['Ctrl', 'A'], 'Hammasini belgilash', 'Butun hujjatni belgilash kerak'],
    [['Ctrl', 'S'], 'Faylni saqlash', 'Hujjat yozib bo\'lindi'],
    [['Ctrl', 'F'], 'Sahifadan so\'z qidirish', 'Uzun matndan «parol» so\'zini topish kerak'],
    [['Ctrl', 'P'], 'Chop etish (printerga yuborish)', 'Hujjat qog\'ozga kerak'],
    [['Ctrl', 'Y'], 'Bekor qilingan amalni qaytarish', 'Ctrl+Z ko\'p bosilib ketdi'],
    [['Ctrl', 'T'], 'Brauzerda yangi tab ochish', 'Yangi sayt ochish kerak'],
    [['Ctrl', 'W'], 'Joriy tabni yopish', 'Keraksiz tab ochiq qoldi'],
    [['Alt', 'Tab'], 'Ochiq oynalar orasida o\'tish', 'Word va brauzer ochiq'],
    [['Win', 'D'], 'Ish stolini ko\'rsatish', 'Hamma oynalar ochiq, ish stoli kerak'],
    [['Win', 'E'], 'Fayllar (Provodnik) oynasini ochish', 'Papkani topish kerak'],
    [['Win', 'L'], 'Kompyuterni qulflash', 'Kompyuterdan bir daqiqaga turib ketyapsiz'],
    [['Win', 'Shift', 'S'], 'Ekrandan skrinshot olish', 'Xato xabarining rasmi kerak'],
    [['Ctrl', 'Shift', 'Esc'], 'Vazifalar dispetcherini ochish', 'Dastur qotib qoldi'],
    [['F2'], 'Faylni qayta nomlash', 'Fayl belgilangan, nomini o\'zgartirish kerak'],
    [['F5'], 'Sahifani yangilash', 'Sayt eskicha ko\'rinyapti']
  ];
  const kb = ks => ks.map(k => '<kbd>' + e(k) + '</kbd>').join('+');
  add({ id: 'hotkey', mod: 'kompyuter', t: 'Tezkor tugmalar', d: 'Ctrl+C, Alt+Tab, Win+L kabi tugmalarni bilib, ishni tezlashtirish', band: 'o', skill: 'Tezkor tugmalar', ic: '⚡', c1: '#fde68a', c2: '#e8590c', levels: 3,
    how: lv => ['Vazifaga mos tugmalarni tanlang. Kompyuterda bo\'lsangiz, shu tugmalarni klaviaturada bosib ham javob berish mumkin.', 'Brauzer va hujjatlar bilan ishlash tugmalari. Javobni ekrandan tanlang: Ctrl+W ni haqiqatda bossangiz, sahifa yopiladi!', 'Windows tugmalari: ish stoli, qulflash, skrinshot, qotgan dastur.'][lv - 1],
    play(host, lv, api) {
      const pool = lv === 1 ? HK.slice(0, 6) : lv === 2 ? HK.slice(3, 12) : HK.slice(11);
      const qs = U.pick(pool, Math.min(6, pool.length)); let i = 0, busy = false;
      const keyName = ev => ev.key === 'Meta' || ev.key === 'OS' ? 'Win' : ev.key.length === 1 ? ev.key.toUpperCase() : ev.key === 'Escape' ? 'Esc' : ev.key;
      function show() {
        const q = qs[i]; api.step(i, qs.length);
        const opts = U.shuffle([q].concat(U.pick(HK.filter(x => x !== q), 3)));
        host.innerHTML = '<div class="hk"><div class="hk-win"><div class="hk-win-b"><i></i><i></i><i></i></div><div class="hk-win-c">' + e(q[2]) + '</div></div><p class="hk-q">' + e(q[1]) + '</p><div class="hk-press" id="hkp" aria-live="polite"></div><div class="hk-opts">' + opts.map(o => '<button data-k="' + e(o[0].join('+')) + '">' + kb(o[0]) + '</button>').join('') + '</div></div>';
      }
      function answer(k, el) {
        if (busy) return; const q = qs[i];
        if (k === q[0].join('+')) { api.ok(el); busy = true; $('#hkp', host).innerHTML = kb(q[0]) + ' ✓'; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 700); }
        else { api.miss(el); $('#hkp', host).innerHTML = 'To\'g\'ri javob: ' + kb(q[0]); }
      }
      host.onclick = ev => { const b = ev.target.closest('[data-k]'); if (b) answer(b.dataset.k, b); };
      const down = ev => {
        if (!host.isConnected || i >= qs.length || ev.target.closest('input,textarea')) return;
        if (['Control', 'Shift', 'Alt', 'Meta', 'OS'].includes(ev.key)) return;
        const parts = []; if (ev.ctrlKey) parts.push('Ctrl'); if (ev.metaKey) parts.push('Win'); if (ev.shiftKey) parts.push('Shift'); if (ev.altKey) parts.push('Alt');
        if (!parts.length && !/^F\d+$/.test(ev.key)) return;
        ev.preventDefault();
        answer(parts.concat(keyName(ev)).join('+'), $('#hkp', host));
      };
      document.addEventListener('keydown', down);
      show();
      return () => document.removeEventListener('keydown', down);
    } });

  /* ======================= 4. Kuchli parol ======================= */
  const PAIRS = [
    ['123456', 'Qovun!Yashil7Tog\''], ['parol', 'Kitob_Oyna_2026!'], ['qwerty', 'Ruchka9#Daraxt'], ['aziza2012', 'B0g\'dagi*Olma'],
    ['11111111', 'Mushuk+Sakradi4'], ['Toshkent', 'T0shkent_Kuz!Yomg\'ir'], ['admin', 'Q@lam-Daftar-55'], ['iloveyou', 'Sevimli$Kino8x'],
    ['abc123', 'Yulduz.Osmon.31'], ['1q2w3e', 'Choynak&Non&Sut1']
  ];
  const COMMON = ['123456', 'parol', 'password', 'qwerty', '111111', 'abc123', 'admin', 'iloveyou', '12345678', 'salom', 'toshkent'];
  const RULES = [
    ['12 ta yoki undan ko\'p belgi', p => p.length >= 12],
    ['Katta harf (A–Z)', p => /[A-Z]/.test(p)],
    ['Kichik harf (a–z)', p => /[a-z]/.test(p)],
    ['Raqam (0–9)', p => /\d/.test(p)],
    ['Belgi (! @ # $ _ …)', p => /[^A-Za-z0-9]/.test(p)],
    ['Mashhur parol yoki ismingiz emas', p => { const lo = p.toLowerCase(), nm = KM.session && KM.session.user ? String(KM.session.user.full_name || '').split(' ')[0].toLowerCase() : ''; return p.length > 0 && !COMMON.some(c => lo.includes(c)) && !(nm.length > 2 && lo.includes(nm)); }]
  ];
  function crackTime(p) {
    let pool = 0; if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^A-Za-z0-9]/.test(p)) pool += 32;
    if (!p || COMMON.some(c => p.toLowerCase() === c)) return 'bir zumda';
    const sec = Math.pow(pool || 1, p.length) / 1e10;
    const U2 = [[60, 'soniya'], [3600, 'daqiqa'], [86400, 'soat'], [31536000, 'kun'], [31536000e2, 'yil'], [Infinity, 'asr']];
    if (sec < 1) return 'bir soniyadan kam';
    let d = 1; for (const [lim, n] of U2) { if (sec < lim) return Math.max(1, Math.round(sec / d)).toLocaleString('uz') + ' ' + n; d = lim; }
    return 'ming yillar';
  }
  add({ id: 'parol', mod: 'xavfsizlik', t: 'Kuchli parol', d: 'Qaysi parol kuchliroq? O\'zingiz buzib bo\'lmaydigan parol tuzing', band: 'o', skill: 'Kiberxavfsizlik', ic: '🔐', c1: '#ddd6fe', c2: '#6a4ce2', levels: 3,
    how: lv => ['Ikki paroldan kuchlirog\'ini tanlang.', 'Parol laboratoriyasi: hamma shartlarga javob beradigan parol yozing. Haqiqiy parolingizni yozmang!', 'Qiyinroq: ikkalasi ham uzun, lekin bittasida zaif joy bor.'][lv - 1],
    play(host, lv, api) {
      if (lv === 2) {
        host.innerHTML = '<div class="pw-lab"><label class="lab" for="pwi">O\'ylab topilgan parol (bu yerda saqlanmaydi)</label><input class="pw-in" id="pwi" autocomplete="off" spellcheck="false" placeholder="Masalan: Uch_Mushuk+Qor7"><div class="pw-meter"><i id="pwm"></i></div><p class="pw-crack" id="pwc"></p><ul class="pw-rules">' + RULES.map((r, i) => '<li data-i="' + i + '">' + e(r[0]) + '</li>').join('') + '</ul><p class="muted">Maslahat: 3–4 ta bog\'liq bo\'lmagan so\'zni belgi va raqam bilan qo\'shing. Uni eslab qolish oson, buzish qiyin.</p></div>';
        const inp = $('#pwi', host); let won = false, best = 0; inp.focus();
        inp.oninput = () => {
          const p = inp.value, ok = RULES.map(r => r[1](p)), n = ok.filter(Boolean).length;
          $$('.pw-rules li', host).forEach((li, i) => li.classList.toggle('ok', ok[i]));
          const m = $('#pwm', host); m.style.width = Math.round(n / RULES.length * 100) + '%'; m.style.background = n <= 2 ? '#e5484d' : n <= 4 ? '#f2a600' : '#0f9d7a';
          $('#pwc', host).innerHTML = p ? 'Kompyuter bu parolni taxminan <b>' + e(crackTime(p)) + '</b> da topadi.' : '';
          if (n > best) { best = n; api.step(n, RULES.length); }
          if (n === RULES.length && !won) { won = true; api.ok(inp); setTimeout(() => api.done(3), 500); }
        };
        api.step(0, RULES.length); return;
      }
      const pool = lv === 1 ? PAIRS : [['Kompyuter2026!', 'Choynak&Non&Sut1'], ['Sevimli$Kino8x', 'Aziza_Karimova_2012'], ['Uch.Qizil.Olma.9', '12345678Abcdefg'], ['Qwertyuiop123!', 'Mushuk+Sakradi4'], ['Bulut%Daryo%Tosh', 'Toshkent2026!!'], ['Parol_Parol_123', 'Q@lam-Daftar-55']];
      const why3 = { 'Kompyuter2026!': 'Bitta lug\'at so\'zi va yil: buzuvchilar avval shunday parollarni sinaydi.', 'Aziza_Karimova_2012': 'Ism, familiya va tug\'ilgan yilni tanishlar ham, ijtimoiy tarmoqlar ham biladi.', '12345678Abcdefg': 'Bu klaviaturadagi ketma-ketlik, uni birinchi bo\'lib sinab ko\'rishadi.', 'Qwertyuiop123!': 'Klaviatura qatori va 123: juda mashhur andoza.', 'Toshkent2026!!': 'Shahar nomi va yil: oson topiladi.', 'Parol_Parol_123': '«Parol» so\'zi va 123: eng mashhur parollar ro\'yxatida bor.' };
      const qs = U.pick(pool, 6); let i = 0, busy = false;
      function show() {
        const [weak, strong] = qs[i], o = U.shuffle([weak, strong]); api.step(i, qs.length);
        host.innerHTML = '<div class="pw-lab"><p class="hk-q">Qaysi parol kuchliroq?</p><div class="pw-pair">' + o.map(x => '<button class="pw-opt" data-p="' + e(x) + '">' + e(x) + '</button>').join('') + '</div><p class="tf-why" id="pww" aria-live="polite"></p></div>';
      }
      host.onclick = ev => {
        const b = ev.target.closest('.pw-opt'); if (!b || busy) return; const [weak, strong] = qs[i];
        const w = $('#pww', host);
        if (b.dataset.p === strong) { api.ok(b); w.innerHTML = '✓ ' + (why3[weak] ? e(why3[weak]) : 'Uzun, harf, raqam va belgilar aralash. Zaif parolni kompyuter ' + e(crackTime(weak)) + ' da topadi.'); }
        else { api.miss(b); w.innerHTML = '✗ ' + (why3[weak] ? e(why3[weak]) : '«' + e(weak) + '» juda qisqa yoki mashhur: kompyuter uni ' + e(crackTime(weak)) + ' da topadi.'); }
        busy = true; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 2100);
      };
      show();
    } });

  /* ======================= 5. Firibgar bilan chat ======================= */
  const SCAM = [
    { who: 'Telegram Premium 🎁', av: '🎁', sub: 'bot', msgs: [
      ['them', 'Tabriklaymiz! 🎉 Siz Telegram Premium\'ni 1 yilga BEPUL yutib oldingiz!'],
      ['them', 'Sovg\'ani olish uchun telefoningizga kelgan 5 xonali kodni shu yerga yozing. 10 daqiqada kod eskiradi!'],
      { q: true, opts: [['Kodni yuboraman, sovg\'a kerak', 0, 'Kod bilan firibgar akkauntingizga kiradi va do\'stlaringizdan pul so\'raydi. Tasdiqlash kodini HECH KIMGA aytmang.'], ['Kodni bermayman va botni bloklayman', 1, 'To\'g\'ri! Telegram hech qachon kodni chatda so\'ramaydi.'], ['Avval ota-onamdan so\'rayman, keyin yuboraman', 0, 'Kattalarga aytish yaxshi, lekin kodni baribir hech kimga yubormaslik kerak.']] },
      ['them', 'Shoshiling! Bo\'lmasa sovg\'a boshqa odamga o\'tadi 😱'],
      { q: true, opts: [['Yaxshi, mana kod: 48213', 0, 'Shoshiltirish firibgarlarning asosiy usuli. Ular o\'ylashga vaqt bermaydi.'], ['Javob bermayman, «Shikoyat» tugmasini bosaman', 1, 'Barakalla! Shikoyat qilsangiz, bot boshqalarni ham aldamaydi.']] }
    ] },
    { who: 'Jasur (sinfdosh)', av: '🧑', sub: 'onlayn', msgs: [
      ['them', 'Salom! Tezda yordam kerak, iltimos 🙏'],
      ['them', 'Kartamga pul tashlab tura olasanmi? Ertaga qaytaraman. Mana raqam: 8600 •••• •••• 4417'],
      { q: true, opts: [['Darhol tashlayman, do\'st-ku', 0, 'Akkaunt buzilgan bo\'lishi mumkin. Avval do\'stingizga boshqa yo\'l bilan, masalan qo\'ng\'iroq qilib tekshiring.'], ['Jasurga qo\'ng\'iroq qilib, o\'zimi ekanini tekshiraman', 1, 'To\'g\'ri! Buzilgan akkauntlardan aynan shunday xabarlar keladi.'], ['Qancha kerakligini so\'rayman', 0, 'Suhbatni davom ettirish firibgarga ishonch beradi. Avval tekshiring.']] },
      ['sys', 'Siz Jasurga qo\'ng\'iroq qildingiz. U: «Men hech narsa yozmadim, akkauntimni buzishibdi!»'],
      ['them', 'Nega jim qolding? Tezroq, iltimos!!!'],
      { q: true, opts: [['Hammaga aytaman: Jasurning akkauntiga javob bermanglar', 1, 'Zo\'r! Boshqalarni ogohlantirish ham xavfsizlikning bir qismi.'], ['Firibgar bilan urishaman', 0, 'Bahslashish foydasiz. Bloklang, shikoyat qiling va boshqalarni ogohlantiring.']] }
    ] },
    { who: 'Bank xavfsizlik xizmati', av: '🏦', sub: 'noma\'lum raqam', msgs: [
      ['them', 'Assalomu alaykum. Kartangizdan shubhali to\'lov urinishi bo\'ldi. Kartani bloklashimiz kerak.'],
      ['them', 'Tasdiqlash uchun karta raqami, amal qilish muddati va orqasidagi 3 ta raqamni yuboring.'],
      { q: true, opts: [['Karta ma\'lumotlarini yuboraman', 0, 'Haqiqiy bank hech qachon karta ma\'lumotlari, CVV yoki SMS kodni so\'ramaydi.'], ['Hech narsa yubormayman, bankning rasmiy raqamiga o\'zim qo\'ng\'iroq qilaman', 1, 'To\'g\'ri! Bank raqami kartaning orqasida yozilgan, faqat o\'sha raqamga ishoning.']] },
      ['them', 'Unda shu havolaga kirib, ma\'lumotlarni o\'zingiz kiriting: bank-uz-xavfsiz.click'],
      { q: true, opts: [['Havolani ochaman, bank-ku', 0, 'Manzil bankniki emas. Firibgar saytlar haqiqiyga juda o\'xshaydi.'], ['Havolani ochmayman va ota-onamga aytaman', 1, 'Barakalla! Shubhali havolani ochmang va kattalarga ayting.']] },
      ['them', 'Agar hozir qilmasangiz, hamma pulingiz yo\'qoladi!'],
      { q: true, opts: [['Qo\'rqib, aytganini qilaman', 0, 'Qo\'rqitish ham firibgarlar usuli. Xotirjam bo\'ling va rasmiy manbadan tekshiring.'], ['Raqamni bloklayman', 1, 'To\'g\'ri! Siz firibgarning barcha hiylalarini tanidingiz.']] }
    ] }
  ];
  add({ id: 'firibgar', mod: 'xavfsizlik', t: 'Firibgar bilan chat', d: 'Telegramdagi firibgarni tanib, to\'g\'ri javob berish', band: 'o', skill: 'Kiberxavfsizlik', ic: '🕵️', c1: '#fecaca', c2: '#e5484d', levels: 3,
    how: lv => ['Sizga «sovg\'a» haqida xabar keldi. Xavfsiz javobni tanlang.', 'Sinfdoshingiz yozdi, lekin nimadir g\'alati.', '«Bank xodimi» yozyapti. Hiylalarni toping.'][lv - 1],
    play(host, lv, api) {
      const S = SCAM[lv - 1], qn = S.msgs.filter(m => m.q).length; let i = 0, qi = 0, alive = true;
      host.innerHTML = '<div class="ch"><div class="ch-top"><span class="ch-av">' + S.av + '</span><div><b>' + e(S.who) + '</b><small>' + e(S.sub) + '</small></div></div><div class="ch-log" id="chl" aria-live="polite"></div><div class="ch-opts" id="cho"></div></div>';
      const log = $('#chl', host), opts = $('#cho', host);
      const put = (cls, t) => { const d = document.createElement('div'); d.className = 'ch-m ' + cls; d.textContent = t; log.appendChild(d); log.scrollTop = log.scrollHeight; };
      api.step(0, qn);
      function next() {
        if (!alive) return;
        if (i >= S.msgs.length) { api.step(1, 1); return setTimeout(() => api.done(), 600); }
        const m = S.msgs[i++];
        if (m.q) { opts.innerHTML = m.opts.map((o, k) => '<button data-k="' + k + '">' + e(o[0]) + '</button>').join(''); opts.onclick = ev => {
          const b = ev.target.closest('button'); if (!b) return; const o = m.opts[+b.dataset.k]; opts.innerHTML = ''; put('me', o[0]);
          if (o[1]) { api.ok(log); put('good', '✓ ' + o[2]); } else { api.miss(log); put('warn', '⚠️ ' + o[2]); }
          qi++; api.step(qi, qn); setTimeout(next, 1400);
        }; return; }
        put(m[0], m[1]); setTimeout(next, m[0] === 'sys' ? 1200 : 900);
      }
      next();
      return () => { alive = false; };
    } });

  /* ======================= 6. To'g'ri yoki noto'g'ri ======================= */
  const TF = [
    [['Kompyuter o\'chganda RAM dagi ma\'lumotlar o\'chib ketadi.', 1, 'Ha, RAM vaqtinchalik xotira. Shuning uchun faylni saqlash kerak.'], ['Monitor kiritish qurilmasi.', 0, 'Monitor ma\'lumotni chiqaradi, u chiqarish qurilmasi.'], ['1 bayt 8 bitdan iborat.', 1, 'To\'g\'ri, 1 bayt = 8 bit.'], ['Fleshka doimiy xotira qurilmasi.', 1, 'Ha, kompyuter o\'chsa ham fayllar fleshkada qoladi.'], ['Protsessorni kompyuterning «miyasi» deyishadi.', 1, 'To\'g\'ri, u barcha hisob-kitoblarni bajaradi.'], ['Klaviatura chiqarish qurilmasi.', 0, 'Klaviatura orqali ma\'lumot kiritiladi.'], ['Windows bu operatsion tizim.', 1, 'Ha, Windows, macOS, Linux va Android operatsion tizimlar.'], ['Ish stolidagi yorliqni o\'chirsangiz, dastur ham o\'chib ketadi.', 0, 'Yorliq faqat havola. Dastur o\'z joyida qoladi.']],
    [['Bir xil parolni hamma saytda ishlatish xavfsiz.', 0, 'Bitta sayt buzilsa, qolgan hammasi ham ochilib qoladi.'], ['https bilan boshlangan sayt ma\'lumotni shifrlab yuboradi.', 1, 'To\'g\'ri, lekin bu sayt albatta halol degani emas.'], ['Notanish odamdan kelgan faylni ochish xavfsiz.', 0, 'Faylda virus bo\'lishi mumkin. Avval tekshiring.'], ['Ikki bosqichli tekshiruv akkauntni yaxshiroq himoya qiladi.', 1, 'Ha, parol o\'g\'irlansa ham kod kerak bo\'ladi.'], ['Internetga joylangan rasmni butunlay o\'chirish oson.', 0, 'Rasm nusxalanib ketgan bo\'lishi mumkin. Internet «unutmaydi».'], ['Bank SMS kodni hech qachon telefonda so\'ramaydi.', 1, 'To\'g\'ri. Kodni so\'ragan odam firibgar.'], ['Antivirus bo\'lsa, hech qanday ehtiyot kerak emas.', 0, 'Antivirus hamma narsani ushlamaydi. Ehtiyotkorlik baribir kerak.'], ['Ochiq Wi-Fi da bank ilovasiga kirmaslik yaxshi.', 1, 'Ochiq tarmoqda ma\'lumotni boshqalar ko\'rishi mumkin.']],
    [['IP manzil tarmoqdagi qurilmaning manzili.', 1, 'Ha, xuddi uy manzili kabi.'], ['Router turli tarmoqlarni bir-biriga ulaydi.', 1, 'To\'g\'ri, masalan uy tarmog\'ini internetga.'], ['Brauzer va qidiruv tizimi bir xil narsa.', 0, 'Brauzer (Chrome) saytlarni ochadi, qidiruv tizimi (Google) saytlarni topadi.'], ['JPG rasm formati, MP3 audio formati.', 1, 'To\'g\'ri.'], ['Sun\'iy intellekt hech qachon xato qilmaydi.', 0, 'AI ham xato qiladi va ba\'zan yo\'q narsani to\'qib chiqaradi. Tekshirib ko\'ring.'], ['Zaxira nusxa (backup) fayllar yo\'qolganda yordam beradi.', 1, 'Ha, muhim fayllarni boshqa joyda ham saqlang.'], ['Bulutli xotira fayllarni internetdagi serverlarda saqlaydi.', 1, 'To\'g\'ri, masalan Google Drive.'], ['Kompyuter 10 lik sanoq tizimida ishlaydi.', 0, 'Kompyuter ichida hammasi 0 va 1, ya\'ni ikkilik tizimda.']]
  ];
  add({ id: 'togri', mod: 'xavfsizlik', t: 'To\'g\'ri yoki noto\'g\'ri?', d: 'Kompyuter, internet va xavfsizlik haqidagi gaplarni tekshirish', band: 'o', skill: 'Raqamli savodxonlik', ic: '✅', c1: '#d9f99d', c2: '#65a30d', levels: 3,
    how: lv => ['Kompyuter qismlari haqida. Gap to\'g\'rimi?', 'Internet xavfsizligi haqida.', 'Tarmoq, fayllar va AI haqida.'][lv - 1],
    play(host, lv, api) {
      const qs = U.shuffle(TF[lv - 1]); let i = 0, busy = false;
      const show = () => { api.step(i, qs.length); host.innerHTML = '<div class="tf"><div class="tf-card">' + e(qs[i][0]) + '</div><div class="tf-btns"><button class="t" data-v="1">✓ To\'g\'ri</button><button class="f" data-v="0">✗ Noto\'g\'ri</button></div><p class="tf-why" id="tfw" aria-live="polite"></p></div>'; };
      host.onclick = ev => {
        const b = ev.target.closest('[data-v]'); if (!b || busy) return; const q = qs[i], w = $('#tfw', host);
        if (+b.dataset.v === q[1]) { api.ok(b); w.innerHTML = '✓ ' + e(q[2]); } else { api.miss(b); w.innerHTML = '✗ ' + e(q[2]); }
        busy = true; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 1900);
      };
      show();
    } });

  /* ======================= 7. Tarmoq xonasi ======================= */
  const NETS = [
    { d: [['net', '🌍', 'Internet', 50, 10], ['rt', '📡', 'Router', 50, 36], ['sw', '🔀', 'Switch', 50, 62], ['p1', '🖥️', 'Kompyuter 1', 18, 88], ['p2', '🖥️', 'Kompyuter 2', 50, 88], ['p3', '🖥️', 'Kompyuter 3', 82, 88]],
      l: [['net', 'rt'], ['rt', 'sw'], ['sw', 'p1'], ['sw', 'p2'], ['sw', 'p3']], hint: 'Kompyuterlar switch\'ga, switch routerga, router internetga ulanadi.' },
    { d: [['net', '🌍', 'Internet', 50, 9], ['rt', '📡', 'Wi-Fi router', 50, 34], ['sw', '🔀', 'Switch', 25, 60], ['p1', '🖥️', 'Kompyuter', 10, 88], ['pr', '🖨️', 'Printer', 38, 88], ['lp', '💻', 'Noutbuk', 70, 62], ['ph', '📱', 'Telefon', 88, 86]],
      l: [['net', 'rt'], ['rt', 'sw'], ['sw', 'p1'], ['sw', 'pr'], ['rt', 'lp'], ['rt', 'ph']], hint: 'Printer ham tarmoq qurilmasi: u switch\'ga ulanadi. Noutbuk va telefon Wi-Fi orqali routerga ulanadi.' },
    { d: [['net', '🌍', 'Internet', 50, 8], ['fw', '🧱', 'Firewall', 50, 28], ['rt', '📡', 'Router', 50, 48], ['s1', '🔀', '1-xona switch', 22, 68], ['s2', '🔀', '2-xona switch', 78, 68], ['a1', '🖥️', 'Kompyuter A', 8, 90], ['a2', '🖥️', 'Kompyuter B', 34, 90], ['sv', '🗄️', 'Server', 66, 90], ['b1', '🖥️', 'Kompyuter C', 92, 90]],
      l: [['net', 'fw'], ['fw', 'rt'], ['rt', 's1'], ['rt', 's2'], ['s1', 'a1'], ['s1', 'a2'], ['s2', 'sv'], ['s2', 'b1']], hint: 'Firewall internet va maktab tarmog\'i orasida turib, xavfli trafikni to\'xtatadi.' }
  ];
  add({ id: 'tarmoq', mod: 'tarmoq', t: 'Tarmoq xonasi', d: 'Kompyuterlar, switch, router va internetni kabel bilan to\'g\'ri ulash', band: 'o', skill: 'Kompyuter tarmoqlari', ic: '🕸️', c1: '#a5f3fc', c2: '#0891b2', levels: 3,
    how: lv => ['Ikki qurilmani ketma-ket bosib, ularni kabel bilan ulang. Sinf tarmog\'ini quring.', 'Uy tarmog\'i: simli va simsiz qurilmalar.', 'Maktab tarmog\'i: ikki xona, server va firewall.'][lv - 1],
    play(host, lv, api) {
      const N = NETS[lv - 1], need = N.l.map(x => x.slice().sort().join('|')), made = new Set(); let sel = null;
      const pos = Object.fromEntries(N.d.map(d => [d[0], d]));
      host.innerHTML = '<div class="net"><div class="net-map" id="nwm"><svg class="net-l" id="nwl" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>' + N.d.map(d => '<button class="net-d" data-k="' + d[0] + '" style="left:' + d[3] + '%;top:' + d[4] + '%"><span>' + d[1] + '</span>' + e(d[2]) + '</button>').join('') + '</div><div class="net-ctl"><button class="btn sm" id="nwh">💡 Yordam</button><span class="muted" id="nwi" aria-live="polite"></span></div></div>';
      const draw = (bad) => { $('#nwl', host).innerHTML = [...made].map(k => { const [a, b] = k.split('|'); return '<line x1="' + pos[a][3] + '" y1="' + pos[a][4] + '" x2="' + pos[b][3] + '" y2="' + pos[b][4] + '" vector-effect="non-scaling-stroke"/>'; }).join('') + (bad ? '<line class="bad" x1="' + pos[bad[0]][3] + '" y1="' + pos[bad[0]][4] + '" x2="' + pos[bad[1]][3] + '" y2="' + pos[bad[1]][4] + '" vector-effect="non-scaling-stroke"/>' : ''); };
      api.step(0, need.length);
      $('#nwh', host).onclick = () => { $('#nwi', host).textContent = N.hint; };
      $('#nwm', host).onclick = ev => {
        const b = ev.target.closest('.net-d'); if (!b) return;
        if (!sel) { sel = b; b.classList.add('on'); api.tap(); return; }
        if (sel === b) { b.classList.remove('on'); sel = null; return; }
        const k = [sel.dataset.k, b.dataset.k].sort().join('|'), pair = [sel.dataset.k, b.dataset.k]; sel.classList.remove('on'); sel = null;
        if (made.has(k)) return;
        if (need.includes(k)) { made.add(k); draw(); api.ok(b); api.step(made.size, need.length); $('#nwi', host).textContent = '✓ ' + pos[pair[0]][2] + ' — ' + pos[pair[1]][2] + ' ulandi.'; if (made.size === need.length) { $$('.net-d', host).forEach(x => x.classList.add('ok')); setTimeout(() => { $('#nwi', host).textContent = '🎉 Tarmoq ishlayapti: hamma qurilma internetga chiqa oladi!'; api.done(); }, 600); } }
        else { api.miss(b); draw(pair); setTimeout(() => draw(), 800); $('#nwi', host).textContent = '✗ ' + pos[pair[0]][2] + ' va ' + pos[pair[1]][2] + ' to\'g\'ridan-to\'g\'ri ulanmaydi.'; }
      };
    } });

  /* ======================= 8. Morze alifbosi ======================= */
  const MORSE = { A: '·−', B: '−···', C: '−·−·', D: '−··', E: '·', F: '··−·', G: '−−·', H: '····', I: '··', J: '·−−−', K: '−·−', L: '·−··', M: '−−', N: '−·', O: '−−−', P: '·−−·', Q: '−−·−', R: '·−·', S: '···', T: '−', U: '··−', V: '···−', W: '·−−', X: '−··−', Y: '−·−−', Z: '−−··' };
  add({ id: 'morze', mod: 'tarmoq', t: 'Morze alifbosi', d: 'Nuqta va chiziqlar bilan xabar yuborish va o\'qish: ma\'lumotni kodlash', band: 'o', skill: 'Axborotni kodlash', ic: '📻', c1: '#e9d5ff', c2: '#9333ea', levels: 3,
    how: lv => ['Kodni o\'qing va jadvaldan mos harfni bosing.', 'Endi o\'zingiz kodlang: harf uchun nuqta (·) va chiziqlarni (−) tering.', 'Butun so\'zni o\'qing: SOS, KOD, WEB…'][lv - 1],
    play(host, lv, api) {
      const table = '<div class="mz-tab">' + Object.entries(MORSE).map(([k, v]) => '<button data-l="' + k + '"><b>' + k + '</b><small>' + v + '</small></button>').join('') + '</div>';
      let i = 0, busy = false, alive = true;
      if (lv === 2) {
        const qs = U.pick('ETAINOSHRDMUKGW'.split(''), 6); let cur = '';
        const show = () => { cur = ''; api.step(i, qs.length); host.innerHTML = '<div class="mz"><p class="hk-q">«' + qs[i] + '» harfini Morze kodida yozing</p><div class="mz-code" id="mzc">&nbsp;</div><div class="mz-in"><button class="btn big" data-m="·">· nuqta</button><button class="btn big" data-m="−">− chiziq</button><button class="btn" data-m="x">⌫</button><button class="btn pri" data-m="ok">Tekshirish</button></div><p class="tf-why" id="mzw" aria-live="polite"></p><details><summary class="muted">Jadvalni ko\'rish</summary>' + table + '</details></div>'; };
        host.onclick = ev => {
          const b = ev.target.closest('[data-m]'); if (!b || busy) return; const m = b.dataset.m;
          if (m === 'x') cur = cur.slice(0, -1); else if (m !== 'ok') { if (cur.length < 5) cur += m; api.tap(); }
          $('#mzc', host).innerHTML = cur || '&nbsp;';
          if (m === 'ok') { const want = MORSE[qs[i]]; if (cur === want) { api.ok($('#mzc', host)); busy = true; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 600); } else { api.miss($('#mzc', host)); $('#mzw', host).textContent = 'To\'g\'ri kod: ' + qs[i] + ' = ' + want; cur = ''; } }
        };
        show(); return () => { alive = false; };
      }
      const qs = lv === 1 ? U.pick(Object.keys(MORSE), 8) : U.pick(['SOS', 'KOD', 'WEB', 'BIT', 'ROBOT', 'FAYL', 'SAYT', 'DISK', 'CHAT', 'PIXEL', 'DATA'], 4);
      let typed = '';
      const show = () => { typed = ''; api.step(i, qs.length); host.innerHTML = '<div class="mz"><div class="mz-code">' + qs[i].split('').map(c => MORSE[c]).join('  ') + '</div><div class="mz-ans" id="mza">' + (lv === 3 ? qs[i].split('').map(() => '_').join('') : '?') + '</div>' + table + '</div>'; };
      host.onclick = ev => {
        const b = ev.target.closest('[data-l]'); if (!b || busy) return; const w = qs[i], want = w[typed.length];
        if (b.dataset.l === want) { typed += want; api.tap(); $('#mza', host).textContent = lv === 3 ? typed + w.slice(typed.length).replace(/./g, '_') : typed;
          if (typed === w) { api.ok($('#mza', host)); busy = true; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 650); } }
        else api.miss(b);
      };
      show(); return () => { alive = false; };
    } });

  /* ======================= 9. Ranglar laboratoriyasi ======================= */
  const hex = (r, g, b) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  add({ id: 'ranglar', mod: 'media', t: 'Ranglar laboratoriyasi', d: 'Qizil, yashil va ko\'k nurlarni aralashtirib, ekrandagi rangni hosil qilish (RGB)', band: 'o', skill: 'Raqamli tasvir', ic: '🌈', c1: '#fbcfe8', c2: '#db2777', levels: 3,
    how: lv => ['Ekran faqat uch rang nurdan rang yasaydi: R (qizil), G (yashil), B (ko\'k). Namunadagi rangni hosil qiling.', 'Endi oraliq ranglar: to\'q sariq, binafsha, kulrang…', 'Faqat HEX kod berilgan. #FF8800 qanday rang bo\'ladi?'][lv - 1],
    play(host, lv, api) {
      const T1 = [[255, 0, 0, 'Qizil'], [0, 255, 0, 'Yashil'], [0, 0, 255, 'Ko\'k'], [255, 255, 0, 'Sariq'], [0, 255, 255, 'Moviy'], [255, 0, 255, 'Pushti (magenta)'], [255, 255, 255, 'Oq'], [0, 0, 0, 'Qora']];
      const T2 = [[255, 136, 0, 'To\'q sariq'], [128, 0, 255, 'Binafsha'], [128, 128, 128, 'Kulrang'], [0, 128, 0, 'To\'q yashil'], [255, 192, 203, 'Och pushti'], [128, 64, 0, 'Jigarrang'], [0, 128, 255, 'Osmon ko\'k']];
      const T3 = [[255, 136, 0], [0, 170, 85], [51, 51, 204], [255, 221, 0], [170, 0, 85], [0, 204, 204], [102, 102, 102]];
      const qs = U.pick(lv === 1 ? T1 : lv === 2 ? T2 : T3, 4), step = lv === 1 ? 255 : 17, tol = lv === 1 ? 0 : 40;
      let i = 0, busy = false;
      const show = () => {
        api.step(i, qs.length); const q = qs[i];
        host.innerHTML = '<div class="rgb"><div><div class="rgb-sw"><div style="background:' + (lv === 3 ? 'repeating-linear-gradient(45deg,var(--zone),var(--zone) 10px,var(--card) 10px,var(--card) 20px)' : hex(q[0], q[1], q[2])) + ';' + (lv === 3 ? 'color:var(--ink);text-shadow:none;align-items:center;justify-content:center;font:800 22px var(--mono)' : '') + '">' + (lv === 3 ? hex(q[0], q[1], q[2]) : 'Namuna: ' + e(q[3])) + '</div><div id="rgo">Sizning rangingiz</div></div><p class="rgb-hex" id="rgh"></p></div>' +
          '<div class="rgb-sl">' + [['R', '#e5484d'], ['G', '#16a34a'], ['B', '#2f6bff']].map((c, k) => '<label style="--c:' + c[1] + '"><span style="color:' + c[1] + '">' + c[0] + '</span><input type="range" min="0" max="255" step="' + step + '" value="0" data-c="' + k + '" aria-label="' + c[0] + ' qiymati"><output>0</output></label>').join('') +
          '<div class="rgb-res"><button class="btn pri" id="rgk">Tekshirish</button><span class="muted" id="rgw" aria-live="polite"></span></div></div></div>';
        const upd = () => { const v = $$('input', host).map(x => +x.value); $$('output', host).forEach((o, k) => { o.textContent = v[k]; }); $('#rgo', host).style.background = hex(v[0], v[1], v[2]); $('#rgh', host).textContent = 'rgb(' + v.join(', ') + ') = ' + hex(v[0], v[1], v[2]); return v; };
        $$('input', host).forEach(x => x.oninput = upd); upd();
        $('#rgk', host).onclick = () => {
          if (busy) return; const v = upd(), d = Math.max(...v.map((x, k) => Math.abs(x - q[k])));
          if (d <= tol) { api.ok($('#rgo', host)); $('#rgw', host).textContent = '✓ Aynan shu rang!'; busy = true; setTimeout(() => { busy = false; i++; if (i >= qs.length) { api.step(1, 1); api.done(); } else show(); }, 900); }
          else { api.miss($('#rgo', host)); const far = ['R', 'G', 'B'][v.map((x, k) => Math.abs(x - q[k])).indexOf(d)], more = v[['R', 'G', 'B'].indexOf(far)] < q[['R', 'G', 'B'].indexOf(far)]; $('#rgw', host).textContent = 'Yaqin! ' + far + ' ni ' + (more ? 'ko\'paytiring' : 'kamaytiring') + '.'; }
        };
      };
      show();
    } });

  /* ======================= 10. Shakllarni joylashtirish (kichiklar) ======================= */
  const SHP = {
    doira: ['Doira', '<circle cx="50" cy="50" r="40"/>'],
    kvadrat: ['Kvadrat', '<rect x="12" y="12" width="76" height="76" rx="4"/>'],
    uchburchak: ['Uchburchak', '<path d="M50 10 92 88H8Z"/>'],
    yulduz: ['Yulduz', '<path d="M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z"/>'],
    yurak: ['Yurak', '<path d="M50 88S10 62 10 36a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 26-40 52-40 52z"/>'],
    olti: ['Oltiburchak', '<path d="M28 12h44l22 38-22 38H28L6 50z"/>'],
    romb: ['Romb', '<path d="M50 6 90 50 50 94 10 50z"/>'],
    oy: ['Oy', '<path d="M62 10a40 40 0 1 0 0 80 32 32 0 0 1 0-80z"/>'],
    tortburchak: ['To\'rtburchak', '<rect x="6" y="28" width="88" height="44" rx="4"/>'],
    oval: ['Oval', '<ellipse cx="50" cy="50" rx="44" ry="28"/>']
  };
  const SCOL = ['#e5484d', '#2f6bff', '#16a34a', '#f2a600', '#db2777', '#6a4ce2', '#0891b2', '#e8590c'];
  const svg = k => '<svg viewBox="0 0 100 100" aria-hidden="true">' + SHP[k][1] + '</svg>';
  add({ id: 'shakllar', mod: 'kichik', t: 'Shakllarni joylashtir', d: 'Rangli shaklni o\'zining soyasiga qo\'yish: sichqoncha va diqqatni mashq qilish', band: 'b', skill: 'Sichqoncha va shakllar', ic: '🔷', c1: '#fef08a', c2: '#ca8a04', levels: 3,
    how: lv => ['Pastdagi shaklni bosing, keyin uning soyasini bosing.', 'Ko\'proq shakl! Diqqat bilan qarang.', 'O\'xshash shakllar: doira va oval, kvadrat va to\'rtburchak.'][lv - 1],
    play(host, lv, api) {
      const keys = lv === 1 ? U.pick(['doira', 'kvadrat', 'uchburchak', 'yulduz'], 3) : lv === 2 ? U.pick(['doira', 'kvadrat', 'uchburchak', 'yulduz', 'yurak', 'olti', 'oy'], 5) : U.pick(['doira', 'oval', 'kvadrat', 'tortburchak', 'romb', 'olti', 'yulduz', 'yurak'], 6);
      const col = {}; keys.forEach((k, i) => { col[k] = SCOL[i % SCOL.length]; });
      const holes = U.shuffle(keys), tray = U.shuffle(keys); let sel = null, got = 0;
      host.innerHTML = '<div class="shp"><div class="shp-board" style="--n:' + Math.min(keys.length, 6) + '">' + holes.map(k => '<button class="shp-hole" data-k="' + k + '" aria-label="' + e(SHP[k][0]) + ' soyasi" style="--sc:' + col[k] + '">' + svg(k) + '</button>').join('') + '</div>' +
        '<div class="shp-tray" style="--n:' + Math.min(keys.length, 6) + '">' + tray.map(k => '<button class="shp-pc" data-k="' + k + '" aria-label="' + e(SHP[k][0]) + '" style="--sc:' + col[k] + '">' + svg(k) + '</button>').join('') + '</div></div>';
      api.step(0, keys.length);
      host.onclick = ev => {
        const p = ev.target.closest('.shp-pc'), h = ev.target.closest('.shp-hole');
        if (p) { $$('.shp-pc', host).forEach(x => x.classList.remove('on')); sel = p; p.classList.add('on'); api.tap(); api.say(SHP[p.dataset.k][0] + '. Endi uning soyasini bosing.', true); return; }
        if (!h || h.classList.contains('full') || !sel) return;
        if (h.dataset.k === sel.dataset.k) { h.classList.add('full'); sel.classList.add('used'); sel.classList.remove('on'); api.ok(h); got++; api.step(got, keys.length); api.say('Barakalla! Bu ' + SHP[h.dataset.k][0].toLowerCase() + '.', true); sel = null; if (got === keys.length) setTimeout(() => api.done(), 500); }
        else api.miss(h);
      };
    } });

  /* ======================= Bo'lim sahifasi ======================= */
  const mine = () => KM.games.list.filter(g => g.sec === SEC);
  const games = () => KM.games.list.filter(g => !g.sec);
  const lsg = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } };
  const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  function gamesBlock() {
    const B = KM.games.BANDS; let f = lsg('km-g-band') || ''; if (f && !B[f]) f = '';
    return '<div class="sv-sec" id="sv-oyinlar"><div class="sv-sh"><span class="sv-ic" aria-hidden="true">' + KM.ic('🎮') + '</span><div><h2>O\'yinlar</h2><p class="muted">Algoritm, ikkilik sanoq, mantiq, xavfsizlik va klaviatura: sinflar bo\'yicha ' + games().length + ' ta o\'yin</p></div></div>' +
      '<div class="gm-filter" role="tablist" aria-label="Sinflar">' + [['', 'Hammasi']].concat(Object.entries(B).map(([k, v]) => [k, v[0]])).map(([k, t]) => '<button role="tab" class="st-tab' + (f === k ? ' on' : '') + '" data-b="' + k + '" aria-selected="' + (f === k) + '">' + t + '</button>').join('') + '</div>' +
      Object.entries(B).filter(([k]) => !f || f === k).map(([k, v]) => { const gs = games().filter(g => g.band === k); return gs.length ? '<div class="gm-sec"><h3 class="sv-band">' + v[1] + ' <span>' + v[0] + '</span></h3><div class="gm-grid">' + gs.map(KM.games.card).join('') + '</div></div>' : ''; }).join('') + '</div>';
  }
  function hub(app, focus) {
    const all = KM.games.list, st = all.reduce((a, g) => a + KM.games.starsOf(g), 0), mx = all.reduce((a, g) => a + g.levels * 3, 0);
    app.innerHTML = '<section class="sv-hero"><div class="wrap sv-hero-in"><div><p class="pill-tag"><i></i>Kompyuter savodxonligi va o\'yinlar</p><h1>Savodxonlik</h1><p class="lead">Kompyuterni yig\'ish, portlar, tezkor tugmalar, kuchli parol, firibgarlarni tanish, tarmoq qurish, ranglar va informatika o\'yinlari. Hammasi brauzerda, qo\'l bilan bajariladigan amaliyot.</p>' +
      '<nav class="sv-mods" aria-label="Modullar">' + MODS.map(m => '<a href="#savodxonlik" data-m="' + m[0] + '">' + KM.ic(m[1]) + ' ' + e(m[2]) + '</a>').join('') + '<a href="#savodxonlik" data-m="oyinlar">' + KM.ic('🎮') + ' O\'yinlar</a><a href="#tezyozish">' + KM.ic('⌨️') + ' Tez yozish</a></nav></div>' +
      '<div class="ty-stats"><div><b>★ ' + st + '</b><span>' + mx + ' ta<br>yulduzdan</span></div><div><b>' + mine().length + '</b><span>interaktiv<br>amaliyot</span></div><div><b>' + games().length + '</b><span>informatika<br>o\'yini</span></div></div></div></section>' +
      '<section class="band"><div class="wrap">' + MODS.map(m => {
        const list = mine().filter(g => g.mod === m[0]);
        return list.length ? '<div class="sv-sec" id="sv-' + m[0] + '"><div class="sv-sh"><span class="sv-ic" aria-hidden="true">' + KM.ic(m[1]) + '</span><div><h2>' + e(m[2]) + '</h2><p class="muted">' + e(m[3]) + '</p></div></div><div class="gm-grid">' + list.map(KM.games.card).join('') + '</div></div>' : '';
      }).join('') + '<div id="sv-gm">' + gamesBlock() + '</div></div></section>';
    $$('.sv-mods [data-m]', app).forEach(a => a.onclick = ev => { ev.preventDefault(); const t = $('#sv-' + a.dataset.m); if (t) t.scrollIntoView({ behavior: smooth() }); });
    const wire = () => $$('#sv-gm .gm-filter [data-b]').forEach(b => b.onclick = () => { lsg('km-g-band', b.dataset.b); $('#sv-gm').innerHTML = gamesBlock(); wire(); });
    wire();
    if (focus) { const t = $('#sv-' + focus); if (t) setTimeout(() => t.scrollIntoView(), 0); }
  }
  function route(h, app) {
    if (h === 'savodxonlik-oyinlar') return hub(app, 'oyinlar');
    const m = /^savodxonlik-([a-z0-9]+)(?:-(\d+))?$/.exec(h);
    if (m && mine().some(g => g.id === m[1])) KM.games.page(app, m[1], m[2] ? +m[2] : 0); else hub(app);
  }
  KM.savod = { route };
})();
