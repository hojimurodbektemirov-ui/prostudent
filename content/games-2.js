/* O'yinlar: 5–7-sinf. Ikkilik chiroqlar, fayllar papkasi, internet xavfsizligi, piksel rasm. */
{
const { U } = KM.games, e = KM.esc;

/* 7. Ikkilik chiroqlar */
KM.games.add({ id: 'binar', t: 'Ikkilik chiroqlar', d: 'Chiroqlarni yoqib, sonni ikkilik sanoqda yasash', band: 'o', skill: 'Ikkilik sanoq', ic: '💡', c1: '#fef08a', c2: '#ca8a04', levels: 6,
  how: lv => lv < 6 ? 'Har bir chiroqning o\'z qiymati bor. Yoqilgan chiroqlar yig\'indisi berilgan son bo\'lsin, keyin <b>Tekshirish</b>.' : 'Endi aksincha: yonib turgan chiroqlar qaysi sonni bildiradi?',
  play(host, lv, api) {
    const bits = [3, 4, 5, 6, 8, 8][lv - 1], R = 5; let r = 0, on, target, busy = false;
    const vals = Array.from({ length: bits }, (_, i) => 1 << (bits - 1 - i));
    host.innerHTML = '<div class="gb"><div class="gb-q" id="gbq"></div><div class="gb-row" id="gbr"></div><div class="gb-sum" id="gbs"></div><div class="gb-opts" id="gbo"></div><div class="acts gb-acts"></div></div>';
    const Q = host.querySelector('#gbq'), Rw = host.querySelector('#gbr'), Sm = host.querySelector('#gbs'), O = host.querySelector('#gbo'), A = host.querySelector('.gb-acts');
    const sum = () => on.reduce((t, b, i) => t + (b ? vals[i] : 0), 0);
    const drawRow = interactive => { Rw.innerHTML = vals.map((v, i) => '<button class="gb-l' + (on[i] ? ' on' : '') + '" data-i="' + i + '"' + (interactive ? '' : ' disabled') + ' aria-pressed="' + !!on[i] + '" aria-label="' + v + ' qiymatli chiroq"><small>' + v + '</small><span>💡</span><b>' + (on[i] ? 1 : 0) + '</b></button>').join(''); };
    function round() {
      api.step(r, R); busy = false;
      if (lv < 6) {
        on = vals.map(() => 0); target = U.rint(1, (1 << bits) - 1);
        Q.innerHTML = 'Son: <b>' + target + '</b>'; drawRow(true); Sm.innerHTML = 'Hozir: <b>0</b> · ikkilikda: <code>' + on.join('') + '</code>'; O.innerHTML = '';
        A.innerHTML = '<button class="btn pri" id="gbc">Tekshirish</button>';
        A.querySelector('#gbc').onclick = () => { if (busy) return; if (sum() === target) { busy = true; api.ok(Rw); Sm.innerHTML = '✓ <b>' + target + '</b> = <code>' + on.join('') + '</code>₂'; setTimeout(nextR, 900); } else api.miss(Sm); };
      } else {
        target = U.rint(5, 255); on = vals.map(v => (target & v) ? 1 : 0); drawRow(false); A.innerHTML = '';
        Q.innerHTML = 'Bu qaysi son? <code>' + on.join('') + '</code>₂'; Sm.innerHTML = '';
        const opts = new Set([target]); while (opts.size < 4) { const d = U.pick([1, 2, 4, 8, 16, 32, 64, -1, -2, -4, -8, -16, -32, 10, -10], 1)[0]; const x = target + d; if (x > 0 && x < 256) opts.add(x); }
        O.innerHTML = U.shuffle([...opts]).map(x => '<button class="btn gb-o" data-v="' + x + '">' + x + '</button>').join('');
        O.onclick = ev => { const b = ev.target.closest('[data-v]'); if (!b || busy) return; if (+b.dataset.v === target) { busy = true; api.ok(b); Sm.innerHTML = vals.filter((v, i) => on[i]).join(' + ') + ' = <b>' + target + '</b>'; setTimeout(nextR, 1100); } else api.miss(b); };
      }
    }
    Rw.onclick = ev => { const b = ev.target.closest('.gb-l'); if (!b || b.disabled || busy) return; const i = +b.dataset.i; on[i] = on[i] ? 0 : 1; api.tap(); drawRow(true); Sm.innerHTML = 'Hozir: <b>' + sum() + '</b> · ikkilikda: <code>' + on.join('') + '</code>'; };
    function nextR() { r++; if (r >= R) { api.step(1, 1); api.done(); } else round(); }
    round();
  } });

/* 8. Fayllarni papkaga joyla */
const FT = {
  doc: ['📄', 'Hujjatlar', ['docx', 'pdf', 'txt'], ['insho', 'ariza', 'referat', 'konspekt', 'shartnoma']],
  img: ['🖼️', 'Rasmlar', ['png', 'jpg', 'gif'], ['oila_rasmi', 'logotip', 'manzara', 'selfi', 'chizma']],
  mus: ['🎵', 'Musiqa', ['mp3', 'wav'], ['qoshiq', 'madhiya', 'kuy', 'podkast']],
  vid: ['🎬', 'Video', ['mp4', 'avi', 'mov'], ['multfilm', 'dars_videosi', 'tadbir', 'klip']],
  xls: ['📊', 'Jadvallar', ['xlsx', 'csv'], ['baholar', 'byudjet', 'hisobot', 'royxat']],
  ppt: ['📽️', 'Taqdimotlar', ['pptx'], ['taqdimot', 'loyiha_himoyasi', 'seminar']],
  exe: ['⚙️', 'Dasturlar', ['exe', 'apk', 'msi'], ['ornatuvchi', 'oyin', 'brauzer']],
  zip: ['🗜️', 'Arxivlar', ['zip', 'rar', '7z'], ['rasmlar_toplami', 'loyiha', 'zaxira']]
};
KM.games.add({ id: 'fayl', t: 'Fayllarni papkaga joyla', d: 'Fayl kengaytmasiga qarab uni to\'g\'ri papkaga solish', band: 'o', skill: 'Fayl va papkalar', ic: '🗂️', c1: '#c7d2fe', c2: '#4f46e5', levels: 4,
  how: 'Fayl nomining oxiridagi kengaytmaga qarang (nuqtadan keyingi qism) va papkani tanlang.',
  play(host, lv, api) {
    const keys = [['doc', 'img', 'mus'], ['doc', 'img', 'mus', 'vid'], ['doc', 'img', 'xls', 'ppt', 'vid', 'mus'], ['doc', 'img', 'vid', 'exe', 'zip', 'xls']][lv - 1];
    const n = [8, 9, 10, 12][lv - 1], items = [];
    for (let i = 0; i < n; i++) { const k = keys[i % keys.length], f = FT[k], ext = U.pick(f[2], 1)[0]; items.push({ ic: '📃', t: U.pick(f[3], 1)[0] + '.' + ext, b: k, why: '.' + ext + ' — ' + f[1].toLowerCase().replace(/lar$/, '') + ' fayli, «' + f[1] + '» papkasiga' }); }
    KM.games.sorter(host, api, U.shuffle(items), keys.map(k => ({ k, ic: FT[k][0], t: FT[k][1], s: FT[k][2].map(x => '.' + x).join(' ') })));
    host.querySelector('.gs-bins').classList.add('many');
  } });

/* 9. Internetda xavfsizmi? */
const SAFE = [
  [['Parolim: 12345678', 0, 'Juda oddiy parol. Uni bir necha soniyada topishadi.'], ['Parolim: Qovun!Sabzi_27', 1, 'Uzun, harf, raqam va belgilar aralash. Yaxshi parol.'], ['Parolimni eng yaqin do\'stimga aytdim', 0, 'Parol hech kimga aytilmaydi, hatto do\'stga ham.'], ['Har bir saytda boshqa-boshqa parol ishlataman', 1, 'To\'g\'ri: bitta sayt buzilsa, boshqalari xavfsiz qoladi.'], ['Parolni stikerga yozib monitorga yopishtirdim', 0, 'Uni har kim ko\'rib oladi.'], ['Ikki bosqichli tasdiqlashni yoqdim (SMS kod)', 1, 'Parol bilinib qolsa ham, kod sizning telefoningizga keladi.'], ['Parolim: tug\'ilgan kunim 15032013', 0, 'Tug\'ilgan kunni topish oson.'], ['Maktab kompyuteridan ketishda «Chiqish» tugmasini bosdim', 1, 'Aks holda keyingi odam sizning hisobingizdan foydalanadi.']],
  [['Uy manzilimni ijtimoiy tarmoqqa yozdim', 0, 'Manzil shaxsiy ma\'lumot, uni begonalar ko\'rmasligi kerak.'], ['O\'yinda notanish odam telefon raqamimni so\'radi, berdim', 0, 'Notanish odamga raqam berilmaydi.'], ['Profilimni faqat do\'stlarim ko\'radigan qildim', 1, 'Maxfiylik sozlamasi to\'g\'ri tanlangan.'], ['Pasport rasmini guruh chatiga tashladim', 0, 'Hujjat rasmidan firibgarlar foydalanishi mumkin.'], ['Notanish odamning do\'stlik so\'rovini rad etdim', 1, 'To\'g\'ri, uni tanimaysiz.'], ['Internetdagi g\'alati xabar haqida ota-onamga aytdim', 1, 'Kattalarga aytish eng to\'g\'ri yo\'l.'], ['Har bir rasmimga joylashuvni (geolokatsiya) qo\'shaman', 0, 'Begonalar qayerda yurganingizni bilib oladi.'], ['O\'yin sovg\'asi uchun ota-onamning karta raqamini yozdim', 0, 'Karta ma\'lumoti faqat ota-ona ruxsati bilan, ishonchli joyda.']],
  [['SMS: «Siz iPhone yutdingiz! Havolani bosing»', 0, 'Bu fishing (aldov). Hech qanday sovg\'a yo\'q.'], ['«Kartangiz bloklandi, SMS dagi kodni ayting» deb qo\'ng\'iroq qilishdi', 0, 'Bank hech qachon kodni so\'ramaydi.'], ['Havola: g00gle-login.com', 0, 'Harflar raqamga almashtirilgan soxta sayt.'], ['Manzil https:// bilan, qulf belgisi bor va rasmiy sayt', 1, 'Shifrlangan va rasmiy sayt.'], ['Noma\'lum raqamdan kelgan «rasm.exe» faylini ochdim', 0, '.exe dastur, rasm emas. Ichida virus bo\'lishi mumkin.'], ['Ilovani faqat rasmiy do\'kondan (Play Market) o\'rnatdim', 1, 'Rasmiy do\'kon ilovalari tekshiriladi.'], ['Xat: «24 soatda parolni yangilamasangiz, hisob o\'chadi»', 0, 'Shoshiltirish firibgarlarning odatiy usuli.'], ['Antivirus va tizim yangilanishlarini o\'rnatdim', 1, 'Yangilanishlar xavfsizlik teshiklarini yopadi.']],
  [['Sinfdoshimning kulgili rasmini ruxsatsiz joylab, ustidan kuldim', 0, 'Bu kiberbulling. Birovni xafa qilish mumkin emas.'], ['Meni haqorat qilgan akkauntni bloklab, ustozga aytdim', 1, 'To\'g\'ri harakat.'], ['Internetdagi yangilikni ikki manbadan tekshirdim', 1, 'Soxta yangiliklardan saqlaydi.'], ['Internetda tanishgan odam bilan yolg\'iz uchrashishga rozi bo\'ldim', 0, 'Juda xavfli. Kattalarga ayting.'], ['Kafe Wi-Fi sida bank ilovasiga kirdim', 0, 'Ochiq Wi-Fi da ma\'lumotni o\'g\'irlash oson.'], ['Yangi o\'yinni o\'rnatishdan oldin ota-onamdan so\'radim', 1, 'To\'g\'ri.'], ['«10 kishiga yubormasang, baxtsizlik bo\'ladi» xatini yubordim', 0, 'Zanjirli xatlar yolg\'on, ularni tarqatmang.'], ['Birovning rasmini muallifini ko\'rsatib ishlatdim', 1, 'Mualliflik huquqiga hurmat.']]
];
KM.games.add({ id: 'xavf', t: 'Internetda xavfsizmi?', d: 'Parol, shaxsiy ma\'lumot, fishing va kiberodob bo\'yicha vaziyatlar', band: 'o', skill: 'Raqamli xavfsizlik', ic: '🛡️', c1: '#a7f3d0', c2: '#059669', levels: 4,
  how: lv => ['1. Parollar', '2. Shaxsiy ma\'lumotlar', '3. Fishing va firibgarlik', '4. Internet odobi'][lv - 1] + ': bu harakat xavfsizmi yoki xavflimi?',
  play(host, lv, api) {
    KM.games.sorter(host, api, U.shuffle(SAFE[lv - 1]).map(x => ({ ic: '💬', t: x[0], b: x[1] ? 's' : 'd', why: (x[1] ? '✓ Xavfsiz. ' : '⚠ Xavfli. ') + x[2] })), [{ k: 's', ic: '✅', t: 'Xavfsiz' }, { k: 'd', ic: '⚠️', t: 'Xavfli' }], null, { explain: true });
    host.querySelector('.gs-item').classList.add('txt');
  } });

/* 10. Piksel rasm (axborotni kodlash) */
const PIX = [
  ['Yurak', ['01010', '11111', '11111', '01110', '00100']],
  ['Uy', ['001100', '011110', '111111', '010010', '010010', '011110']],
  ['Tabassum', ['0111110', '1000001', '1010101', '1000001', '1011101', '1000001', '0111110']],
  ['Raketa', ['00011000', '00111100', '00111100', '00111100', '01111110', '11111111', '00100100', '01000010']],
  ['Robot', ['00022000', '01111110', '01211210', '01111110', '01222210', '01111110', '00100100', '01100110']]
];
KM.games.add({ id: 'piksel', t: 'Piksel rasm', d: 'Raqamli kod bo\'yicha kataklarni bo\'yab rasm hosil qilish', band: 'o', skill: 'Axborotni kodlash', ic: '👾', c1: '#fecaca', c2: '#dc2626', levels: 5,
  how: lv => lv < 5 ? 'Har satr kodi: <b>1</b> bo\'yalgan katak, <b>0</b> bo\'sh. Kataklarni bosib rasmni yasang va <b>Tekshirish</b> ni bosing.' : 'Ikki rang: <b>1</b> to\'q, <b>2</b> to\'q sariq. Katakni bosganda rang almashadi: bo\'sh → 1 → 2.',
  play(host, lv, api) {
    const [name, rows] = PIX[lv - 1], N = rows.length, W = rows[0].length, g = rows.map(r => r.split('').map(() => 0));
    host.innerHTML = '<div class="gx"><div class="gx-code" aria-label="Kod">' + rows.map((r, y) => '<div><span>' + (y + 1) + '</span><code>' + r + '</code></div>').join('') + '</div><div class="gx-side"><div class="gx-grid" id="gxg" style="--w:' + W + '"></div><div class="acts"><button class="btn" id="gxr">Tozalash</button><button class="btn pri" id="gxc">Tekshirish</button></div><p class="gx-msg" id="gxm" aria-live="polite"></p></div></div>';
    const Gd = host.querySelector('#gxg'), msg = host.querySelector('#gxm');
    const draw = bad => { Gd.innerHTML = g.map((r, y) => r.map((v, x) => '<button class="gx-c v' + v + (bad && bad.has(y + ',' + x) ? ' bad' : '') + '" data-p="' + y + ',' + x + '" aria-label="' + (y + 1) + '-satr ' + (x + 1) + '-katak"></button>').join('')).join(''); };
    let down = false, paint = null;
    const set = el => { const [y, x] = el.dataset.p.split(',').map(Number); if (paint == null) paint = lv < 5 ? (g[y][x] ? 0 : 1) : (g[y][x] + 1) % 3; if (g[y][x] !== paint) { g[y][x] = paint; el.className = 'gx-c v' + paint; } };
    Gd.onpointerdown = ev => { const c = ev.target.closest('.gx-c'); if (!c) return; ev.preventDefault(); down = true; paint = null; set(c); api.tap(); };
    Gd.onpointerover = ev => { if (!down) return; const c = ev.target.closest('.gx-c'); if (c) set(c); };
    const up = () => { down = false; paint = null; };
    document.addEventListener('pointerup', up);
    host.querySelector('#gxr').onclick = () => { g.forEach(r => r.fill(0)); draw(); msg.textContent = ''; };
    host.querySelector('#gxc').onclick = () => {
      const bad = new Set(); rows.forEach((r, y) => r.split('').forEach((v, x) => { if (+v !== g[y][x]) bad.add(y + ',' + x); }));
      if (!bad.size) { api.ok(Gd); Gd.classList.add('win'); msg.innerHTML = 'Bu <b>' + name + '</b>! Kompyuter ham rasmni shunday sonlar bilan saqlaydi. 🎉'; api.step(1, 1); setTimeout(() => api.done(), 1200); }
      else { api.miss(Gd); draw(bad); msg.textContent = bad.size + ' ta katak noto\'g\'ri: ular qizil ramkada.'; setTimeout(() => draw(), 1800); }
    };
    api.step(0, 1); draw();
    return () => document.removeEventListener('pointerup', up);
  } });
}
