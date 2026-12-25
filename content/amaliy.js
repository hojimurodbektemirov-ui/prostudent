/* Informatika → Amaliy ishlar (5–11-sinf). O'yinlar dvigatelida ishlaydi (3 bosqich, yulduzlar), sec: 'informatika-amaliy'.
   KM.lab: umumiy mashq turlari, content/boshqotirma.js ham shulardan foydalanadi:
     choice(host, api, rounds)  raund: { v: rasm html, q: savol html, o: [variantlar html], a: to'g'ri indeks, w: izoh, fix: aralashtirilmasin }
     fill(host, api, rounds)    raund: { v, q, f: [{ l: yorliq, a: javob, u: birlik }], w, hint }
     chain(host, api, rounds)   raund: { v, q, items: [to'g'ri tartib], x: [[ortiqcha, sabab]], w } */
(function () {
  if (!KM.games) return;
  const { U } = KM.games, e = KM.esc, $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const R = U.rint, one = a => a[R(0, a.length - 1)];

  /* ---------- umumiy mashq turlari ---------- */
  function rounds(host, api, list, draw) {
    let i = 0;
    const next = () => { i++; if (i >= list.length) { api.step(1, 1); api.done(); } else show(); };
    /* api.done() dan keyin natija oynasi chiqadi, shuning uchun oxirgi izohni o'qishga ham tugma bilan vaqt beriladi */
    const won = (html, el) => {
      api.ok(el); api.step(i + 1, list.length);
      const w = $('.xm-w', host); w.className = 'xm-w ok'; w.innerHTML = '✓ ' + (html || 'To\'g\'ri!') + '<div class="acts"><button class="btn pri" type="button" data-next>' + (i + 1 < list.length ? 'Davom etish →' : 'Yakunlash') + '</button></div>';
      const b = $('[data-next]', w); b.onclick = next; b.focus({ preventScroll: true });
    };
    const bad = (html, el) => { api.miss(el); const w = $('.xm-w', host); w.className = 'xm-w bad'; w.innerHTML = html || 'Noto\'g\'ri. Yana urinib ko\'ring.'; };
    function show() { api.step(i, list.length); draw(list[i], won, bad); }
    show();
  }
  const frame = (r, body) => '<div class="xm">' + (r.v ? '<div class="xm-v">' + r.v + '</div>' : '') + '<div class="xm-q">' + r.q + '</div>' + body + '<div class="xm-w" aria-live="polite"></div></div>';

  function choice(host, api, list) {
    rounds(host, api, list, (r, won, bad) => {
      const ord = r.fix ? r.o.map((_, k) => k) : U.shuffle(r.o.map((_, k) => k)); let ok = false;
      host.innerHTML = frame(r, '<div class="xm-o' + (r.o.every(x => x.replace(/<[^>]+>/g, '').length < 22) ? ' two' : '') + '">' + ord.map(k => '<button class="xm-b" type="button" data-k="' + k + '">' + r.o[k] + '</button>').join('') + '</div>');
      $('.xm-o', host).onclick = ev => {
        const b = ev.target.closest('.xm-b'); if (!b || ok || b.disabled) return;
        if (+b.dataset.k === r.a) { ok = true; b.classList.add('ok'); $$('.xm-b', host).forEach(x => x.disabled = true); won(r.w, b); }
        else { b.disabled = true; b.classList.add('no'); bad(r.h ? 'Noto\'g\'ri. ' + r.h : '', b); }
      };
    });
  }
  const norm = x => { x = String(x).trim().toUpperCase().replace(/\s+/g, ''); return /^[+-]?\d+([.,]\d+)?$/.test(x) ? String(+x.replace(',', '.')) : x; };
  function fill(host, api, list) {
    rounds(host, api, list, (r, won, bad) => {
      let tries = 0, ok = false;
      host.innerHTML = frame(r, '<form class="xm-f">' + r.f.map((f, k) => '<label>' + (f.l ? '<span>' + f.l + '</span>' : '') + '<input class="inp" data-k="' + k + '" autocomplete="off" autocapitalize="off" spellcheck="false"' + (/^-?[\d.,]+$/.test(String(f.a)) ? ' inputmode="decimal"' : '') + ' aria-label="' + e((f.l || 'Javob').replace(/<[^>]+>/g, '')) + '">' + (f.u ? '<em>' + f.u + '</em>' : '') + '</label>').join('') + '<button class="btn pri">Tekshirish</button></form>');
      const F = $('.xm-f', host), I = $$('input', F); if (matchMedia('(pointer:fine)').matches) I[0].focus({ preventScroll: true });
      const end = () => { ok = true; I.forEach((x, k) => { x.value = r.f[k].a; x.disabled = true; }); $('.btn', F).hidden = true; };
      F.onsubmit = ev => {
        ev.preventDefault(); if (ok) return;
        if (I.some(x => !x.value.trim())) { const w = $('.xm-w', host); w.className = 'xm-w'; w.textContent = 'Hamma katakni to\'ldiring.'; return; }
        const wrong = I.filter((x, k) => norm(x.value) !== norm(r.f[k].a)); I.forEach(x => x.classList.toggle('no', wrong.includes(x)));
        if (!wrong.length) { end(); return won(r.w, F); }
        tries++; bad((r.f.length > 1 ? wrong.length + ' ta katak noto\'g\'ri. ' : 'Noto\'g\'ri. ') + (r.hint || 'Yana hisoblab ko\'ring.') + (tries > 1 ? ' <button class="lnk" type="button" data-sh>Yechimni ko\'rsatish</button>' : ''), F);
        const s = $('[data-sh]', host); if (s) s.onclick = () => { end(); won((r.w || '') + ' <b>Keyingisida o\'zingiz hisoblang.</b>', null); };
      };
    });
  }
  function chain(host, api, list) {
    rounds(host, api, list, (r, won, bad) => {
      let n = 0; const all = U.shuffle(r.items.map((t, k) => ({ t, k })).concat((r.x || []).map(x => ({ t: x[0], k: -1, w: x[1] }))));
      host.innerHTML = frame(r, '<ol class="xm-ch">' + r.items.map((_, k) => '<li><i>' + (k + 1) + '</i><span></span></li>').join('') + '</ol><div class="xm-pool">' + all.map((x, k) => '<button class="xm-b" type="button" data-i="' + k + '">' + x.t + '</button>').join('') + '</div>');
      $('.xm-pool', host).onclick = ev => {
        const b = ev.target.closest('.xm-b'); if (!b || b.disabled || n === r.items.length) return; const x = all[+b.dataset.i];
        if (x.k === n) { const li = $$('.xm-ch li', host)[n]; li.classList.add('on'); $('span', li).innerHTML = x.t; b.disabled = true; b.classList.add('used'); n++; api.tap(); $('.xm-w', host).innerHTML = ''; if (n === r.items.length) won(r.w, $('.xm-ch', host)); }
        else { if (x.k < 0) { b.disabled = true; b.classList.add('no'); } bad(x.w || (r.h || 'Bu hali navbati emas. Oldin nima bo\'lishi kerak?'), b); }
      };
    });
  }
  const table = (h, rows, cls) => '<div class="scroll"><table class="xm-t ' + (cls || '') + '"><thead><tr>' + h.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const code = (t, l) => '<pre class="ex" data-l="' + (l || 'py') + '"><code>' + KM.hl(t, l === 'sql' || l === 'py' || !l ? 'js' : l) + '</code></pre>';
  /* Formulani nusxalash: $ bo'lmagan qismlar siljiydi */
  const shift = (f, dc, dr) => f.replace(/(\$?)([A-Z])(\$?)(\d+)/g, (_, a, c, b, r) => a + (a ? c : String.fromCharCode(c.charCodeAt(0) + dc)) + b + (b ? r : +r + dr));

  const SEC = 'informatika-amaliy';
  KM.games.secName[SEC] = 'Amaliy ishlar';
  const add = (gr, g) => KM.games.add(Object.assign({ sec: SEC, gr, band: gr < 8 ? 'o' : 'y', levels: 3 }, g));
  const lab = KM.lab = { choice, fill, chain, table, code, shift, one };

  /* ======================= 5-sinf ======================= */
  add(5, { id: 'signal', t: 'Signal yo\'li', d: 'Signal qurilmalardan qaysi tartibda o\'tishini tuzing', skill: 'Qurilmalarni ulash', ic: '🔌', c1: '#bfdbfe', c2: '#2563eb',
    how: 'Signal yo\'lini boshidan oxirigacha <b>tartib bilan</b> bosing. Ortiqcha qurilmalar ham bor.',
    play(host, lv, api) {
      const K = '⌨️ Klaviatura', P = '🧠 Protsessor', G = '🎮 Videokarta', M = '🖥️ Monitor';
      chain(host, api, [[
        { q: 'Klaviaturada <b>A</b> harfini bosdingiz va u ekranda chiqdi.', items: [K, P, G, M], x: [['🖨️ Printer', 'Printer faqat qog\'ozga chiqarishda kerak.']], w: 'Kiritish → qayta ishlash → chiqarish.' },
        { q: 'Mikrofonga gapirdingiz va ovozingiz kolonkadan eshitildi.', items: ['🎤 Mikrofon', '🎚️ Ovoz kartasi (kirish)', P, '🎚️ Ovoz kartasi (chiqish)', '🔊 Kolonka'], x: [['🖱️ Sichqoncha', 'Sichqoncha ovoz bilan ishlamaydi.']], w: 'Ovoz kartasi ovozni raqamga va raqamni yana ovozga aylantiradi.' },
        { q: 'Hujjatni chop etdingiz.', items: ['🖱️ «Chop etish» tugmasi bosildi', P, '🔗 USB kabel', '🖨️ Printer', '📄 Qog\'oz'], x: [['📷 Kamera', 'Kamera kiritish qurilmasi, chop etishda qatnashmaydi.']], w: 'Printer chiqarish qurilmasi, unga ma\'lumot kabel yoki Wi-Fi orqali boradi.' }
      ], [
        { q: 'Fleshkadagi rasmni ekranda ochdingiz.', items: ['💾 Fleshka', '🔗 USB port', '📏 Operativ xotira', P, G, M], x: [['🎤 Mikrofon', 'Rasmda ovoz yo\'q.']], w: 'Fayl avval operativ xotiraga yuklanadi, keyin protsessor uni qayta ishlaydi.' },
        { q: 'Skaner bilan qog\'ozdagi rasmni kompyuterga saqladingiz.', items: ['📄 Qog\'oz', '📠 Skaner', '🔗 USB kabel', P, '🗄️ Disk'], x: [['🖨️ Printer', 'Printer teskari ish qiladi: raqamdan qog\'ozga.'], ['🔊 Kolonka', 'Skanerlashda ovoz yo\'q.']], w: 'Skaner kiritish qurilmasi: qog\'ozdagi tasvirni raqamga aylantiradi.' },
        { q: 'Proyektorda taqdimot ko\'rsatyapsiz.', items: ['🗄️ Disk', '📏 Operativ xotira', P, G, '🔗 HDMI kabel', '📽️ Proyektor'], x: [['🔗 Audio kabel', 'Audio kabel tasvir uzatmaydi.']], w: 'HDMI ham tasvir, ham ovoz uzatadi.' }
      ], [
        { q: 'Uydagi kompyuterda sayt manzilini yozdingiz va sayt ochildi.', items: ['💻 Kompyuter', '📶 Wi-Fi router', '🏢 Provayder', '🌐 DNS server: manzilni topadi', '🗄️ Sayt serveri', '🖥️ Sahifa ekranda'], x: [['🖨️ Printer', 'Sayt ochishda printer qatnashmaydi.']], w: 'DNS sayt nomini IP manzilga aylantiradi, keyin so\'rov serverga boradi.' },
        { q: 'Telefondan do\'stingizga rasm yubordingiz.', items: ['📷 Kamera', '📱 Telefon xotirasi', '📡 Mobil tarmoq', '🗄️ Messenjer serveri', '📡 Do\'stning tarmog\'i', '📱 Do\'stning telefoni'], x: [['💾 Fleshka', 'Rasm internet orqali ketdi, fleshka kerak emas.'], ['🔗 HDMI kabel', 'HDMI ekranga ulash uchun.']], w: 'Rasm to\'g\'ridan-to\'g\'ri emas, server orqali boradi.' }
      ]][lv - 1]);
    } });

  /* Yo'qolgan papka */
  const D = (n, c) => ({ n, c }), F = (n, s, d) => ({ n, s, d });
  const DISK = D('Bu kompyuter', [
    D('Ish stoli', [D('Maktab', [F('jadval.xlsx', '18 KB', '02.09.2026'), F('sinf_rasmi.jpg', '3,2 MB', '25.05.2026')]), F('eslatma.txt', '1 KB', '10.12.2026'), F('brauzer.lnk', '2 KB', '01.09.2026')]),
    D('Hujjatlar', [
      D('5-sinf', [D('Informatika', [F('insho.docx', '24 KB', '14.11.2026'), F('taqdimot.pptx', '4,1 MB', '03.12.2026'), F('robot.sb3', '640 KB', '09.12.2026')]), D('Ona tili', [F('insho.docx', '31 KB', '20.10.2026'), F('diktant.docx', '19 KB', '05.12.2026')]), D('Matematika', [F('formulalar.pdf', '820 KB', '11.09.2026')])]),
      D('4-sinf', [F('insho.docx', '15 KB', '12.03.2026'), F('sheʼrlar.txt', '3 KB', '19.02.2026')]), F('ariza.docx', '22 KB', '01.12.2026')]),
    D('Rasmlar', [D('Yozgi taʼtil', [F('togʼ.jpg', '4,8 MB', '15.07.2026'), F('daryo.jpg', '5,1 MB', '16.07.2026'), F('daryo_video.mp4', '86 MB', '16.07.2026')]), F('logotip.png', '96 KB', '18.11.2026')]),
    D('Yuklamalar', [F('insho.docx', '24 KB', '15.11.2026'), F('oʼyin_ornatuvchi.exe', '140 MB', '08.12.2026'), F('madhiya.mp3', '3,9 MB', '01.09.2026'), F('arxiv.zip', '12 MB', '30.11.2026')])
  ]);
  add(5, { id: 'papka', t: 'Yo\'qolgan papka', d: 'Belgilariga qarab faylni papkalar orasidan toping', skill: 'Papka va fayl', ic: '🗂️', c1: '#fde68a', c2: '#d97706',
    how: lv => ['Faylning to\'liq yo\'li berilgan. Papkalarni ochib, o\'sha faylni bosing.', 'Endi yo\'l yo\'q, faqat belgilar bor. Bir xil nomli fayllarga ehtiyot bo\'ling!', 'Fayl nomi aytilmaydi: hajmi, sanasi va turiga qarab toping.'][lv - 1],
    play(host, lv, api) {
      const T = [[
        ['Yo\'l: <code>Hujjatlar \\ 5-sinf \\ Informatika \\ robot.sb3</code>', 'Hujjatlar/5-sinf/Informatika/robot.sb3'],
        ['Yo\'l: <code>Rasmlar \\ Yozgi taʼtil \\ daryo.jpg</code>', 'Rasmlar/Yozgi taʼtil/daryo.jpg'],
        ['Yo\'l: <code>Hujjatlar \\ 5-sinf \\ Ona tili \\ insho.docx</code>', 'Hujjatlar/5-sinf/Ona tili/insho.docx']
      ], [
        ['<b>insho.docx</b>, 4-sinfda yozilgan.', 'Hujjatlar/4-sinf/insho.docx'],
        ['<b>insho.docx</b>, 20-oktabrda o\'zgartirilgan.', 'Hujjatlar/5-sinf/Ona tili/insho.docx'],
        ['Internetdan yuklangan <b>insho.docx</b> nusxasi.', 'Yuklamalar/insho.docx'],
        ['Informatika darsi uchun tayyorlangan <b>taqdimot</b>.', 'Hujjatlar/5-sinf/Informatika/taqdimot.pptx']
      ], [
        ['16-iyulda olingan <b>eng katta</b> fayl.', 'Rasmlar/Yozgi taʼtil/daryo_video.mp4'],
        ['Siqilgan fayllar to\'plami (<b>arxiv</b>), 12 MB.', 'Yuklamalar/arxiv.zip'],
        ['Ish stolidagi papkada turgan <b>elektron jadval</b>.', 'Ish stoli/Maktab/jadval.xlsx'],
        ['Kompyuterga dastur <b>o\'rnatadigan</b> fayl.', 'Yuklamalar/oʼyin_ornatuvchi.exe']
      ]][lv - 1];
      const ico = n => ({ docx: '📄', txt: '📝', pdf: '📕', xlsx: '📊', pptx: '📽️', jpg: '🖼️', png: '🖼️', mp4: '🎬', mp3: '🎵', zip: '🗜️', exe: '⚙️', sb3: '🤖', lnk: '🔗' })[n.split('.').pop()] || '📄';
      rounds(host, api, T.map(x => ({ q: x[0], p: x[1] })), (r, won, bad) => {
        let path = [], ok = false;
        host.innerHTML = frame(r, '<div class="fx"><div class="fx-bar"><button type="button" class="fx-up" aria-label="Yuqori papkaga">↑</button><span class="fx-p"></span></div><div class="xm-fl"></div></div>');
        const dir = () => path.reduce((d, n) => d.c.find(x => x.n === n), DISK);
        const draw = () => {
          $('.fx-p', host).innerHTML = ['Bu kompyuter', ...path].map(e).join(' <i>›</i> '); $('.fx-up', host).disabled = !path.length;
          $('.xm-fl', host).innerHTML = '<div class="fx-r fx-h"><span>Nomi</span><span>O\'zgartirilgan</span><span>Hajmi</span></div>' + dir().c.map(x => '<button type="button" class="fx-r" data-n="' + e(x.n) + '"><span>' + (x.c ? '📁' : ico(x.n)) + ' ' + e(x.n) + '</span><span>' + (x.d || '') + '</span><span>' + (x.s || '') + '</span></button>').join('');
        };
        $('.fx-up', host).onclick = () => { if (!ok) { path.pop(); draw(); } };
        $('.xm-fl', host).onclick = ev => {
          const b = ev.target.closest('[data-n]'); if (!b || ok) return; const x = dir().c.find(y => y.n === b.dataset.n);
          if (x.c) { path.push(x.n); api.tap(); return draw(); }
          if ([...path, x.n].join('/') === r.p) { ok = true; b.classList.add('ok'); won('Topildi: <code>' + e([...path, x.n].join(' \\ ')) + '</code>', b); }
          else bad('Bu boshqa fayl. Papkasi, sanasi va hajmiga qarang.', b);
        };
        draw();
      });
    } });

  add(5, { id: 'nusxa', t: 'Ikki nusxa', d: 'Bir faylning nusxalaridan qaysi biri kerakligini aniqlang', skill: 'Fayl nusxalari', ic: '📑', c1: '#ddd6fe', c2: '#7c3aed',
    how: 'Nusxalarning <b>nomi, sanasi va hajmini</b> solishtiring, keyin to\'g\'ri qarorni tanlang.',
    play(host, lv, api) {
      const f = (n, d, s) => '<b>' + n + '</b><small>' + d + ' · ' + s + '</small>';
      choice(host, api, [[
        { q: 'Referatning <b>eng yangi</b> nusxasi qaysi?', o: [f('referat.docx', '12.12.2026, 18:40', '48 KB'), f('referat (1).docx', '10.12.2026, 09:15', '41 KB'), f('referat (2).docx', '11.12.2026, 20:05', '45 KB')], a: 0, w: 'Yangilikni nom emas, <b>o\'zgartirilgan sana</b> bildiradi. (2) raqami yangi degani emas.' },
        { q: 'Fayl ikki marta yuklab olingan. Qaysi birini o\'chirsa bo\'ladi?', v: table(['Fayl', 'Hajmi', 'Sana'], [['dars.pdf', '2,4 MB', '05.12.2026'], ['dars (1).pdf', '2,4 MB', '05.12.2026']]), o: ['Ichini ochib solishtirib, bir xil bo\'lsa bittasini', 'Ikkalasini ham', 'Hech qaysisini, ular turli fayl', 'Darhol birinchisini'], a: 0, w: 'Hajmi bir xil bo\'lsa ham, avval ochib tekshirish xavfsizroq.' },
        { q: 'Do\'stingiz faylga tuzatish kiritdi. Eskisi ham kerak. Qanday saqlaysiz?', o: ['Yangi nom bilan: insho_v2.docx', 'Eskisining ustiga yozaman', 'Eskisini o\'chiraman', 'Ikkalasini bir xil nomda bitta papkaga'], a: 0, w: 'Bitta papkada bir xil nomli ikki fayl tura olmaydi, versiya raqami tartib beradi.' }
      ], [
        { q: 'O\'qituvchiga <b>tayyor</b> ishni yuborish kerak. Qaysi biri?', o: [f('loyiha_yakuniy.pptx', '14.12.2026, 21:10', '6,2 MB'), f('loyiha_yakuniy_eski.pptx', '13.12.2026, 17:00', '5,8 MB'), f('~$loyiha_yakuniy.pptx', '14.12.2026, 21:10', '1 KB'), f('loyiha.tmp', '14.12.2026, 21:08', '6,2 MB')], a: 0, w: '<code>~$</code> va <code>.tmp</code> vaqtinchalik fayllar, ularni yuborib bo\'lmaydi.' },
        { q: 'Faylning o\'zini va yorliqni ajrating. Fleshkaga <b>qaysi birini</b> ko\'chirasiz?', o: [f('taqdimot.pptx', 'Taqdimot', '8,4 MB'), f('taqdimot — yorliq', 'Yorliq (.lnk)', '2 KB')], a: 0, w: 'Yorliq faqat manzilni saqlaydi. Boshqa kompyuterda u ochilmaydi.' },
        { q: '«Kesish» va «Nusxalash» farqi nimada?', o: ['Kesilgan fayl eski joyida qolmaydi', 'Kesilgan fayl hajmi kichrayadi', 'Nusxalangan fayl ochilmaydi', 'Farqi yo\'q'], a: 0, w: 'Nusxalashda ikkita fayl bo\'ladi, kesishda fayl ko\'chadi.' }
      ], [
        { q: 'Uyda va maktabda bitta faylni alohida tahrirladingiz. Eng to\'g\'ri yo\'l?', v: table(['Joy', 'Oxirgi o\'zgarish', 'Nima qilingan'], [['Uy', '15.12, 20:00', '1–3-slaydlar tuzatilgan'], ['Maktab', '16.12, 10:00', '4–6-slaydlar qo\'shilgan']]), o: ['Ikkalasidagi o\'zgarishlarni bitta faylga birlashtirish', 'Faqat yangisini qoldirish', 'Faqat uydagisini qoldirish', 'Ikkalasini o\'chirib qaytadan boshlash'], a: 0, w: 'Yangisini qoldirsangiz, uyda qilingan ish yo\'qoladi. Bu <b>versiyalar to\'qnashuvi</b> deyiladi.' },
        { q: 'Zaxira nusxani qayerda saqlash ishonchliroq?', o: ['Boshqa diskda yoki bulutda', 'O\'sha papkaning ichida', 'Ish stolida', 'Savatda'], a: 0, w: 'Disk buzilsa, undagi hamma nusxa birga yo\'qoladi.' },
        { q: 'Bulutdagi hujjatni besh kishi birga tahrirlayapti. Xato matn kiritildi. Nima yordam beradi?', o: ['Versiyalar tarixi', 'Yangi yorliq yaratish', 'Fayl nomini o\'zgartirish', 'Kompyuterni o\'chirib yoqish'], a: 0, w: 'Versiyalar tarixidan oldingi holatga qaytish mumkin.' }
      ]][lv - 1]);
    } });

  /* Dalil bormi? — diagramma va fikr */
  const bars = (names, v, unit) => { const m = Math.max(...v); return '<div class="xm-bars" role="img" aria-label="' + e(names.map((n, i) => n + ': ' + v[i]).join(', ')) + '">' + v.map((x, i) => '<div><b>' + x + '</b><i style="height:' + Math.round(x / m * 120) + 'px"></i><span>' + e(names[i]) + '</span></div>').join('') + '</div>' + (unit ? '<p class="xm-u">' + unit + '</p>' : ''); };
  add(5, { id: 'dalil', t: 'Dalil bormi?', d: 'Fikrni diagramma bilan tekshiring: rostmi, yolg\'onmi yoki dalil yetarli emasmi', skill: 'Jadvaldan grafikka', ic: '📊', c1: '#a7f3d0', c2: '#059669',
    how: 'Fikrni faqat <b>diagrammadagi ma\'lumotga</b> qarab baholang. O\'zingiz bilganingiz emas, ko\'rsatilgani muhim!',
    play(host, lv, api) {
      const SETS = [[['Dush', 'Sesh', 'Chor', 'Pay', 'Jum'], 'Kutubxonadan olingan kitoblar soni', 'kitob', 'olingan'], [['5-A', '5-B', '6-A', '6-B'], 'Yig\'ilgan makulatura (kg)', 'kg makulatura', 'yig\'ilgan'], [['Futbol', 'Shaxmat', 'Robot', 'Rasm'], 'To\'garakdagi o\'quvchilar soni', 'o\'quvchi', 'qatnashgan']];
      const WHY = ['Sababi ob-havo bo\'lgan.', 'Keyingi hafta natija bundan yuqori bo\'ladi.', 'Bu natijadan hamma xursand bo\'lgan.', 'O\'g\'il bolalar qizlardan ko\'proq qatnashgan.'];
      let last = -1;
      choice(host, api, Array.from({ length: 5 }, (_, k) => {
        let s; do { s = R(0, SETS.length - 1); } while (s === last); last = s;
        const [n, u, what, did] = SETS[s]; let v; do { v = n.map(() => R(2, 12) * (lv === 3 ? 5 : 1)); } while (new Set(v).size < v.length);
        const mx = v.indexOf(Math.max(...v)), mn = v.indexOf(Math.min(...v)), sum = v.reduce((a, b) => a + b, 0), a = R(0, n.length - 2), b = a + 1, kind = k === 1 || k === 4 ? 2 : R(0, 1), t = kind === 0;
        const st = kind === 2 ? '«' + n[mx] + '»: eng ko\'p. ' + one(WHY) : one(lv === 1 ? [
          'Eng ko\'p ko\'rsatkich «' + n[t ? mx : mn] + '»da.', 'Eng kam ko\'rsatkich «' + n[t ? mn : mx] + '»da.',
          '«' + n[a] + '» «' + n[b] + '»dan ' + ((v[a] > v[b]) === t ? 'ko\'p' : 'kam') + '.'] : lv === 2 ? [
          'Jami ' + (t ? sum : sum + R(1, 4)) + ' ' + what + ' ' + did + '.', '«' + n[mx] + '» va «' + n[mn] + '» farqi ' + (v[mx] - v[mn] + (t ? 0 : R(1, 3))) + '.'] : [
          'O\'rtacha ko\'rsatkich ' + (t ? (sum / n.length > 20 ? '20 dan katta' : '20 dan katta emas') : (sum / n.length > 20 ? '20 dan katta emas' : '20 dan katta')) + '.',
          '«' + n[mx] + '» ulushi jami miqdorning yarmidan ' + ((v[mx] > sum / 2) === t ? 'ko\'p' : 'ko\'p emas') + '.']);
        return { v: bars(n, v, u), q: '«' + st + '»', o: ['✅ Rost', '❌ Yolg\'on', '🤷 Dalil yetarli emas'], a: kind, fix: true,
          w: kind === 2 ? 'Diagramma faqat miqdorni ko\'rsatadi: sababni, kelajakni yoki kim ekanini aytmaydi.' : 'Jami: ' + sum + ', o\'rtacha: ' + String(Math.round(sum / n.length * 10) / 10).replace('.', ',') + ', eng ko\'p: ' + n[mx] + ', eng kam: ' + n[mn] + '.' };
      }));
    } });

  /* ======================= 6–7-sinf ======================= */
  add(6, { id: 'pochta', t: 'Yuborishdan oldin', d: 'Elektron xatdagi kamchiliklarni jo\'natishdan oldin toping', skill: 'Elektron pochta', ic: '✉️', c1: '#fecaca', c2: '#dc2626',
    how: 'Xatning <b>noto\'g\'ri</b> qismlarini bosing. Hammasini topsangiz, xat jo\'natiladi.',
    play(host, lv, api) {
      const M = [[
        [['Kimga', 'ustoz.maktab.uz', 'Manzilda @ belgisi yo\'q.'], ['Mavzu', '(bo\'sh)', 'Mavzusiz xat ko\'pincha o\'qilmay qoladi.'], ['Matn', 'Assalomu alaykum! 6-sinf o\'quvchisi Ali Karimovman. Uyga vazifamni yuboryapman.'], ['Ilova', '📎 vazifa.docx']],
        [['Kimga', 'dilnoza@example.uz'], ['Mavzu', 'Uyga vazifa: 12-dars'], ['Matn', 'Assalomu alaykum! Faylni ilova qildim. Hurmat bilan, Sardor.'], ['Ilova', '(ilova yo\'q)', 'Matnda «ilova qildim» deyilgan, lekin fayl biriktirilmagan.']]
      ], [
        [['Kimga', 'direktor@example.uz'], ['Mavzu', 'SROCHNO!!!!! OCHING!!!', 'Bosh harflar va undovlar baqirish kabi qabul qilinadi.'], ['Matn', 'qale, spravka kere tez', 'Rasmiy xatda salomlashish, to\'liq gap va imzo kerak.'], ['Imzo', 'Madina Aliyeva, 7-A']],
        [['Kimga', 'hamma@sinf.example.uz', 'Shaxsiy savol butun sinfga ketyapti.'], ['Mavzu', 'Bahom haqida savol'], ['Matn', 'Assalomu alaykum, ustoz! Chorak bahom bo\'yicha savolim bor edi.'], ['Ilova', '📎 kundalik_parolim.txt', 'Parolni hech kimga, hatto o\'qituvchiga ham yubormang.']]
      ], [
        [['Kimga', 'tanlov@example.uz'], ['Nusxa (CC)', '120 ta ota-ona manzili', 'Hamma bir-birining manzilini ko\'radi. Bunday holda yashirin nusxa (BCC) ishlatiladi.'], ['Mavzu', 'Tanlovga ariza: Robototexnika'], ['Ilova', '📎 ariza.pdf (2 MB)'], ['Ilova', '📎 video.mov (1,8 GB)', 'Pochta bunday katta faylni qabul qilmaydi. Bulutga yuklab, havolasini yuboring.']],
        [['Kimdan', 'support@bank-uz-bonus.example', 'Notanish manzil: bankning rasmiy manzili emas.'], ['Mavzu', 'Yutuq xabari'], ['Matn', 'Siz 5 000 000 so\'m yutdingiz! Karta raqamingizni yuboring.', 'Karta ma\'lumotini so\'ragan xat firibgarlik belgisi.'], ['Ilova', '📎 yutuq.pdf.exe', 'Qo\'sh kengaytma: bu hujjat emas, dastur.']]
      ]][lv - 1];
      rounds(host, api, M.map(m => ({ q: 'Nechta kamchilik bor: <b>' + m.filter(x => x[2]).length + '</b>', m })), (r, won, bad) => {
        let left = r.m.filter(x => x[2]).length;
        host.innerHTML = frame(r, '<div class="ml">' + r.m.map((x, k) => '<button type="button" class="ml-r" data-k="' + k + '"><small>' + x[0] + '</small><span>' + e(x[1]) + '</span><em></em></button>').join('') + '</div>');
        $('.ml', host).onclick = ev => {
          const b = ev.target.closest('.ml-r'); if (!b || b.disabled || !left) return; const x = r.m[+b.dataset.k];
          if (!x[2]) return bad('Bu qism joyida.', b);
          b.disabled = true; b.classList.add('ok'); $('em', b).textContent = x[2]; left--;
          if (left) { api.ok(b); $('.xm-w', host).className = 'xm-w'; $('.xm-w', host).textContent = 'Yana ' + left + ' ta qoldi.'; } else won('Hammasi topildi. Endi xatni tuzatib yuborsa bo\'ladi.', b);
        };
      });
    } });

  add(6, { id: 'slayd', t: 'Uch slayd', d: 'Oltita slayddan uchtasini tanlab, taqdimot rejasini tuzing', skill: 'Slayd rejasi', ic: '📽️', c1: '#fed7aa', c2: '#ea580c',
    how: 'Mavzuga mos <b>uchta</b> slaydni tartib bilan tanlang: kirish, asosiy qism, xulosa.',
    play(host, lv, api) {
      const s = (t, d) => '<b>' + t + '</b><small>' + d + '</small>';
      const no = 'Bu slayd mavzuga xizmat qilmaydi.';
      chain(host, api, [[
        { q: 'Mavzu: <b>Suvni tejash</b>', items: [s('Nega suvni tejash kerak?', 'Bitta savol va rasm'), s('Uyda tejashning 3 usuli', 'Uchta qisqa band'), s('Bugundan boshlang', 'Bitta chaqiriq')], x: [[s('Mening mushugim', 'Rasmlar'), no], [s('Shriftlar ro\'yxati', '40 ta shrift'), no]], w: 'Kirish savol beradi, asosiy qism javob beradi, xulosa harakatga undaydi.' },
        { q: 'Mavzu: <b>Kompyuter tarixi</b>', items: [s('Birinchi kompyuterlar', '1940-yillar, xona kattaligida'), s('Shaxsiy kompyuterlar', '1980-yillar, har bir uyda'), s('Bugungi qurilmalar', 'Telefon va noutbuk')], x: [[s('Eng zo\'r o\'yinlar', 'Reyting'), no], [s('Rahmat rahmat rahmat', 'Animatsiya'), 'Bezak emas, mazmun kerak.']], w: 'Tarixiy mavzuda slaydlar vaqt tartibida keladi.' }
      ], [
        { q: 'Mavzu: <b>Kuchli parol</b>. Tomoshabin: 3-sinf', items: [s('Parol — uyingiz kaliti', 'Kalit rasmi'), s('Kuchli parol qanday bo\'ladi?', 'Uzun, harf va raqamli'), s('O\'zingiz sinab ko\'ring', 'Bitta topshiriq')], x: [[s('SHA-256 algoritmi', 'Matematik isbot'), 'Bu 3-sinf uchun juda murakkab.'], [s('Parollar haqida', '1 sahifa mayda matn'), 'Matnga to\'la slaydni hech kim o\'qimaydi.'], [s('Mening parolim', 'Haqiqiy parol yozilgan'), 'Haqiqiy parolni ko\'rsatib bo\'lmaydi!']], w: 'Tomoshabin yoshiga mos so\'z va misol tanlandi.' },
        { q: 'Mavzu: <b>So\'rovnoma natijalari</b>', items: [s('Nimani so\'radik?', 'Savol va qatnashchilar soni'), s('Natija', 'Bitta aniq diagramma'), s('Xulosa va taklif', 'Diagrammadan chiqqan fikr')], x: [[s('Hamma javoblar', '120 qatorli jadval'), 'Xom jadvalni slaydda o\'qib bo\'lmaydi.'], [s('3D aylanuvchi diagramma', '12 xil rang'), 'Bezak diagrammani o\'qishni qiyinlashtiradi.'], [s('Bizning jamoa', '10 ta selfi'), no]], w: 'Savol → dalil → xulosa.' }
      ], [
        { q: 'Loyiha himoyasi, <b>1 daqiqa</b> vaqt bor. Mavzu: maktab bog\'i uchun avtomatik sug\'orish', items: [s('Muammo', 'O\'simliklar ta\'tilda qurib qoladi'), s('Yechim', 'Namlik sensori va nasos sxemasi'), s('Natija', '2 haftalik sinov raqamlari')], x: [[s('Mundarija', '9 ta band'), 'Bir daqiqalik chiqishda mundarijaga vaqt yo\'q.'], [s('Butun kod', '200 qator'), 'Kodni so\'rashsa ko\'rsatasiz.'], [s('Jamoa tarixi', 'Qanday tanishdik'), no]], w: 'Muammo → yechim → natija: eng qisqa himoya sxemasi.' },
        { q: 'Mavzu: <b>Sun\'iy intellektdan to\'g\'ri foydalanish</b>', items: [s('AI nimada yordam beradi?', 'Ikki misol'), s('Qayerda adashadi?', 'Xato javob misoli'), s('Uch qoida', 'Tekshir, manba ko\'rsat, shaxsiy ma\'lumot berma')], x: [[s('AI hamma narsani biladi', 'Shior'), 'Bu noto\'g\'ri fikr, dalili yo\'q.'], [s('Internetdan ko\'chirilgan matn', 'Manbasiz'), 'Manbasiz ko\'chirish mumkin emas.']], w: 'Foyda, xavf va amaliy qoida muvozanatda.' }
      ]][lv - 1]);
    } });

  add(8, { id: 'sahifa', t: 'Sahifani tuzat', d: 'HTML va CSS xatosini toping, tuzating va natijani ko\'ring', skill: 'HTML teglari', ic: '🛠️', c1: '#fdba74', c2: '#c2410c',
    how: 'Avval xato <b>qatorni</b> bosing, keyin to\'g\'ri variantni tanlang. O\'ngda sahifa ko\'rinib turadi.',
    play(host, lv, api) {
      const T = [[
        { c: ['<h1>Maktabim</h1>', '<p>Bizning maktab <b>eng zo\'r!</p>', '<p>Xush kelibsiz!</p>'], k: 1, o: ['<p>Bizning maktab <b>eng zo\'r!</b></p>', '<p>Bizning maktab </b>eng zo\'r!<b></p>', '<b>Bizning maktab <p>eng zo\'r!</b></p>'], w: '<code>&lt;b&gt;</code> yopilmagan, shuning uchun keyingi matn ham qalin bo\'lib qolgan.' },
        { c: ['<h2>Fanlar</h2>', '<ul>', '  <li>Informatika</li>', '  <il>Matematika</il>', '</ul>'], k: 3, o: ['  <li>Matematika</li>', '  <ol>Matematika</ol>', '  <li>Matematika<li>'], w: 'Ro\'yxat bandi <code>&lt;li&gt;</code> (list item).' },
        { c: ['<h1>Salom!</h2>', '<p>Bu mening sahifam.</p>'], k: 0, o: ['<h1>Salom!</h1>', '<h2>Salom!</h1>', '<h1>Salom!<h1>'], w: 'Ochuvchi va yopuvchi teg bir xil bo\'lishi kerak.' }
      ], [
        { c: ['<p>Batafsil:</p>', '<a src="https://example.com">Saytga o\'tish</a>'], k: 1, o: ['<a href="https://example.com">Saytga o\'tish</a>', '<a link="https://example.com">Saytga o\'tish</a>', '<href="https://example.com">Saytga o\'tish</href>'], w: 'Havola manzili <code>href</code> atributida, <code>src</code> esa rasm uchun.' },
        { c: ['<style>', '  h1 { color = green; }', '</style>', '<h1>Bahor</h1>'], k: 1, o: ['  h1 { color: green; }', '  h1 { colour: green; }', '  h1 ( color: green; )'], w: 'CSS da xususiyat va qiymat orasida ikki nuqta turadi.' },
        { c: ['<table border="1">', '  <tr><td>Ali</td><td>5</td></tr>', '  <td>Vali</td><td>4</td>', '</table>'], k: 2, o: ['  <tr><td>Vali</td><td>4</td></tr>', '  <th>Vali</th><th>4</th>', '  <td><tr>Vali 4</tr></td>'], w: 'Kataklar har doim <code>&lt;tr&gt;</code> qatori ichida.' }
      ], [
        { c: ['<style>', '  #karta { background: gold; padding: 12px; }', '</style>', '<div class="karta">Aksiya!</div>'], k: 1, o: ['  .karta { background: gold; padding: 12px; }', '  karta { background: gold; padding: 12px; }', '  *karta { background: gold; padding: 12px; }'], w: '<code>class</code> uchun nuqta, <code>id</code> uchun panjara ishlatiladi.' },
        { c: ['<form>', '  <label for="ism">Ism:</label>', '  <input type="text" name="ism">', '</form>'], k: 2, o: ['  <input type="text" id="ism" name="ism">', '  <input type="ism" name="text">', '  <input for="ism">'], w: '<code>label for</code> maydonning <code>id</code> siga bog\'lanadi. Endi yozuv bosilsa ham maydon tanlanadi.' },
        { c: ['<style>', '  .q { display: flex; gap: 8px }', '  .q b { background: teal; color: white padding: 8px; }', '</style>', '<div class="q"><b>1</b><b>2</b><b>3</b></div>'], k: 2, o: ['  .q b { background: teal; color: white; padding: 8px; }', '  .q b { background: teal, color: white, padding: 8px }', '  .q b [ background: teal; color: white; padding: 8px; ]'], w: 'Nuqtali vergul tushib qolsa, ikkala xususiyat ham ishlamaydi.' }
      ]][lv - 1];
      rounds(host, api, T.map(t => Object.assign({ q: 'Xato qaysi qatorda?' }, t)), (r, won, bad) => {
        let st = 0; const src = L => '<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;color:#111;background:#fff">' + L.join('\n');
        const ln = (t, k) => '<button type="button" class="gd-l" data-k="' + k + '"><span>' + (k + 1) + '</span><code>' + KM.hl(t, /[{=].*;/.test(t) && !/</.test(t) ? 'css' : 'html') + '</code></button>';
        host.innerHTML = frame(r, '<div class="pgx"><div class="gd-code">' + r.c.map(ln).join('') + '</div><iframe title="Sahifa ko\'rinishi" sandbox="" class="pgx-f"></iframe></div><div class="xm-o" hidden></div>');
        const fr = $('iframe', host), O = $('.xm-o', host); fr.srcdoc = src(r.c);
        $('.gd-code', host).onclick = ev => {
          const b = ev.target.closest('.gd-l'); if (!b || st) return;
          if (+b.dataset.k !== r.k) return bad('Bu qatorda xato yo\'q.', b);
          st = 1; b.classList.add('ok'); api.ok(b); $('.xm-w', host).innerHTML = ''; $('.xm-q', host).innerHTML = 'Topdingiz! Qaysi variant to\'g\'ri?'; O.hidden = false;
          O.innerHTML = U.shuffle(r.o.map((t, k) => k)).map(k => '<button type="button" class="xm-b code" data-o="' + k + '">' + e(r.o[k].trim()) + '</button>').join('');
        };
        O.onclick = ev => {
          const b = ev.target.closest('[data-o]'); if (!b || st > 1 || b.disabled) return;
          if (+b.dataset.o) { b.disabled = true; b.classList.add('no'); return bad('Bu variant ham ishlamaydi.', b); }
          st = 2; b.classList.add('ok'); const L = r.c.slice(); L[r.k] = r.o[0]; $$('.gd-l', host)[r.k].outerHTML = ln(r.o[0], r.k).replace('gd-l"', 'gd-l ok"'); fr.srcdoc = src(L); won(r.w, b);
        };
      });
    } });

  /* ======================= 8-sinf: kadrlar ======================= */
  const ball = (k, n) => { const t = k / Math.max(1, n - 1), x = 24 + t * 212, y = 96 - Math.abs(Math.sin(t * Math.PI * 2)) * 66; return '<svg viewBox="0 0 260 130" class="xm-fr" aria-hidden="true"><rect width="260" height="130" rx="12" fill="#e0f2fe"/><rect y="112" width="260" height="18" fill="#86efac"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15" fill="#f97316"/><path d="M' + (x - 15).toFixed(1) + ' ' + y.toFixed(1) + 'h30" stroke="#7c2d12" stroke-width="2"/><ellipse cx="' + x.toFixed(1) + '" cy="116" rx="' + (7 + y / 14).toFixed(1) + '" ry="3" fill="#166534" opacity=".45"/></svg>'; };
  lab.ball = ball;
  add(8, { id: 'kadr', t: 'Kadrni tut', d: 'Animatsiyani kerakli kadrda to\'xtating', skill: 'Kadrli animatsiya', ic: '🎞️', c1: '#fbcfe8', c2: '#be185d',
    how: lv => ['Animatsiya sekin aylanadi. So\'ralgan <b>kadrda</b> «To\'xtat» ni bosing.', 'Endi vaqt berilgan: kerakli kadrni hisoblang (<b>kadr = tezlik × vaqt</b>), slayderni surib tanlang.', 'Hodisa qaysi soniyada bo\'lganini kadr raqamidan toping.'][lv - 1],
    play(host, lv, api) {
      let tm = null; const N = 16;
      if (lv === 3) { fill(host, api, Array.from({ length: 4 }, () => { const fps = one([10, 12, 20, 24, 25]), s = one([1.5, 2, 2.5, 3, 4, 0.5]), k = fps * s; return { v: ball(R(3, 12), N), q: 'Tezlik <b>' + fps + ' kadr/soniya</b>. To\'p <b>' + (k % 1 ? k * 2 : k) + '-kadrda</b> yerga tegdi. Bu nechanchi soniya?', f: [{ a: (k % 1 ? k * 2 : k) / fps, u: 'soniya' }], w: 'vaqt = kadr ÷ tezlik = ' + (k % 1 ? k * 2 : k) + ' ÷ ' + fps + '.', hint: 'Kadr raqamini tezlikka bo\'ling.' }; })); return; }
      const L = Array.from({ length: 4 }, (_, i) => { if (lv === 1) return { q: '<b>' + R(4, N - 1) + '-kadrda</b> to\'xtating.', fps: 2 + i * .7 }; const f = one([4, 5, 6]), t = one([1, 1.5, 2, 2.5].filter(x => x * f % 1 === 0 && x * f <= N)); return { q: 'Tezlik <b>' + f + ' kadr/soniya</b>. <b>' + String(t).replace('.', ',') + '-soniyadagi</b> kadrni tanlang.', a: f * t, w: f + ' × ' + String(t).replace('.', ',') + ' = ' + f * t + '-kadr.' }; });
      L.forEach(r => { if (r.a == null) r.a = +/\d+/.exec(r.q)[0]; });
      rounds(host, api, L, (r, won, bad) => {
        let k = 1, ok = false; clearInterval(tm);
        host.innerHTML = frame(r, '<div class="xm-kd"><div class="kd-f"></div><div class="kd-s">' + Array.from({ length: N }, (_, i) => '<i>' + (i + 1) + '</i>').join('') + '</div>' + (lv === 1 ? '' : '<input type="range" min="1" max="' + N + '" value="1" aria-label="Kadr">') + '<button type="button" class="btn pri big">' + (lv === 1 ? '⏸ To\'xtat' : 'Shu kadr') + '</button></div>');
        const draw = () => { $('.kd-f', host).innerHTML = ball(k - 1, N); $$('.kd-s i', host).forEach((x, i) => x.classList.toggle('on', i === k - 1)); };
        const go = () => { clearInterval(tm); tm = setInterval(() => { k = k % N + 1; draw(); }, 1000 / r.fps); };
        draw(); if (lv === 1) go(); else $('input', host).oninput = ev => { k = +ev.target.value; draw(); };
        $('.btn', host).onclick = ev => { if (ok) return; clearInterval(tm); if (k === r.a) { ok = true; ev.target.disabled = true; won(r.w || 'Aynan ' + k + '-kadr!', $('.kd-f', host)); } else { bad('Bu ' + k + '-kadr edi, kerak: ' + (lv === 1 ? r.a + '-kadr.' : 'tezlik × vaqt.'), $('.kd-f', host)); if (lv === 1) setTimeout(() => { if (!ok && host.isConnected) go(); }, 900); } };
      });
      return () => clearInterval(tm);
    } });

  /* ======================= 9-sinf ======================= */
  const TT = [
    [['A ∧ B', 2, (a, b) => a & b], ['A ∨ B', 2, (a, b) => a | b], ['¬A', 1, a => 1 - a], ['A ⊕ B', 2, (a, b) => a ^ b]],
    [['¬(A ∧ B)', 2, (a, b) => 1 - (a & b)], ['¬A ∨ B', 2, (a, b) => (1 - a) | b], ['A ∧ ¬B', 2, (a, b) => a & (1 - b)]],
    [['(A ∨ B) ∧ C', 3, (a, b, c) => (a | b) & c], ['A ∧ B ∨ C', 3, (a, b, c) => (a & b) | c], ['¬A ∧ (B ∨ C)', 3, (a, b, c) => (1 - a) & (b | c)]]
  ];
  add(9, { id: 'eshik', t: 'Mantiq eshigi', d: 'Ifodaning rostlik jadvalini to\'ldirib, eshikni oching', skill: 'Rostlik jadvali', ic: '🚪', c1: '#a5f3fc', c2: '#0e7490',
    how: 'Natija ustunidagi kataklarni bosib <b>0 yoki 1</b> qo\'ying, keyin tekshiring. ∧ — VA, ∨ — YOKI, ¬ — EMAS, ⊕ — istisnoli YOKI.',
    play(host, lv, api) {
      rounds(host, api, TT[lv - 1].map(x => ({ q: 'F = <b>' + x[0] + '</b>', x })), (r, won, bad) => {
        const [t, n, f] = r.x, m = 1 << n, out = Array(m).fill(null), inp = i => Array.from({ length: n }, (_, k) => i >> (n - 1 - k) & 1); let ok = false;
        host.innerHTML = frame(r, '<div class="xm-tt"><table class="xm-t"><thead><tr>' + 'ABC'.slice(0, n).split('').map(x => '<th>' + x + '</th>').join('') + '<th>F</th></tr></thead><tbody>' + out.map((_, i) => '<tr>' + inp(i).map(x => '<td>' + x + '</td>').join('') + '<td><button type="button" data-i="' + i + '" aria-label="' + (i + 1) + '-qator natijasi">?</button></td></tr>').join('') + '</tbody></table><div class="tt-d" aria-hidden="true"><i></i></div></div><div class="acts"><button type="button" class="btn pri" data-c>Tekshirish</button></div>');
        $('.xm-tt', host).onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b || ok) return; const i = +b.dataset.i; out[i] = out[i] ? 0 : out[i] === null ? 1 : 1; b.textContent = out[i]; b.className = 'v' + out[i]; api.tap(); };
        $('[data-c]', host).onclick = ev => {
          if (ok) return; if (out.includes(null)) { $('.xm-w', host).className = 'xm-w'; $('.xm-w', host).textContent = 'Hamma qatorni to\'ldiring.'; return; }
          const w = out.map((v, i) => v !== f(...inp(i))); $$('[data-i]', host).forEach((b, i) => b.classList.toggle('no', w[i]));
          if (w.some(Boolean)) return bad(w.filter(Boolean).length + ' ta qator noto\'g\'ri. Amallar tartibi: avval ¬, keyin ∧, oxirida ∨.', $('table', host));
          ok = true; ev.target.hidden = true; $('.tt-d', host).classList.add('open'); won('Eshik ochildi! ' + out.filter(Boolean).length + ' ta holatda ifoda rost.', $('.tt-d', host));
        };
      });
    } });

  add(9, { id: 'chegara', t: 'Chegarada', d: 'Tarmoq qoidalariga qarab paketni o\'tkazing yoki to\'xtating', skill: 'Tarmoq himoyasi', ic: '🚧', c1: '#fecdd3', c2: '#be123c',
    how: 'Siz tarmoqlararo ekransiz (<b>firewall</b>). Qoidalar <b>yuqoridan pastga</b> o\'qiladi: birinchi mos kelgani ishlaydi.',
    play(host, lv, api) {
      const X = '*', SV = { 80: 'HTTP', 443: 'HTTPS', 22: 'SSH', 25: 'SMTP', 53: 'DNS', 3389: 'RDP' };
      const RL = [[['Ruxsat', X, 443], ['Ruxsat', X, 53], ['Taqiq', X, X]], [['Taqiq', '10.0.0.66', X], ['Ruxsat', X, 443], ['Ruxsat', X, 80], ['Taqiq', X, X]], [['Ruxsat', '10.0.0.5', 22], ['Taqiq', X, 22], ['Taqiq', '10.0.0.66', X], ['Ruxsat', '10.0.0.*', X], ['Taqiq', X, X]]][lv - 1];
      const ips = ['10.0.0.5', '10.0.0.66', '10.0.0.12', '203.0.113.9'];
      const hit = (p, r) => (r[1] === X || r[1] === p.ip || r[1].endsWith('*') && p.ip.startsWith(r[1].slice(0, -1))) && (r[2] === X || r[2] === p.port);
      let prev = '';
      choice(host, api, Array.from({ length: 6 }, (_, i) => {
        let p, k, g = 0; do { p = { ip: one(ips), port: +one(Object.keys(SV)) }; k = RL.findIndex(r => hit(p, r)); } while (g++ < 60 && (p.ip + p.port === prev || (i % 2 === 0) !== (RL[k][0] === 'Ruxsat'))); prev = p.ip + p.port;
        return { v: table(['№', 'Qaror', 'Manba IP', 'Port'], RL.map((r, j) => [j + 1, r[0] === 'Ruxsat' ? '✅ Ruxsat' : '⛔ Taqiq', r[1] === X ? 'hammasi' : r[1], r[2] === X ? 'hammasi' : r[2] + ' (' + SV[r[2]] + ')'])), q: '📦 Paket: <b>' + p.ip + '</b> → port <b>' + p.port + '</b> (' + SV[p.port] + ')', o: ['✅ O\'tkazish', '⛔ To\'xtatish'], a: RL[k][0] === 'Ruxsat' ? 0 : 1, fix: true, w: (k + 1) + '-qoida mos keldi: ' + RL[k][0].toLowerCase() + '.', h: 'Birinchi mos qoidani qidiring.' };
      }));
    } });

  add(9, { id: 'tekshiruv', t: 'To\'g\'ri ko\'rinsa ham', d: 'Ma\'lumotdagi xatoni qaysi tekshiruv ushlaydi: validatsiya yoki verifikatsiya?', skill: 'Validatsiya va verifikatsiya', ic: '🔍', c1: '#d9f99d', c2: '#4d7c0f',
    how: '<b>Validatsiya</b>: ma\'lumot qoidaga mosmi (tur, oraliq, uzunlik)? <b>Verifikatsiya</b>: ma\'lumot asliga mosmi (qayta kiritish, solishtirish)?',
    play(host, lv, api) {
      const O = ['Validatsiya ushlaydi', 'Verifikatsiya ushlaydi', 'Xato yo\'q'], r = (rows, a, w) => ({ v: table(['Maydon', 'Kiritildi', 'Aslida', 'Qoida'], [rows]), q: 'Bu holatda nima bo\'ladi?', o: O, a, w, fix: true });
      if (lv === 3) return choice(host, api, [
        { q: 'Parolni ikki marta kiritish so\'raladi. Bu nima?', o: ['Verifikatsiya', 'Validatsiya', 'Shifrlash', 'Zaxira nusxa'], a: 0, w: 'Ikki kiritish solishtiriladi: qoida emas, moslik tekshiriladi.' },
        { q: 'Baho maydoni faqat 1 dan 5 gacha son qabul qiladi. Bu qaysi tekshiruv?', o: ['Oraliq tekshiruvi (range check)', 'Uzunlik tekshiruvi', 'Mavjudlik tekshiruvi', 'Ikki marta kiritish'], a: 0, w: 'Oraliq tekshiruvi validatsiyaning bir turi.' },
        { q: 'Bo\'sh qoldirilgan majburiy maydonni qaysi tekshiruv topadi?', o: ['Mavjudlik tekshiruvi (presence check)', 'Oraliq tekshiruvi', 'Vizual solishtirish', 'Format tekshiruvi'], a: 0, w: 'Maydon to\'ldirilganmi, shuni tekshiradi.' },
        { q: 'Shtrix-kodning oxirgi raqami qolganlaridan hisoblanadi. Nima uchun?', o: ['Skanerlash xatosini topish uchun', 'Narxni yashirish uchun', 'Kodni qisqartirish uchun', 'Rangini belgilash uchun'], a: 0, w: 'Bu <b>nazorat raqami</b> (check digit).' },
        { q: 'Validatsiyadan o\'tgan ma\'lumot albatta to\'g\'rimi?', o: ['Yo\'q, u faqat qoidaga mos', 'Ha, har doim', 'Faqat sonlarda', 'Faqat matnda'], a: 0, w: 'Tug\'ilgan yil 2012 o\'rniga 2013 yozilsa, qoida buzilmaydi, lekin ma\'lumot noto\'g\'ri.' }]);
      choice(host, api, lv === 1 ? [
        r(['Baho', '7', '5', '1–5'], 0, '7 soni 1–5 oralig\'idan tashqarida.'), r(['Yosh', '13', '31', '6–100'], 1, 'Ikkala son ham qoidaga mos. Raqamlar almashganini faqat aslini solishtirib bilish mumkin.'),
        r(['Ism', 'Aziza', 'Aziza', 'Bo\'sh emas'], 2, 'Qoidaga ham, asliga ham mos.'), r(['Telefon', '90 12A 45 67', '90 123 45 67', 'Faqat raqam'], 0, 'Telefonda harf bo\'lishi mumkin emas.')
      ] : [
        r(['Familiya', 'Karimof', 'Karimov', 'Faqat harf'], 1, 'Hammasi harf, qoida buzilmagan. Hujjat bilan solishtirish kerak.'), r(['Sana', '31.02.2026', '28.02.2026', 'Mavjud sana'], 0, 'Fevralda 31-kun yo\'q.'),
        r(['Email', 'ali@example', 'ali@example.uz', '…@….…'], 0, 'Domenning ikkinchi qismi yo\'q, format buzilgan.'), r(['Bo\'y (sm)', '158', '185', '50–230'], 1, '158 ham mumkin bo\'lgan son. Xatoni faqat qayta o\'lchab yoki solishtirib topasiz.'),
        r(['Sinf', '9-B', '9-B', '1–11 va harf'], 2, 'Hammasi joyida.')
      ]);
    } });

  /* ======================= 10-sinf ======================= */
  /* Xona modeli: har daqiqada tashqariga issiqlik chiqadi, isitgich va ventilyator ta'sir qiladi */
  function room(lv, a, b) {
    const T = [], H = [], C = []; let t = lv === 2 ? 23 : 19, h = 0, c = 0, sw = 0, good = 0;
    for (let m = 0; m < 1440; m += 5) {
      const out = lv === 2 ? 22 + 13 * Math.sin((m / 1440 - .35) * 2 * Math.PI) : 6 + 5 * Math.sin((m / 1440 - .35) * 2 * Math.PI);
      let nh = h, nc = c;
      if (lv === 1) nh = t < a ? 1 : t > a + 2 ? 0 : h; else if (lv === 2) { nh = t < a ? 1 : 0; nc = t > b ? 1 : 0; } else nh = t < a ? 1 : t > b ? 0 : h;
      if (nh !== h || nc !== c) sw++; h = nh; c = nc;
      t += (out - t) * .012 + h * .42 - c * .36; T.push(t); H.push(h); C.push(c); if (t >= 20 && t <= 24) good++;
    }
    return { T, H, C, sw, good: Math.round(good / T.length * 100) };
  }
  lab.room = room;
  add(10, { id: 'harorat', t: 'Haroratni boshqar', d: 'Sensor va isitgich uchun chegaralarni sozlab, xonani 20–24 °C da ushlang', skill: 'Sensor va aktuator', ic: '🌡️', c1: '#fca5a5', c2: '#b91c1c',
    how: lv => ['Harorat sensori isitgichni boshqaradi. Isitgich <b>qaysi haroratdan pastda</b> yoqilsin? Maqsad: vaqtning kamida 95% ida 20–24 °C.', 'Yozgi kun: ham isitgich, ham ventilyator bor. Ular bir vaqtda ishlab, energiya behuda ketmasin. Maqsad: 85%.', 'Isitgich juda tez-tez yonib-o\'chsa buziladi. Yoqish va o\'chirish chegaralarini <b>orasini ochib</b> sozlang: 95% va kuniga 40 tadan kam almashish.'][lv - 1],
    play(host, lv, api) {
      const S = { 1: [['Isitgich shundan pastda yoqiladi', 14, 28, 15]], 2: [['Isitgich shundan pastda yoqiladi', 14, 28, 26], ['Ventilyator shundan yuqorida yoqiladi', 16, 32, 18]], 3: [['Shundan pastda yoqiladi', 16, 26, 22], ['Shundan yuqorida o\'chadi', 16, 28, 22]] }[lv];
      rounds(host, api, [{ q: 'Chegaralarni sozlang va 24 soatlik sinovni boshlang.' }], (r, won, bad) => {
        host.innerHTML = frame(r, '<div class="hr">' + S.map((s, k) => '<label><span>' + s[0] + ': <b></b></span><input type="range" min="' + s[1] + '" max="' + s[2] + '" step="0.5" value="' + s[3] + '" data-k="' + k + '"></label>').join('') + '</div><div class="hr-g"></div><div class="acts"><button type="button" class="btn pri" data-go>▶ 24 soatlik sinov</button></div>');
        const I = $$('input', host), lab2 = () => I.forEach(x => { $('b', x.parentNode).textContent = x.value.replace('.', ',') + ' °C'; }); lab2(); I.forEach(x => x.oninput = lab2);
        const G = $('.hr-g', host), y = t => 170 - (t - 10) * 7;
        const draw = q => { const P = q ? q.T.map((t, i) => (i ? 'L' : 'M') + (40 + i * 560 / q.T.length).toFixed(1) + ' ' + y(t).toFixed(1)).join('') : ''; const on = (A, c, yy) => q ? A.map((v, i) => v ? '<rect x="' + (40 + i * 560 / A.length).toFixed(1) + '" y="' + yy + '" width="2.2" height="6" fill="' + c + '"/>' : '').join('') : ''; G.innerHTML = '<svg viewBox="0 0 620 200" role="img" aria-label="Harorat grafigi"><rect x="40" y="' + y(24) + '" width="560" height="' + (y(20) - y(24)) + '" class="hr-ok"/>' + [12, 16, 20, 24, 28, 32].map(t => '<text x="4" y="' + (y(t) + 4) + '">' + t + '°</text><path d="M40 ' + y(t) + 'H600" class="hr-l"/>').join('') + [0, 6, 12, 18, 24].map(h => '<text x="' + (34 + h * 560 / 24) + '" y="198">' + h + ':00</text>').join('') + '<path d="' + P + '" class="hr-t"/>' + (q ? on(q.H, '#dc2626', 172) + on(q.C, '#0284c7', 179) : '') + '</svg>'; };
        draw();
        $('[data-go]', host).onclick = ev => {
          const v = I.map(x => +x.value), q = room(lv, v[0], v[1]); draw(q);
          const both = lv === 2 && v[0] >= v[1], need = lv === 2 ? 85 : 95, info = 'Me\'yorda: <b>' + q.good + '%</b>, almashishlar: <b>' + q.sw + '</b>. ';
          if (both) return bad(info + 'Isitgich va ventilyator chegaralari kesishib ketgan: biri isitadi, biri sovitadi.', G);
          if (q.good < need) return bad(info + (Math.min(...q.T.slice(40)) < 20 ? 'Xona sovib ketyapti.' : '') + (Math.max(...q.T.slice(40)) > 24 ? ' Xona qizib ketyapti.' : ''), G);
          if (lv === 3 && q.sw >= 40) return bad(info + 'Isitgich juda ko\'p yonib-o\'chdi. Ikki chegara orasini oching.', G);
          ev.target.hidden = true; I.forEach(x => x.disabled = true); won(info + (lv === 3 ? 'Ikki chegara orasidagi farq <b>gisterezis</b> deyiladi.' : 'Sensor o\'lchadi, dastur qaror qildi, aktuator bajardi.'), G);
        };
      });
    } });

  add(10, { id: 'shoshilma', t: 'Shoshilmang', d: 'Shoshiltiradigan xabarlarga to\'g\'ri javob toping', skill: 'Kiberxavfsizlik', ic: '⏳', c1: '#fef08a', c2: '#a16207',
    how: 'Firibgarlar shoshiltiradi. Xabarni o\'qing va <b>eng xavfsiz</b> harakatni tanlang.',
    play(host, lv, api) {
      const m = (from, t) => '<div class="ms"><small>' + e(from) + '</small><p>' + t + '</p></div>';
      choice(host, api, [[
        { v: m('Notanish raqam', 'Bankdanman. Kartangiz 5 daqiqada bloklanadi! SMS-kodni ayting.'), q: 'Nima qilasiz?', o: ['Go\'shakni qo\'yib, bankning rasmiy raqamiga o\'zim qo\'ng\'iroq qilaman', 'Kodni tez aytaman', 'Kodning yarmini aytaman', 'Karta raqamini aytaman, kodni emas'], a: 0, w: 'Bank xodimi hech qachon SMS-kod so\'ramaydi.' },
        { v: m('Sinfdosh (Telegram)', 'Salom, tanlovda menga ovoz ber, mana havola. Tez, 10 daqiqa qoldi!'), q: 'Havola telefon raqami va kod so\'rayapti.', o: ['Sinfdoshimga qo\'ng\'iroq qilib so\'rayman', 'Kodni kiritaman', 'Havolani boshqalarga ham yuboraman', 'Boshqa raqam yozaman'], a: 0, w: 'Bunday havola akkauntni o\'g\'irlaydi. Sinfdoshning akkaunti allaqachon buzilgan bo\'lishi mumkin.' },
        { v: m('Sayt oynasi', '⚠️ Kompyuteringizda 13 ta virus! Hoziroq tozalash dasturini yuklang.'), q: 'Brauzerda shunday oyna chiqdi.', o: ['Oynani yopaman, o\'z antivirusim bilan tekshiraman', 'Dasturni yuklayman', 'Ko\'rsatilgan raqamga qo\'ng\'iroq qilaman', 'Kompyuterni formatlayman'], a: 0, w: 'Sayt kompyuteringizdagi viruslarni ko\'ra olmaydi, bu reklama hiylasi.' }
      ], [
        { v: m('Direktor (yangi akkaunt)', 'Majlisdaman, gaplasholmayman. Zudlik bilan shu kartaga pul o\'tkazing, keyin qaytaraman.'), q: 'Maktab xodimi nima qilishi kerak?', o: ['Direktorning o\'zi bilan boshqa yo\'l orqali tasdiqlash', 'Pulni o\'tkazish', 'Kamroq pul o\'tkazish', 'Karta egasini so\'rab o\'tirmaslik'], a: 0, w: 'Rahbar nomidan yozish keng tarqalgan usul. Boshqa kanal orqali tekshiring.' },
        { v: m('maktab-tizim@xavfsiz-login.example', 'Parolingiz bugun tugaydi. 1 soat ichida shu yerda yangilang.'), q: 'Eng to\'g\'ri harakat?', o: ['Havolani bosmay, tizimga o\'zim manzilni yozib kiraman', 'Havoladan kirib yangilayman', 'Eski parolni javob xatida yuboraman', 'Xatni sinfga tarqataman'], a: 0, w: 'Manzil maktabniki emas. Rasmiy saytga o\'zingiz kiring.' },
        { v: m('Do\'kon', 'iPhone 90% chegirma! Yana 2 dona qoldi. Oldindan to\'lov.'), q: 'Nimaga e\'tibor berasiz?', o: ['Juda arzon narx va shoshiltirish firibgarlik belgisi', 'Chegirma katta, tez olish kerak', 'Rasmi chiroyli, demak ishonchli', 'Izohlar yopiq, demak mashhur'], a: 0, w: 'Avval do\'konni tekshiring: manzil, sharhlar, yetkazib berishdan keyin to\'lov.' }
      ], [
        { q: 'Havolani bosib, parolingizni soxta saytga kiritib qo\'ydingiz. <b>Birinchi</b> navbatda nima qilasiz?', o: ['Rasmiy saytda parolni darhol almashtiraman', 'Ertaga ko\'raman', 'Brauzer tarixini tozalayman', 'Hech kimga aytmayman'], a: 0, w: 'Keyin boshqa qurilmalardan chiqish va ikki bosqichli himoyani yoqish kerak.' },
        { q: 'Fayllaringiz shifrlangan, ekranda «Pul to\'lang» yozuvi bor. Nima qilasiz?', o: ['Tarmoqdan uzib, mutaxassisga xabar beraman', 'Pul to\'layman', 'Boshqa kompyuterlarga fleshka tiqib tekshiraman', 'Xabarni yopib ishlayveraman'], a: 0, w: 'Tarmoqdan uzish tarqalishni to\'xtatadi. Pul to\'lash fayllar qaytishini kafolatlamaydi.' },
        { q: 'Topib olgan fleshkani nima qilasiz?', o: ['Ulamay, IT xodimiga topshiraman', 'Ichida nima borligini uyda ko\'raman', 'Maktab kompyuteriga ulayman', 'Do\'stimga sovg\'a qilaman'], a: 0, w: 'Fleshkada zararli dastur bo\'lishi mumkin. Bu ataylab tashlab ketilgan bo\'lishi ham mumkin.' },
        { q: 'Qaysi himoya parol o\'g\'irlangan taqdirda ham akkauntni saqlaydi?', o: ['Ikki bosqichli tasdiqlash', 'Uzun login', 'Qorong\'i rejim', 'Brauzerni yangilamaslik'], a: 0, w: 'Kirish uchun paroldan tashqari ilovadagi kod ham kerak bo\'ladi.' }
      ]][lv - 1]);
    } });

  add(10, { id: 'qoida', t: 'Qaysi qoida?', d: 'Misollarga qarab, narsalarni guruhga ajratgan qoidani toping', skill: 'Qoidalar bilan klassifikatsiya', ic: '🧭', c1: '#c7d2fe', c2: '#4338ca',
    how: 'Jadvaldagi <b>hamma</b> misolga mos keladigan qoidani tanlang. Bitta misol buzilsa, qoida yaroqsiz.',
    play(host, lv, api) {
      const SETS = [{ h: ['Meva', 'Og\'irligi (g)', 'Rangi'], n: ['Olma', 'Nok', 'Gilos', 'Anor', 'Uzum', 'Shaftoli'], w: [5, 400], c: ['qizil', 'yashil', 'sariq'], y: 'Yirik', z: 'Mayda' }, { h: ['Xat', 'Havolalar soni', 'Yuboruvchi'], n: ['Xat 1', 'Xat 2', 'Xat 3', 'Xat 4', 'Xat 5', 'Xat 6'], w: [0, 12], c: ['tanish', 'notanish'], y: 'Spam', z: 'Oddiy' }, { h: ['O\'quvchi', 'Mashq soati', 'Tajriba'], n: ['Ali', 'Laylo', 'Jasur', 'Nodira', 'Temur', 'Zilola'], w: [1, 20], c: ['bor', 'yo\'q'], y: 'Finalist', z: 'Ishtirokchi' }];
      choice(host, api, Array.from({ length: 4 }, (_, i) => {
        for (let g = 0; g < 400; g++) {
          const s = SETS[i % 3], span = s.w[1] - s.w[0], th = s.w[0] + Math.round(span * R(35, 65) / 100), col = one(s.c);
          const rule = (k, t, c) => ({ f: r => k === 0 ? r[1] > t : k === 1 ? r[2] === c : k === 2 ? r[1] > t && r[2] === c : r[1] > t || r[2] === c, t: k === 0 ? s.h[1] + ' &gt; ' + t : k === 1 ? s.h[2] + ' = ' + c : s.h[1] + ' &gt; ' + t + (k === 2 ? ' VA ' : ' YOKI ') + s.h[2] + ' = ' + c });
          const k = lv === 1 ? R(0, 1) : lv === 2 ? R(1, 2) : R(2, 3), rows = s.n.map(n => [n, R(s.w[0], s.w[1]), one(s.c)]), good = rule(k, th, col), lab3 = rows.map(good.f);
          const alt = [rule(0, th, col), rule(1, th, col), rule(2, th, col), rule(3, th, col), rule(0, th + Math.round(span / 4), col), rule(1, th, s.c.find(c => c !== col))].filter(r => r.t !== good.t && rows.some((x, j) => r.f(x) !== lab3[j]));
          if (alt.length < 3 || lab3.filter(Boolean).length < 2 || lab3.filter(x => !x).length < 2) continue;
          return { v: table([...s.h, 'Guruh'], rows.map((r, j) => [...r, '<b>' + (lab3[j] ? s.y : s.z) + '</b>'])), q: 'Agar … bo\'lsa, guruh = <b>' + s.y + '</b>. Shart qaysi?', o: [good.t, ...U.pick(alt, 3).map(r => r.t)], a: 0, w: 'Hamma ' + rows.length + ' ta misol shu qoidaga mos. AI modellari ham qoidani misollardan o\'rganadi.', h: 'Har bir qatorni shartga qo\'yib tekshiring.' };
        }
        return { q: 'AI qoidani nimadan o\'rganadi?', o: ['Misollardan', 'Tasodifdan'], a: 0, w: 'Misollar qancha xilma-xil bo\'lsa, shuncha yaxshi.' };
      }));
    } });

  /* Qaysi manzil qotadi? */
  add(10, { id: 'manzil', t: 'Qaysi manzil qotadi?', d: 'Formulada qaysi manzilga $ qo\'yish kerakligini toping', skill: 'Aralash havola', ic: '📌', c1: '#bbf7d0', c2: '#15803d',
    how: 'Formula nusxalanganda <b>$</b> qo\'yilgan qism o\'zgarmaydi. Vaziyatga mos yozuvni tanlang.',
    play(host, lv, api) {
      const t = (h, r) => table(['', ...h], r, 'xlm');
      choice(host, api, [[
        { v: t(['A', 'B', 'C', 'D', 'E'], [['1', 'Mahsulot', 'Narx ($)', 'So\'mda', '', 'Kurs'], ['2', 'Fleshka', '8', '?', '', '12 600'], ['3', 'Sichqoncha', '12', '', '', '']]), q: 'C2 ga formula yozib, uni pastga ham, o\'ngga ham nusxalaymiz. Kurs (E2) hech qachon siljimasin.', o: ['=B2*$E$2', '=B2*E2', '=B2*$E2', '=B2*E$2'], a: 0, w: '$E$2: ustun ham, qator ham qotgan (absolyut havola).' },
        { v: t(['A', 'B'], [['1', 'Ball', 'Foiz'], ['2', '45', '?'], ['3', '38', ''], ['4', 'Jami', '83']]), q: 'Har bir ballning B4 dagi jamiga nisbati kerak. B2 ga nima yoziladi?', o: ['=A2/$B$4', '=A2/B4', '=$A$2/B4', '=$A$2/$B$4'], a: 0, w: 'A2 pastga siljishi kerak, B4 esa joyida qoladi.' },
        { q: '<code>=A1+$B$1</code> formulasi C1 dan C5 ga nusxalandi. C5 da nima bo\'ladi?', o: ['=A5+$B$1', '=A5+$B$5', '=A1+$B$1', '=E1+$B$1'], a: 0, w: 'Faqat A1 siljidi: 4 qator pastga.' }
      ], [
        { v: t(['A', 'B', 'C', 'D'], [['1', '×', '2', '3', '4'], ['2', '5', '?', '', ''], ['3', '6', '', '', '']]), q: 'Karra jadvali. B2 dagi bitta formula butun jadvalga nusxalanadi.', o: ['=$A2*B$1', '=A2*B1', '=$A$2*$B$1', '=A$2*$B1'], a: 0, w: 'Chap sonlar A ustunida (ustun qotadi), tepadagilar 1-qatorda (qator qotadi).' },
        { q: 'Formula <b>faqat o\'ngga</b> nusxalanadi va doim A ustunidagi qiymatni olishi kerak. Eng kam $ bilan qaysi biri?', o: ['$A2', 'A$2', 'A2', '$A$2'], a: 0, w: 'O\'ngga siljiganda ustun o\'zgaradi, demak ustunni qotiramiz.' },
        { q: 'Formula <b>faqat pastga</b> nusxalanadi va doim 1-qatorni olishi kerak. Eng kam $ bilan qaysi biri?', o: ['B$1', '$B1', 'B1', '$B$1'], a: 0, w: 'Pastga siljiganda qator o\'zgaradi, demak qatorni qotiramiz.' }
      ], [
        { v: t(['A', 'B', 'C'], [['1', 'Kun', 'Savdo', 'Jami (o\'sib boradi)'], ['2', 'Dush', '10', '10'], ['3', 'Sesh', '15', '25'], ['4', 'Chor', '5', '30']]), q: 'C2 ga nima yozib, pastga nusxalaymiz?', o: ['=SUM(B$2:B2)', '=SUM(B2:B2)', '=SUM($B$2:$B$2)', '=SUM(B2:B$2)'], a: 0, w: 'Boshlanish qotadi, oxiri siljiydi: B$2:B3, B$2:B4…' },
        { v: t(['A', 'B', 'C', 'D'], [['1', '', '1-chorak', '2-chorak', 'Narx'], ['2', 'Daftar', '40', '55', '3000'], ['3', 'Ruchka', '80', '70', '2000']]), q: 'Tushum jadvali F2 dan boshlanadi: F ustuni 1-chorak, G ustuni 2-chorak. Narx D ustunida. F2 ga nima yoziladi?', o: ['=B2*$D2', '=B2*D$2', '=$B2*D2', '=B$2*$D$2'], a: 0, w: 'O\'ngga nusxalaganda narx D da qoladi, pastga nusxalaganda har mahsulotning o\'z narxi olinadi.' },
        { q: '<code>=$A2*B$1</code> formulasi B2 dan D4 ga nusxalandi. D4 da nima bo\'ladi?', o: ['=$A4*D$1', '=$C4*D$1', '=$A2*D$3', '=$A4*B$1'], a: 0, w: '2 ustun o\'ngga, 2 qator pastga: $A2 → $A4, B$1 → D$1.' }
      ]][lv - 1]);
    } });

  /* SQL: namuna jadval */
  const DBH = ['id', 'ism', 'sinf', 'ball', 'shahar'], DB = [[1, 'Ali', 9, 82, 'Toshkent'], [2, 'Laylo', 10, 95, 'Samarqand'], [3, 'Jasur', 10, 67, 'Toshkent'], [4, 'Nodira', 11, 74, 'Buxoro'], [5, 'Temur', 9, 58, 'Samarqand'], [6, 'Zilola', 11, 91, 'Toshkent'], [7, 'Bobur', 10, 74, 'Buxoro']];
  const SQ = [
    [['ball > 80', r => r[3] > 80], ['sinf = 10', r => r[2] === 10], ['shahar = \'Toshkent\'', r => r[4] === 'Toshkent'], ['ball <= 67', r => r[3] <= 67], ['sinf <> 10', r => r[2] !== 10]],
    [['sinf = 10 AND ball > 70', r => r[2] === 10 && r[3] > 70], ['shahar = \'Buxoro\' OR ball > 90', r => r[4] === 'Buxoro' || r[3] > 90], ['ball BETWEEN 67 AND 82', r => r[3] >= 67 && r[3] <= 82], ['sinf IN (9, 11)', r => r[2] === 9 || r[2] === 11], ['shahar = \'Toshkent\' AND sinf < 11', r => r[4] === 'Toshkent' && r[2] < 11]],
    [['ism LIKE \'%a\'', r => /a$/i.test(r[1])], ['NOT (sinf = 10)', r => r[2] !== 10], ['sinf = 9 OR sinf = 10 AND ball > 90', r => r[2] === 9 || r[2] === 10 && r[3] > 90], ['(sinf = 9 OR sinf = 10) AND ball > 80', r => (r[2] === 9 || r[2] === 10) && r[3] > 80], ['ball >= 74 AND shahar <> \'Toshkent\'', r => r[3] >= 74 && r[4] !== 'Toshkent']]
  ];
  Object.assign(lab, { DB, DBH, SQ });
  add(10, { id: 'royxat', t: 'Ro\'yxatni terib ol', d: 'SQL so\'rov qaysi qatorlarni qaytarishini belgilang', skill: 'SQL va WHERE', ic: '🗃️', c1: '#fde68a', c2: '#92400e',
    how: 'So\'rovni o\'qing va natijaga tushadigan <b>hamma qatorlarni</b> belgilang.',
    play(host, lv, api) {
      rounds(host, api, U.pick(SQ[lv - 1], 4).map(q => ({ v: code('SELECT * FROM oquvchi\nWHERE ' + q[0] + ';', 'sql'), q: 'Qaysi qatorlar chiqadi?', f: q[1] })), (r, won, bad) => {
        const on = new Set(); let ok = false;
        host.innerHTML = frame(r, '<div class="scroll"><table class="xm-t sq"><thead><tr><th></th>' + DBH.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + DB.map((x, i) => '<tr data-i="' + i + '"><td><input type="checkbox" aria-label="' + x[1] + '"></td>' + x.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table></div><div class="acts"><button type="button" class="btn pri" data-c>So\'rovni bajarish</button></div>');
        $('tbody', host).onclick = ev => { const t = ev.target.closest('tr'); if (!t || ok) { ev.preventDefault(); return; } const i = +t.dataset.i, c = $('input', t); if (ev.target !== c) c.checked = !c.checked; c.checked ? on.add(i) : on.delete(i); t.classList.toggle('on', c.checked); t.classList.remove('no'); };
        $('[data-c]', host).onclick = ev => { if (ok) return; const w = DB.map((x, i) => r.f(x) !== on.has(i)); $$('tbody tr', host).forEach((t, i) => t.classList.toggle('no', w[i])); if (w.some(Boolean)) return bad(w.filter(Boolean).length + ' ta qatorda xato bor. AND: ikkalasi ham, OR: kamida bittasi. AND avval bajariladi.', $('table', host)); ok = true; ev.target.hidden = true; won(on.size + ' ta qator qaytdi.', $('table', host)); };
      });
    } });

  /* ======================= 11-sinf: Gantt ======================= */
  const GN = [
    { d: 8, t: [['Dizayn', 2, []], ['Kod yozish', 3, [0]], ['Matn tayyorlash', 2, [0]], ['Sinov', 2, [1, 2]]] },
    { d: 11, t: [['Talablar', 2, []], ['Baza', 3, [0]], ['Interfeys', 4, [0]], ['Ulash', 2, [1, 2]], ['Qo\'llanma', 3, [0]], ['Topshirish', 1, [3, 4]]] },
    { d: 14, t: [['Reja', 1, []], ['Tadqiqot', 3, [0]], ['Dizayn', 3, [1]], ['Server', 5, [1]], ['Mijoz ilovasi', 4, [2]], ['Integratsiya', 2, [3, 4]], ['Reklama', 4, [1]], ['Ishga tushirish', 1, [5, 6]]] }
  ];
  /* Eng erta boshlanish va eng kech muddat: kritik yo'l zaxirasi 0 bo'lgan ishlar */
  const cpm = T => { const es = [], ef = []; T.forEach((t, i) => { es[i] = Math.max(0, ...t[2].map(j => ef[j])); ef[i] = es[i] + t[1]; }); const end = Math.max(...ef), lf = T.map(() => end); for (let i = T.length - 1; i >= 0; i--) T[i][2].forEach(j => { lf[j] = Math.min(lf[j], lf[i] - T[i][1]); }); return { es, ef, end, crit: T.map((_, i) => lf[i] === ef[i]) }; };
  Object.assign(lab, { cpm, GN });
  add(11, { id: 'muddat', t: 'Muddatni saqla', d: 'Ishlarni Gantt diagrammasida joylab, loyihani vaqtida tugating', skill: 'Gantt va kritik yo\'l', ic: '📅', c1: '#bae6fd', c2: '#0369a1',
    how: 'Har bir ishni ◀ ▶ bilan suring. Ish o\'zidan oldingi ishlar <b>tugagandan keyin</b> boshlanadi. Ustma-ust kelsa bo\'ladi, muddatdan o\'tmasin!',
    play(host, lv, api) {
      const g = GN[lv - 1], T = g.t, dl = cpm(T).end + (lv === 3 ? 0 : 1), N = dl + 3, s = T.map(() => 0);
      rounds(host, api, [{ q: 'Muddat: <b>' + dl + ' kun</b>' }], (r, won, bad) => {
        host.innerHTML = frame(r, '<div class="scroll"><div class="gnt" style="--n:' + N + '"></div></div><div class="acts"><button type="button" class="btn pri" data-c>Rejani tekshirish</button></div>');
        const B = $('.gnt', host); let ok = false;
        const errs = () => T.map((t, i) => t[2].some(j => s[j] + T[j][1] > s[i]) || s[i] + t[1] > dl);
        const draw = mark => { const w = mark ? errs() : [], cr = ok ? cpm(T).crit : []; B.innerHTML = '<div class="gnt-h"><span>Ish (kun)</span><span></span>' + Array.from({ length: N }, (_, i) => '<i class="' + (i === dl - 1 ? 'dl' : '') + '">' + (i + 1) + '</i>').join('') + '</div>' + T.map((t, i) => '<div class="gnt-r"><span><b>' + (i + 1) + '. ' + e(t[0]) + '</b><small>' + t[1] + ' kun' + (t[2].length ? ' · ' + t[2].map(j => j + 1).join(', ') + ' dan keyin' : '') + '</small></span><span class="gnt-m"><button type="button" data-i="' + i + '" data-d="-1" aria-label="' + e(t[0]) + ': oldinga"' + (s[i] ? '' : ' disabled') + '>◀</button><button type="button" data-i="' + i + '" data-d="1" aria-label="' + e(t[0]) + ': keyinga"' + (s[i] + t[1] < N ? '' : ' disabled') + '>▶</button></span><em class="' + (w[i] ? 'no' : cr[i] ? 'cr' : '') + '" style="grid-column:' + (s[i] + 3) + '/span ' + t[1] + '"></em></div>').join(''); };
        draw();
        B.onclick = ev => { const b = ev.target.closest('[data-d]'); if (!b || ok) return; const i = +b.dataset.i, d = b.dataset.d; s[i] += +d; draw(); const x = $('[data-i="' + i + '"][data-d="' + d + '"]', B); if (x && !x.disabled) x.focus({ preventScroll: true }); };
        $('[data-c]', host).onclick = ev => { if (ok) return; const n = errs().filter(Boolean).length; if (n) { draw(true); return bad(n + ' ta ish xato joyda: yo oldingi ish tugamagan, yo muddatdan o\'tgan.', B); } ok = true; draw(); ev.target.hidden = true; won('Reja tayyor: ' + Math.max(...T.map((t, i) => s[i] + t[1])) + ' kun. To\'q sariq ishlar <b>kritik yo\'l</b>: ular kechiksa, butun loyiha kechikadi.', B); };
      });
    } });
})();
