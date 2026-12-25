/* Informatika bo'limining ichki sahifalari: doska, asboblar, amaliy ishlar, jamoaviy o'yinlar, boshqotirmalar, testlar, ish varaqlari.
   Manzillar: #informatika-doska, -asboblar[-id], -amaliy[-id[-bosqich]], -jamoa, -boshqotirma[-id[-bosqich]], -testlar, -varaqlar */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const U = KM.games.U, staff = () => KM.isStaff(), ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } };
  const TABS = [['', '<svg class="li" viewBox="0 0 24 24"><path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg>', 'Darslar', 'Nazariya, test va uyga vazifa'], ['doska', '<svg class="li" viewBox="0 0 24 24"><path d="M12 20h9M16.4 3.6a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>', 'Elektron doska', 'Chizing, yozing, sahifalarni saqlang'], ['asboblar', '<svg class="li" viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/></svg>', 'Informatika asboblari', 'Kod izi, sanoq sistemalari, formula jadvali'], ['amaliy', '<svg class="li" viewBox="0 0 24 24"><path d="M10 2v7.5L4.7 18.6A2 2 0 0 0 6.4 22h11.2a2 2 0 0 0 1.7-3.4L14 9.5V2M8.5 2h7M7 16h10"/></svg>', 'Amaliy ishlar', '5–11-sinf uchun 19 ta topshiriq'], ['jamoa', '<svg class="li" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/></svg>', 'Jamoaviy o\'yinlar', '2–4 jamoa, bitta ekran'], ['boshqotirma', '<svg class="li" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M17.5 14v7M14 17.5h7"/></svg>', 'Boshqotirmalar', 'Har safar yangi sonlar bilan'], ['testlar', '<svg class="li" viewBox="0 0 24 24"><path d="M13 5h8M13 12h8M13 19h8M3 17l2 2 4-4M3 7l2 2 4-4"/></svg>', 'Testlar', 'Istalgan mavzulardan aralash test'], ['varaqlar', '<svg class="li" viewBox="0 0 24 24"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 9V3h12v6M6 14h12v7H6z"/></svg>', 'Ish varaqlari', 'Variantlar va javoblar bilan chop eting', 1]];
  const tabs = () => TABS.filter(t => !t[4] || staff());
  const href = k => '#informatika' + (k ? '-' + k : '');
  const strip = on => '<nav class="ix-tabs" aria-label="Informatika bo\'limlari"><div class="wrap">' + tabs().map(t => '<a href="' + href(t[0]) + '"' + (t[0] === on ? ' class="on" aria-current="page"' : '') + '><span aria-hidden="true">' + t[1] + '</span>' + t[2] + '</a>').join('') + '</div></nav>';
  const head = (on, h, p) => '<section class="ahead grid-bg ix-h"><div class="wrap"><h1>' + h + '</h1><p class="lead">' + p + '</p></div></section>' + strip(on);

  /* Bugungi metod: o'qituvchi uchun kunlik g'oya */
  const MET = [['Avval taxmin qil', 'Kodni ishga tushirishdan oldin o\'quvchilar natijani yozib qo\'yadi. Keyin «Kod izi»da birga tekshirasiz.'], ['Xatoni sotib ol', 'Doskaga ataylab xato yozing. Topgan jamoa ball oladi va sababini tushuntiradi.'], ['Ikki daqiqa, bir gap', 'Dars oxirida har kim bugungi mavzuni bitta gap bilan yozadi. Eng aniq uchtasini o\'qing.'], ['Juft dasturchi', 'Biri yozadi, biri faqat gapiradi. Har 5 daqiqada almashadilar.'], ['Jonli algoritm', 'O\'quvchilar sonlar bo\'lib saf tortadi va pufakcha usulida saralanadi.'], ['Savolni o\'zing tuz', 'Har bir juftlik mavzudan bitta test savoli va uchta chalg\'ituvchi javob o\'ylab topadi.'], ['Parda ortida', 'Doskadagi yechimni parda bilan yoping va qadamma-qadam oching. Keyingi qadamni sinf aytadi.'], ['Uch rang', 'Yashil: tushundim, sariq: savolim bor, qizil: yordam kerak. Sinf holatini bir qarashda ko\'rasiz.'], ['Hayotdan misol', 'Mavzuni maktab oshxonasi, avtobus yoki telefon misolida tushuntirishni so\'rang.'], ['Teskari dars', 'O\'quvchi ustoz bo\'ladi: 3 daqiqada bitta tushunchani sinfga tushuntiradi.']];
  const method = () => { const d = new Date(), m = MET[Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) % MET.length]; return '<aside class="ix-m"><small>Bugungi metod</small><b>' + m[0] + '</b><p>' + m[1] + '</p></aside>'; };
  const hub = () => '<div class="ix-g">' + tabs().filter(t => t[0]).map(t => '<a class="ix-c" href="' + href(t[0]) + '"><span aria-hidden="true">' + t[1] + '</span><b>' + t[2] + '</b><small>' + t[3] + '</small></a>').join('') + '</div>' + (staff() ? method() : '');

  /* ---------- Savollar banki: darslar testlari ---------- */
  const grades = () => { const g = KM.infInfo.grade(); return KM.infGrades.filter(x => staff() || x.n === g); };
  const lessons = n => { const g = KM.infGrades.find(x => x.n === n), op = KM.infInfo.open(n); return g ? g.lessons.filter(l => l.quiz.length && (op == null || l.n <= op)) : []; };
  const bank = s => !s ? [] : lessons(s.g).filter(l => l.n >= s.a && l.n <= s.b).flatMap(l => l.quiz.map(q => [q[0], q[1], q[2], q[3] || '', 'i' + s.g + '-' + l.n, { t: s.g + '-sinf: ' + l.t, h: '#infdars-' + s.g + '-' + l.n }]));
  /* Sinf va darslar oralig'ini tanlash. Qaytaradi: tanlovni beruvchi funksiya */
  function scope(host, v0, on) {
    const G = grades(); if (!G.length) { host.innerHTML = '<p class="muted">Sizning sinfingizga Informatika darslari hali biriktirilmagan.</p>'; return () => null; }
    let v = v0 && G.some(g => g.n === v0.g) ? v0 : { g: G[Math.min(G.length - 1, Math.max(0, G.findIndex(g => g.n === 5)))].n };
    const draw = () => {
      const L = lessons(v.g); if (!L.some(l => l.n === v.a)) v.a = L.length ? L[0].n : 0; if (!L.some(l => l.n === v.b)) v.b = L.length ? L[L.length - 1].n : 0; if (v.b < v.a) v.b = v.a;
      const op = k => L.map(l => '<option value="' + l.n + '"' + (l.n === v[k] ? ' selected' : '') + '>' + l.n + '. ' + e(l.t) + '</option>').join('');
      host.innerHTML = '<div class="ix-sc"><label class="lab">Sinf<select class="inp" data-v="g">' + G.map(g => '<option value="' + g.n + '"' + (g.n === v.g ? ' selected' : '') + '>' + g.n + '-sinf</option>').join('') + '</select></label><label class="lab">Qaysi darsdan<select class="inp" data-v="a">' + op('a') + '</select></label><label class="lab">Qaysi darsgacha<select class="inp" data-v="b">' + op('b') + '</select></label></div><p class="muted">Bankda <b>' + bank(v).length + '</b> ta savol bor.</p>'; if (on) on(v);
    };
    host.onchange = ev => { const k = ev.target.dataset.v; if (!k) return; v = k === 'g' ? { g: +ev.target.value } : Object.assign({}, v, { [k]: +ev.target.value }); if (k === 'a' && v.b < v.a) v.b = v.a; if (k === 'b' && v.a > v.b) v.a = v.b; draw(); const s = $('[data-v="' + k + '"]', host); if (s) s.focus(); };
    draw(); return () => v;
  }

  /* ---------- Amaliy ishlar va boshqotirmalar ro'yxati ---------- */
  /* O'yinlar bo'limida bor mashqlar qayta yozilmaydi, shu yerda ham ko'rsatiladi: [id, sinf] */
  const EXT = { 'informatika-amaliy': [['robot', 5], ['binar', 7]], 'informatika-boshqotirma': [['robot', 5], ['piksel', 7], ['eshik', 9], ['mantiq', 9]] };
  const items = sec => KM.games.list.filter(g => g.sec === sec).concat(EXT[sec].map(([id, gr]) => { const g = KM.games.list.find(x => x.id === id); return g && Object.assign({}, g, { gr }); }).filter(Boolean)).sort((a, b) => a.gr - b.gr);
  function cards(app, k) {
    const sec = 'informatika-' + k, L = items(sec), G = [...new Set(L.map(g => g.gr))], mine = KM.infInfo.grade(), sv = ls('km-ix-' + k); let f = sv != null ? +sv : !staff() && G.includes(mine) ? mine : 0; if (!G.includes(f)) f = 0;
    app.innerHTML = head(k, k === 'amaliy' ? 'Amaliy ishlar' : 'Boshqotirmalar', k === 'amaliy' ? 'Tushuntirishdan keyin qo\'l bilan bajariladigan topshiriqlar: signal yo\'lidan loyiha rejasigacha. Har birida 3 bosqich.' : 'Sinfingizga mos masalalar. Ko\'pchiligida sonlar har safar yangi, shuning uchun takror ishlash foydali.') +
      '<section class="band"><div class="wrap"><div class="gm-filter" role="group" aria-label="Sinf"></div><div class="gm-grid"></div></div></section>';
    const draw = () => { $('.gm-filter').innerHTML = [0, ...G].map(n => '<button type="button" class="st-tab' + (n === f ? ' on' : '') + '" data-n="' + n + '" aria-pressed="' + (n === f) + '">' + (n ? n + '-sinf' : 'Hammasi') + '</button>').join(''); $('.gm-grid').innerHTML = L.filter(g => !f || g.gr === f).map(KM.games.card).join(''); };
    $('.gm-filter').onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { f = +b.dataset.n; ls('km-ix-' + k, f); draw(); } }; draw();
  }

  /* ---------- Asboblar ---------- */
  function tools(app, id) {
    const T = KM.asbob.list, t = T.find(x => x.id === id);
    app.innerHTML = head('asboblar', t ? t.t : 'Informatika asboblari', t ? t.d : 'Darsda ko\'rsatish va o\'zingiz sinab ko\'rish uchun. Hammasi shu sahifada ishlaydi.') + '<section class="band"><div class="wrap">' +
      '<div class="as-l' + (t ? ' sm' : '') + '">' + T.map(x => '<a href="#informatika-asboblar-' + x.id + '"' + (x === t ? ' class="on" aria-current="page"' : '') + '><i aria-hidden="true">' + e(x.ic) + '</i><span><b>' + x.t + '</b><small>' + x.d + '</small></span></a>').join('') + '</div><div id="asH"></div></div></section>';
    if (t) t.f($('#asH'));
  }

  /* ---------- Testlar ---------- */
  function tests(app) {
    let n = 10; app.innerHTML = head('testlar', 'Testlar', 'Bir yoki bir nechta darsdan aralash test tuzing. Savollar va javoblar har safar aralashadi.') + '<section class="band"><div class="wrap narrow"><div class="as-c" id="tsS"><h2>Test tuzish</h2><div id="tsC"></div><div class="gm-filter" id="tsN">' + [10, 20, 30].map(x => '<button type="button" class="st-tab" data-n="' + x + '">' + x + ' savol</button>').join('') + '</div><div class="acts"><button type="button" class="btn pri big" id="tsG">Testni boshlash</button>' + (staff() ? '<a class="btn big" href="#informatika-varaqlar">' + KM.ic('🖨️') + ' Qog\'ozda berish</a>' : '') + '</div><p class="msg bad-t" id="tsE" role="alert"></p><p class="muted">Bu mashq uchun: XP berilmaydi va dars natijasiga ta\'sir qilmaydi. Xato qilgan savollaringiz «Xatolar ustida ishlash»ga tushadi.</p></div><div id="tsQ"></div></div></section>';
    const sc = scope($('#tsC')), ui = () => $$('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === n)); ui();
    $('#tsN').onclick = ev => { const b = ev.target.closest('[data-n]'); if (b) { n = +b.dataset.n; ui(); } };
    $('#tsG').onclick = () => { const q = U.pick(bank(sc()), n); if (!q.length) { $('#tsE').textContent = 'Bu oraliqda savol yo\'q.'; return; } $('#tsS').hidden = true; const Q = $('#tsQ'); Q.innerHTML = '<div id="tsB"></div><div class="acts"><button type="button" class="btn" id="tsR">← Boshqa test tuzish</button></div>'; KM.quiz.box($('#tsB'), q, { key: 'mix', xp: false, log: false }); $('#tsR').onclick = () => { Q.innerHTML = ''; $('#tsS').hidden = false; }; };
  }

  /* ---------- Ish varaqlari ---------- */
  const WORDS = ['PROTSESSOR', 'MONITOR', 'PRINTER', 'SKANER', 'FAYL', 'PAPKA', 'DASTUR', 'ALGORITM', 'BRAUZER', 'SERVER', 'TARMOQ', 'PAROL', 'JADVAL', 'FORMULA', 'SLAYD', 'KLAVIATURA', 'DISK', 'BAYT', 'PIKSEL', 'ROBOT', 'SENSOR', 'KURSOR', 'VIRUS', 'ARXIV', 'KOD', 'SIKL', 'SHART'];
  const line = '<span class="wp-l"></span>', R = U.rint, one = a => a[R(0, a.length - 1)];
  const GEN = {
    test: ['Test savollari', 10, (n, s) => U.pick(bank(s), n).map(q => { const o = U.shuffle(q[1].map((_, k) => k)); return { q: e(q[0]) + '<div class="wp-o">' + o.map((k, i) => '<span><b>' + 'ABCD'[i] + ')</b> ' + e(q[1][k]) + '</span>').join('') + '</div>', a: 'ABCD'[o.indexOf(q[2])] }; })],
    sanoq: ['Sanoq sistemalari', 6, n => Array.from({ length: n }, () => { const x = R(9, 200), [a, b] = one([[10, 2], [2, 10], [10, 16], [16, 10], [10, 8]]), f = (v, k) => v.toString(k).toUpperCase(); return { q: f(x, a) + '<sub>' + a + '</sub> = ' + line + '<sub>' + b + '</sub>', a: f(x, b) }; })],
    hajm: ['Axborot hajmi', 4, n => Array.from({ length: n }, (_, i) => { if (i % 2) { const v = one([4, 8, 16, 20]), t = R(2, 15) * 2, m = v * t / 8; return { q: 'Hajmi ' + String(m).replace('.', ',') + ' MB bo\'lgan fayl ' + v + ' Mbit/s tezlikda necha soniyada yuklanadi? (1 MB = 8 Mbit) ' + line, a: t + ' s' }; } const w = one([64, 128, 256]), h = one([64, 128]), d = one([8, 16, 24]); return { q: w + ' × ' + h + ' pikselli, rang chuqurligi ' + d + ' bit bo\'lgan rasm hajmi necha KB? ' + line, a: w * h * d / 8192 + ' KB' }; })],
    mantiq: ['Rostlik jadvali', 2, n => U.pick([['A ∧ ¬B', (a, b) => a & (1 - b)], ['¬(A ∨ B)', (a, b) => 1 - (a | b)], ['¬A ∨ B', (a, b) => (1 - a) | b], ['A ∧ B ∨ ¬A', (a, b) => (a & b) | (1 - a)], ['¬(A ∧ B)', (a, b) => 1 - (a & b)]], n).map(x => { const T = [[0, 0], [0, 1], [1, 0], [1, 1]]; return { q: 'F = ' + x[0] + ' jadvalini to\'ldiring.<table class="wp-t"><tr><th>A</th>' + T.map(r => '<td>' + r[0] + '</td>').join('') + '</tr><tr><th>B</th>' + T.map(r => '<td>' + r[1] + '</td>').join('') + '</tr><tr><th>F</th>' + T.map(() => '<td></td>').join('') + '</tr></table>', a: T.map(r => x[1](...r)).join(' ') }; })],
    formula: ['Formulani nusxalash', 4, n => Array.from({ length: n }, () => { const f = one(['=A1+B1', '=B2*$C$1', '=$A2*B$1', '=SUM(A1:A4)', '=C1-$B1', '=A$2/B3']), dc = R(0, 3), dr = R(1, 5); return { q: 'D3 katakda <b>' + f + '</b> yozilgan. U ' + String.fromCharCode(68 + dc) + (3 + dr) + ' ga nusxalansa, qanday formula bo\'ladi? ' + line, a: KM.lab.shift(f, dc, dr) }; })],
    soz: ['So\'z izlash', 8, n => {
      const N = 13, W = U.pick(WORDS.filter(w => w.length <= N), Math.min(n, 14)).sort((a, b) => b.length - a.length), g = Array.from({ length: N }, () => Array(N).fill('')), ok = [];
      W.forEach(w => { for (let t = 0; t < 300; t++) { const [dx, dy] = one([[1, 0], [0, 1], [1, 1]]), x = R(0, N - 1 - dx * (w.length - 1)), y = R(0, N - 1 - dy * (w.length - 1)); if (w.split('').every((c, i) => { const v = g[y + dy * i][x + dx * i]; return !v || v === c; })) { w.split('').forEach((c, i) => { g[y + dy * i][x + dx * i] = c; }); ok.push([w, (y + 1) + '-qator, ' + (x + 1) + '-ustun ' + (dx && dy ? '↘' : dx ? '→' : '↓')]); break; } } });
      return [{ q: 'Jadvaldan so\'zlarni toping (→ ↓ ↘): <b>' + U.shuffle(ok.map(x => x[0])).join(', ') + '</b><table class="wp-w">' + g.map(r => '<tr>' + r.map(c => '<td>' + (c || one('ABDEFGIKLMNOPRSTUVXYZ'.split(''))) + '</td>').join('') + '</tr>').join('') + '</table>', a: ok.map(x => x[0] + ': ' + x[1]).join('; ') }];
    }]
  };
  function sheets(app) {
    if (!staff()) { location.replace('#informatika'); return; }
    let on = { test: 10 }, vr = 2;
    app.innerHTML = head('varaqlar', 'Ish varaqlari', 'Topshiriq turlarini tanlang: har bir variantga boshqa savollar tushadi, javoblar kaliti alohida varaqda chiqadi.') + '<section class="band"><div class="wrap"><div class="as-c wp-set"><label class="lab">Sarlavha<input class="inp" id="wpT" maxlength="80" value="Informatika: ish varaqasi"></label><div id="wpS"></div><b class="lab">Topshiriqlar</b><div class="wp-k">' +
      Object.entries(GEN).map(([k, g]) => '<label><input type="checkbox" data-k="' + k + '"' + (on[k] ? ' checked' : '') + '> <span>' + g[0] + '</span><input type="number" class="inp" min="1" max="' + (k === 'test' ? 40 : k === 'mantiq' ? 5 : 14) + '" value="' + g[1] + '" data-c="' + k + '" aria-label="' + g[0] + ' soni"></label>').join('') + '</div><b class="lab">Variantlar</b><div class="gm-filter" id="wpV"></div><div class="acts"><button type="button" class="btn pri" id="wpG">Varaqlarni tuzish</button><button type="button" class="btn" id="wpP" disabled>' + KM.ic('🖨️') + ' Chop etish yoki PDF</button></div><p class="msg bad-t" id="wpE" role="alert"></p></div></div></section><div class="wp-out" id="wpO"></div>';
    const sc = scope($('#wpS')), dv = () => { $('#wpV').innerHTML = [1, 2, 3, 4].map(n => '<button type="button" class="st-tab' + (n === vr ? ' on' : '') + '" data-v="' + n + '">' + n + ' ta</button>').join(''); }; dv();
    $('#wpV').onclick = ev => { const b = ev.target.closest('[data-v]'); if (b) { vr = +b.dataset.v; dv(); } };
    $('#wpG').onclick = () => {
      const ks = $$('[data-k]').filter(x => x.checked).map(x => x.dataset.k), s = sc(), E = $('#wpE'); E.textContent = ''; if (!ks.length) { E.textContent = 'Kamida bitta topshiriq turini tanlang.'; return; }
      if (ks.includes('test') && !bank(s).length) { E.textContent = 'Bu oraliqda test savoli yo\'q.'; return; }
      const cnt = k => { const i = $('[data-c="' + k + '"]'); return Math.max(1, Math.min(+i.max, Math.round(+i.value) || 1)); }, title = e($('#wpT').value.trim() || 'Ish varaqasi'), key = [];
      const H = v => '<header><div><b>Zafar International School</b><span>' + title + '</span></div><strong>' + v + '</strong></header>';
      const P = Array.from({ length: vr }, (_, v) => { let n = 0; const K = []; const b = ks.map(k => { const Q = GEN[k][2](cnt(k), s); return '<section><h3>' + GEN[k][0] + '</h3><ol start="' + (n + 1) + '" class="k-' + k + '">' + Q.map(q => { n++; K.push('<li><b>' + n + '.</b> ' + q.a + '</li>'); return '<li>' + q.q + '</li>'; }).join('') + '</ol></section>'; }).join(''); key.push('<h3>' + (v + 1) + '-variant</h3><ul>' + K.join('') + '</ul>'); return '<article class="wp">' + H((v + 1) + '-variant') + '<p class="wp-n">Ism, familiya: <i></i> Sinf: <i class="s"></i> Sana: <i class="s"></i></p>' + b + '</article>'; });
      $('#wpO').innerHTML = P.join('') + '<article class="wp wp-key">' + H('Javoblar kaliti') + key.join('') + '</article>'; $('#wpP').disabled = false; $('#wpO').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('#wpP').onclick = () => { try { window.print(); } catch (x) {} };
    document.body.classList.add('wp-on'); KM.onLeave(() => document.body.classList.remove('wp-on'));
  }

  function route(h, app) {
    const m = /^informatika-([a-z]+)(?:-([a-z0-9]+))?(?:-(\d+))?$/.exec(h), k = m && m[1], id = m && m[2];
    if (k === 'doska') return KM.doska.page(app);
    if (k === 'asboblar') return tools(app, id);
    if (k === 'amaliy' || k === 'boshqotirma') { if (id && KM.games.list.some(g => g.id === id && g.sec === 'informatika-' + k)) return KM.games.page(app, id, m[3] ? +m[3] : 0); return cards(app, k); }
    if (k === 'jamoa') return KM.jamoa.page(app, head('jamoa', 'Jamoaviy o\'yinlar', 'Doska yoki proyektor oldida jamoalar bilan o\'ynang. Savollar siz tanlagan darslardan olinadi.'));
    if (k === 'testlar') return tests(app);
    if (k === 'varaqlar') return sheets(app);
    KM.notFound();
  }
  KM.inflab = { route, strip, hub, bank, scope, items };
})();
