/* Informatika → Boshqotirmalar (5–11-sinf). Ko'p savollar har safar yangi sonlar bilan tuziladi.
   Mashq turlari (choice, fill, chain) content/amaliy.js dagi KM.lab dan. */
(function () {
  if (!KM.lab) return;
  const { U } = KM.games, { choice, fill, chain, table, code, shift, one, ball, DB, DBH, SQ, cpm } = KM.lab, R = U.rint;
  const SEC = 'informatika-boshqotirma';
  KM.games.secName[SEC] = 'Boshqotirmalar';
  const add = (gr, g) => KM.games.add(Object.assign({ sec: SEC, gr, band: gr < 8 ? 'o' : 'y', levels: 3 }, g));
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const uz = x => String(Math.round(x * 1000) / 1000).replace('.', ',');

  add(5, { id: 'pikto', t: 'Piktogramma', d: 'Rasmli diagrammani o\'qib, sonlarni toping', skill: 'Piktogramma', ic: '🍎', c1: '#fecaca', c2: '#e11d48',
    how: 'Har bir rasm bir nechta narsani bildiradi. Yarim rasm uning yarmi.',
    play(host, lv, api) {
      fill(host, api, rep(4, () => {
        const ic = one(['🍎', '📘', '⚽', '🚲']), k = lv === 1 ? one([2, 5]) : one([4, 10, 20]), n = ['Ali', 'Laylo', 'Jasur', 'Nodira'], v = n.map(() => R(1, 5) + (lv > 1 && R(0, 1) ? .5 : 0));
        const a = R(0, 3), b = (a + R(1, 3)) % 4, t = lv === 1 ? 0 : lv === 2 ? R(0, 1) : R(1, 2);
        const q = t === 0 ? [n[a] + 'da nechta?', v[a] * k, uz(v[a]) + ' × ' + k] : t === 1 ? [n[a] + ' va ' + n[b] + 'da jami nechta?', (v[a] + v[b]) * k, '(' + uz(v[a]) + ' + ' + uz(v[b]) + ') × ' + k] : ['To\'rttalasida jami nechta?', v.reduce((x, y) => x + y) * k, 'jami ' + uz(v.reduce((x, y) => x + y)) + ' ta rasm × ' + k];
        return { v: '<div class="pk"><p>' + ic + ' = <b>' + k + ' ta</b></p>' + n.map((x, i) => '<div><b>' + x + '</b><span aria-label="' + uz(v[i]) + ' ta rasm">' + ic.repeat(Math.floor(v[i])) + (v[i] % 1 ? '<i>' + ic + '</i>' : '') + '</span></div>').join('') + '</div>', q: q[0], f: [{ a: q[1], u: 'ta' }], w: q[2] + ' = ' + q[1] + '.', hint: 'Avval rasmlarni sanang, keyin ' + k + ' ga ko\'paytiring.' };
      }));
    } });

  const grid = (f, from, to) => '<div class="fc2"><div><small>' + from + '</small><code>' + f + '</code></div><span aria-hidden="true">➜</span><div><small>' + to + '</small><code>?</code></div></div>';
  const copyQ = (host, api, forms, n, w) => fill(host, api, rep(n, () => {
    const f = one(forms), c = R(3, 5), r = R(2, 4); let dc, dr; do { dc = R(0, 3); dr = R(0, 5); } while (!dc && !dr);
    const A = (x, y) => String.fromCharCode(65 + x) + y, a = shift(f, dc, dr);
    return { v: grid(f, A(c, r), A(c + dc, r + dr)), q: 'Formula <b>' + A(c, r) + '</b> dan <b>' + A(c + dc, r + dr) + '</b> ga nusxalandi. Yangi formulani yozing.', f: [{ a }], w: dc + ' ustun o\'ngga, ' + dr + ' qator pastga: <code>' + a + '</code>. ' + w, hint: 'Siljish: ' + dc + ' ustun o\'ngga, ' + dr + ' qator pastga.' };
  }));
  add(6, { id: 'formula', t: 'Formulani nusxalash', d: 'Formula boshqa katakka nusxalanganda qanday o\'zgaradi?', skill: 'Nisbiy havola', ic: '🧮', c1: '#bbf7d0', c2: '#16a34a',
    how: 'Nisbiy manzillar formula bilan birga siljiydi: o\'ngga — harf, pastga — raqam o\'zgaradi.',
    play(host, lv, api) { copyQ(host, api, [['=A1', '=B2', '=C1'], ['=A1+B1', '=B2*C2', '=A2-B1'], ['=SUM(A1:A5)', '=SUM(A1:C1)', '=A1*2+B3']][lv - 1], 5, ''); } });
  add(10, { id: 'havola', t: 'Aralash havola', d: '$ belgisi bor formulani nusxalab ko\'ring', skill: 'Aralash havola', ic: '💲', c1: '#a7f3d0', c2: '#047857',
    how: '<b>$</b> turgan qism qotadi: $A1 da ustun, A$1 da qator, $A$1 da ikkalasi.',
    play(host, lv, api) { copyQ(host, api, [['=$A$1+B1', '=A2*$B$1', '=$C$1-A1'], ['=$A2*B$1', '=A$1+$B2', '=$A1/B$3'], ['=SUM($A1:B1)', '=SUM(A$1:A1)', '=$A2*B$1+$C$1']][lv - 1], 5, 'Qotgan qismlar o\'zgarmadi.'); } });

  /* Takrorlash: bloklar natijasini hisoblash */
  const blk = (t, inn) => '<div class="bk"><b>' + t + '</b>' + (inn ? '<div>' + inn + '</div>' : '') + '</div>';
  add(6, { id: 'takror', t: 'Takrorlash', d: 'Blokli dastur necha marta bajarilishini hisoblang', skill: 'Sikllar', ic: '🔁', c1: '#ddd6fe', c2: '#6d28d9',
    how: 'Dasturni ichingizda bajaring va natijani yozing. Ichma-ich takrorlashda sonlar ko\'payadi.',
    play(host, lv, api) {
      fill(host, api, rep(4, () => {
        const a = R(2, 6), b = R(2, 5), c = R(1, 4), d = R(1, 5);
        if (lv === 1) return { v: blk('🔁 ' + a + ' marta takrorla', blk('➡️ ' + b + ' qadam yur')), q: 'Robot jami necha qadam yuradi?', f: [{ a: a * b, u: 'qadam' }], w: a + ' × ' + b + ' = ' + a * b + '.' };
        if (lv === 2) return { v: blk('➡️ ' + d + ' qadam yur') + blk('🔁 ' + a + ' marta takrorla', blk('➡️ ' + (b + c) + ' qadam yur') + blk('⬅️ ' + c + ' qadam qayt')), q: 'Robot boshlang\'ich joyidan necha qadam uzoqda?', f: [{ a: d + a * b, u: 'qadam' }], w: d + ' + ' + a + ' × (' + (b + c) + ' − ' + c + ') = ' + (d + a * b) + '.', hint: 'Bitta takrorlashda robot necha qadam oldinga siljiydi?' };
        return { v: blk('🔁 ' + a + ' marta takrorla', blk('🔁 ' + b + ' marta takrorla', blk('⭐ yulduz chiz')) + blk('🔵 doira chiz')), q: 'Nechta yulduz va nechta doira chiziladi?', f: [{ l: '⭐', a: a * b }, { l: '🔵', a }], w: 'Yulduz: ' + a + ' × ' + b + ' = ' + a * b + ', doira: ' + a + '.' };
      }));
    } });

  add(7, { id: 'birlik', t: 'Bitdan gigabaytgacha', d: 'Axborot birliklarini bir-biriga o\'giring', skill: 'Axborot hajmi', ic: '📐', c1: '#bae6fd', c2: '#0284c7',
    how: '1 bayt = 8 bit, 1 KB = 1024 bayt, 1 MB = 1024 KB, 1 GB = 1024 MB.',
    play(host, lv, api) {
      fill(host, api, rep(5, i => {
        const n = one([2, 3, 4, 5, 8]);
        const q = lv === 1 ? [[n + ' bayt', n * 8, 'bit', n + ' × 8'], [n * 8 + ' bit', n, 'bayt', n * 8 + ' ÷ 8'], [n + ' KB', n * 1024, 'bayt', n + ' × 1024']][i % 3] : lv === 2 ? [[n * 1024 + ' KB', n, 'MB', n * 1024 + ' ÷ 1024'], [n + ' GB', n * 1024, 'MB', n + ' × 1024'], ['0,5 KB', 512, 'bayt', '1024 ÷ 2']][i % 3] : null;
        if (q) return { q: '<b>' + q[0] + '</b> necha ' + q[2] + '?', f: [{ a: q[1], u: q[2] }], w: q[3] + ' = ' + q[1] + ' ' + q[2] + '.' };
        const w = one([32, 64, 128]), h = one([32, 64]), d = one([8, 16, 24]), b = w * h * d / 8 / 1024;
        return { q: 'Rasm <b>' + w + ' × ' + h + '</b> piksel, rang chuqurligi <b>' + d + ' bit</b>. Hajmi necha KB?', f: [{ a: b, u: 'KB' }], w: w + ' × ' + h + ' × ' + d + ' ÷ 8 ÷ 1024 = ' + uz(b) + ' KB.', hint: 'Piksellar soni × rang chuqurligi = bitlar. Keyin 8 ga va 1024 ga bo\'ling.' };
      }));
    } });
  add(7, { id: 'maxfiy', t: 'Maxfiy yozuv', d: 'Ikkilik kod va siljitish shifri bilan yozilgan so\'zni oching', skill: 'Axborotni kodlash', ic: '🕵️', c1: '#e9d5ff', c2: '#86198f',
    how: lv => ['Har bir harf 5 ta bit bilan yozilgan: A = 1, B = 2, C = 3 … Z = 26.', 'Har bir harf alifboda 3 ta <b>oldinga</b> surilgan (Sezar shifri). Asl so\'zni toping.', 'Siljish soni noma\'lum. Birinchi harf ochiq berilgan.'][lv - 1],
    play(host, lv, api) {
      const W = U.pick(['BIT', 'KOD', 'FAYL', 'DISK', 'SAYT', 'ROBOT', 'EKRAN', 'PAROL', 'TARMOQ', 'DASTUR'], 4), AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', sh = (w, k) => w.split('').map(c => AZ[(AZ.indexOf(c) + k) % 26]).join('');
      fill(host, api, W.map(w => { const k = lv === 2 ? 3 : R(2, 9); return lv === 1 ? { v: '<div class="cd">' + w.split('').map(c => '<code>' + (AZ.indexOf(c) + 1).toString(2).padStart(5, '0') + '</code>').join('') + '</div>', q: 'So\'zni yozing', f: [{ a: w }], w: w.split('').map(c => c + ' = ' + (AZ.indexOf(c) + 1)).join(', ') + '.', hint: 'Bitlar qiymati: 16, 8, 4, 2, 1.' } : { v: '<div class="cd"><code>' + sh(w, k).split('').join(' ') + '</code></div><p class="xm-u">' + AZ.split('').join(' ') + '</p>', q: 'Asl so\'z qanday?' + (lv === 3 ? ' Birinchi harfi: <b>' + w[0] + '</b>' : ''), f: [{ a: w }], w: 'Siljish: ' + k + '. ' + sh(w, k) + ' → ' + w + '.', hint: lv === 3 ? 'Birinchi harflar farqidan siljish sonini toping.' : 'Har bir harfdan 3 ta orqaga sanang.' }; }));
    } });

  add(8, { id: 'kadrtartib', t: 'Kadrli animatsiya', d: 'Aralashgan kadrlarni to\'g\'ri tartibga soling', skill: 'Kadrlar ketma-ketligi', ic: '🎬', c1: '#fbcfe8', c2: '#db2777',
    how: 'To\'p chapdan o\'ngga sakrab boradi. Kadrlarni <b>boshidan oxirigacha</b> tartib bilan bosing.',
    play(host, lv, api) { const n = [4, 6, 8][lv - 1]; chain(host, api, rep(2, r => ({ q: r ? 'Endi to\'p <b>o\'ngdan chapga</b> qaytadi.' : 'To\'p <b>chapdan o\'ngga</b> harakatlanadi.', items: rep(n, i => ball(r ? n - 1 - i : i, n)), w: n + ' ta kadr ketma-ket ko\'rsatilsa, harakat hosil bo\'ladi.', h: 'To\'pning o\'rniga qarang: harakat uzluksiz bo\'lishi kerak.' }))); } });
  add(8, { id: 'davom', t: 'Nazorat: davomiylik', d: 'Kadrlar soni, tezlik va davomiylikni hisoblang', skill: 'Animatsiya hisobi', ic: '⏱️', c1: '#fed7aa', c2: '#c2410c',
    how: '<b>Kadrlar soni = tezlik × vaqt</b>. Tezlik kadr/soniya (fps) da o\'lchanadi.',
    play(host, lv, api) {
      fill(host, api, rep(5, i => {
        const f = one([10, 12, 24, 25, 30]), s = R(2, 12), k = f * s;
        if (lv === 3) { const m = R(1, 3), z = one([50, 100, 200]), tot = f * 60 * m; return { q: 'Multfilm <b>' + m + ' daqiqa</b>, tezlik <b>' + f + ' fps</b>. Har bir kadr <b>' + z + ' KB</b>. Nechta kadr va jami necha KB?', f: [{ l: 'Kadrlar', a: tot }, { l: 'Hajmi', a: tot * z, u: 'KB' }], w: f + ' × ' + 60 * m + ' = ' + tot + ' kadr; × ' + z + ' = ' + tot * z + ' KB.', hint: 'Daqiqani soniyaga aylantiring.' }; }
        return i % (lv + 1) === 0 ? { q: '<b>' + f + ' fps</b>, <b>' + s + ' soniya</b>. Nechta kadr kerak?', f: [{ a: k, u: 'kadr' }], w: f + ' × ' + s + ' = ' + k + '.' } : i % (lv + 1) === 1 ? { q: '<b>' + k + ' kadr</b>, tezlik <b>' + f + ' fps</b>. Necha soniya davom etadi?', f: [{ a: s, u: 'soniya' }], w: k + ' ÷ ' + f + ' = ' + s + '.' } : { q: '<b>' + k + ' kadr</b> <b>' + s + ' soniyada</b> ko\'rsatildi. Tezlik qancha?', f: [{ a: f, u: 'fps' }], w: k + ' ÷ ' + s + ' = ' + f + '.' };
      }));
    } });

  add(9, { id: 'amallar', t: 'Mantiqiy amallar', d: 'Berilgan qiymatlarda ifoda rostmi yoki yolg\'onmi?', skill: 'Mantiq algebrasi', ic: '⚖️', c1: '#a5f3fc', c2: '#0891b2',
    how: 'Tartib: avval <b>¬ (EMAS)</b>, keyin <b>∧ (VA)</b>, so\'ng <b>∨ (YOKI)</b>. Qavs birinchi.',
    play(host, lv, api) {
      const E = [[['A ∧ B', (a, b) => a && b], ['A ∨ B', (a, b) => a || b], ['¬A', a => !a], ['¬B', (a, b) => !b]], [['¬A ∧ B', (a, b) => !a && b], ['A ∨ ¬B', (a, b) => a || !b], ['¬(A ∨ B)', (a, b) => !(a || b)], ['A ∧ B ∨ ¬A', (a, b) => a && b || !a]], [['A ∨ B ∧ C', (a, b, c) => a || b && c], ['(A ∨ B) ∧ ¬C', (a, b, c) => (a || b) && !c], ['¬A ∨ B ∧ ¬C', (a, b, c) => !a || b && !c], ['¬(A ∧ B) ∧ C', (a, b, c) => !(a && b) && c]]][lv - 1];
      choice(host, api, rep(6, i => { const x = E[i % E.length], v = [0, 0, 0].map(() => !!R(0, 1)), n = lv === 3 ? 3 : 2, r = !!x[1](...v); return { v: '<div class="cd">' + 'ABC'.slice(0, n).split('').map((c, k) => '<code>' + c + ' = ' + (v[k] ? 'rost' : 'yolg\'on') + '</code>').join('') + '</div>', q: 'F = <b>' + x[0] + '</b>', o: ['✅ Rost (1)', '❌ Yolg\'on (0)'], a: r ? 0 : 1, fix: true, w: 'F = ' + (r ? 1 : 0) + '.' }; }));
    } });
  add(9, { id: 'izjadval', t: 'Oraliq hisobni kuzatish', d: 'Sikl har qadamida o\'zgaruvchi qiymatini yozib boring', skill: 'Kod izi', ic: '👣', c1: '#fef08a', c2: '#ca8a04',
    how: 'Kodni qatorma-qator bajaring va <b>har bir takrorlashdan keyingi</b> qiymatni yozing.',
    play(host, lv, api) {
      fill(host, api, rep(3, () => {
        const a = R(1, 4), n = R(3, 4), k = R(2, 3); let s, src, v = [];
        if (lv === 1) { s = R(0, 5); src = 's = ' + s + '\nfor i in range(' + a + ', ' + (a + n) + '):\n    s = s + i'; for (let i = a; i < a + n; i++) v.push([i, s += i]); }
        else if (lv === 2) { s = R(1, 3); src = 's = ' + s + '\nfor i in range(1, ' + (n + 1) + '):\n    s = s * ' + k + ' - i'; for (let i = 1; i <= n; i++) v.push([i, s = s * k - i]); }
        else { s = R(20, 60); src = 'n = ' + s + '\nwhile n > 3:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = n - 3'; let i = 0; while (s > 3) v.push([++i, s = s % 2 ? s - 3 : s / 2]); }
        const nm = lv === 3 ? 'n' : 's';
        return { v: code(src), q: 'Har qadamdan keyin <code>' + nm + '</code> nechaga teng?', f: v.map(x => ({ l: lv === 3 ? x[0] + '-qadam' : 'i = ' + x[0], a: x[1] })), w: nm + ' ning yo\'li: ' + v.map(x => x[1]).join(' → ') + '.', hint: 'Har qadamda oldingi qadam natijasidan foydalaning.' };
      }));
    } });

  add(10, { id: 'sqlshart', t: 'SQL va shart', d: 'Belgilangan qatorlarni qaytaradigan shartni toping', skill: 'SQL WHERE', ic: '🔎', c1: '#fde68a', c2: '#b45309',
    how: 'Sariq qatorlar so\'rov natijasi. Qaysi <b>WHERE</b> sharti aynan shularni beradi?',
    play(host, lv, api) {
      const ALL = SQ.flat(), sig = f => DB.map(r => +!!f(r)).join('');
      choice(host, api, U.pick(SQ[lv - 1], 4).map(q => { const s = sig(q[1]), seen = new Set([s]), alt = U.shuffle(SQ[lv - 1].concat(U.shuffle(ALL))).filter(x => { const y = sig(x[1]); return !seen.has(y) && seen.add(y); }).slice(0, 3); return { v: '<div class="scroll"><table class="xm-t"><thead><tr>' + DBH.map(x => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>' + DB.map(r => '<tr' + (q[1](r) ? ' class="hit"' : '') + '>' + r.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>', q: '<code>SELECT * FROM oquvchi WHERE …</code>', o: [q, ...alt].map(x => '<code>' + KM.esc(x[0]) + '</code>'), a: 0, w: '<code>' + KM.esc(q[0]) + '</code> — ' + DB.filter(q[1]).length + ' ta qator.', h: 'Belgilanmagan qatorlar shartga tushib qolmasin.' }; }));
    } });

  add(11, { id: 'bittezlik', t: 'Nazorat: bit tezligi', d: 'Fayl hajmi, tezlik va uzatish vaqtini hisoblang', skill: 'Uzatish tezligi', ic: '🚀', c1: '#c7d2fe', c2: '#4f46e5',
    how: 'Tezlik <b>bit</b>/s da, hajm <b>bayt</b>da beriladi. 1 bayt = 8 bit. Bu yerda 1 MB = 8 Mbit deb oling.',
    play(host, lv, api) {
      fill(host, api, rep(4, i => {
        const v = one([4, 8, 10, 16, 20, 40]), t = R(2, 12) * (lv > 1 ? 4 : 2), mb = v * t / 8;
        if (lv === 3) { const hz = one([8, 16, 44]), b = one([8, 16]), c = one([1, 2]), k = hz * b * c; return { q: 'Ovoz: <b>' + hz + ' kGs</b>, <b>' + b + ' bit</b>, <b>' + (c > 1 ? 'stereo' : 'mono') + '</b>. Bit tezligi necha kbit/s?', f: [{ a: k, u: 'kbit/s' }], w: hz + ' × ' + b + ' × ' + c + ' = ' + k + ' kbit/s.', hint: 'Chastota × bit chuqurligi × kanallar soni.' }; }
        return (lv === 1 || i % 3 === 0) ? { q: 'Fayl <b>' + uz(mb) + ' MB</b>, tezlik <b>' + v + ' Mbit/s</b>. Necha soniyada yuklanadi?', f: [{ a: t, u: 'soniya' }], w: uz(mb) + ' × 8 ÷ ' + v + ' = ' + t + '.', hint: 'Megabaytni megabitga aylantiring: × 8.' } : i % 3 === 1 ? { q: '<b>' + v + ' Mbit/s</b> tezlikda <b>' + t + ' soniyada</b> necha MB yuklanadi?', f: [{ a: mb, u: 'MB' }], w: v + ' × ' + t + ' ÷ 8 = ' + uz(mb) + '.', hint: 'Natija megabitda chiqadi, 8 ga bo\'ling.' } : { q: '<b>' + uz(mb) + ' MB</b> fayl <b>' + t + ' soniyada</b> yuklandi. Tezlik necha Mbit/s?', f: [{ a: v, u: 'Mbit/s' }], w: uz(mb) + ' × 8 ÷ ' + t + ' = ' + v + '.' };
      }));
    } });
  add(11, { id: 'kritik', t: 'Gantt va kritik yo\'l', d: 'Loyihaning eng qisqa muddatini hisoblang', skill: 'Loyiha boshqaruvi', ic: '🗓️', c1: '#fecdd3', c2: '#e11d48',
    how: 'Bir vaqtda bajarsa bo\'ladigan ishlar parallel ketadi. <b>Eng uzun</b> bog\'liq zanjir loyiha muddatini belgilaydi.',
    play(host, lv, api) {
      fill(host, api, rep(3, () => {
        const d = () => R(1, 6), T = lv === 1 ? [['A', d(), []], ['B', d(), [0]], ['C', d(), [0]], ['D', d(), [1, 2]]] : lv === 2 ? [['A', d(), []], ['B', d(), []], ['C', d(), [0]], ['D', d(), [0, 1]], ['E', d(), [2, 3]]] : [['A', d(), []], ['B', d(), [0]], ['C', d(), [0]], ['D', d(), [1]], ['E', d(), [1, 2]], ['F', d(), [2]], ['G', d(), [3, 4, 5]]];
        const c = cpm(T);
        return { v: table(['Ish', 'Davomiyligi (kun)', 'Qaysi ishdan keyin'], T.map(t => ['<b>' + t[0] + '</b>', t[1], t[2].map(j => T[j][0]).join(', ') || '—'])), q: 'Loyiha eng kamida necha kunda tugaydi?', f: [{ a: c.end, u: 'kun' }], w: 'Tugash kunlari: ' + T.map((t, i) => t[0] + '=' + c.ef[i]).join(', ') + '. Kritik ishlar: <b>' + T.filter((_, i) => c.crit[i]).map(t => t[0]).join(', ') + '</b>.', hint: 'Har bir ish uchun: eng kech tugagan oldingi ish + o\'z davomiyligi.' };
      }));
    } });
})();
