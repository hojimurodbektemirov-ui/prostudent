/* ZIS ProStudent: sahifalar, kirish va yo'naltirish (router). */
(function () {
  const st = KM.store, S = () => st.s, e = KM.esc, app = document.getElementById('app');
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const G = () => KM.grades, T = () => KM.tracks.filter(t => !t.sec), GA = () => KM.grades.concat(KM.tracks);
  /* Sinf yoki kurs: nomi va sahifasi */
  const gName = g => g.kurs ? g.t : g.n + '-sinf', gHref = g => g.sec ? '#' + (g.sec === g.n ? g.sec : g.sec + '-' + g.n) : (g.kurs ? '#kurs-' : '#sinf-') + g.n;
  let cleanup = [];
  KM.session = null;
  KM.onLeave = f => cleanup.push(f);
  /* Sekin internet: server javobi kelguncha foydalanuvchi boshqa sahifaga o'tgan bo'lsa, eski sahifa yangisining ustiga chizilmasin.
     Ishlatish: const here = KM.here(); ... await ...; if (!here()) return; */
  let visit = 0;
  KM.here = () => { const v = visit; return () => v === visit; };

  /* ---------- yordamchilar ---------- */
  const lessonsOf = g => g.lessons.map((l, i) => ({ l, i: i + 1, id: g.n + '-' + (i + 1), g }));
  const isDone = id => !!S().done[id];
  const gradeProg = g => { const n = g.lessons.length, d = lessonsOf(g).filter(x => isDone(x.id)).length; return { n, d, p: n ? d / n : 0 }; };
  const gradeDone = n => { const g = G().find(g => g.n === n); return !!g && gradeProg(g).d === g.lessons.length; };
  const unlocked = (g, i) => g.free || !S().lock || i === 1 || isDone(g.n + '-' + (i - 1));
  const total = () => G().concat(T()).reduce((a, g) => a + g.lessons.length, 0);
  const doneCount = () => Object.keys(S().done).filter(id => { const L = KM.lesson(id); return L && !L.g.sec; }).length;
  const me = () => KM.session && KM.session.user;
  const isAdmin = () => !!me() && (me().role === 'admin' || me().role === 'teacher');
  KM.isStaff = () => isAdmin(); KM.isOwner = () => !!me() && me().role === 'admin';
  /* Ustoz ham o'quvchi kabi o'rganadi: XP, kunlik mukofot, profil va do'kon. Darslar unga to'liq ochiq (isAdmin). */
  const isTeacher = () => !!me() && me().role === 'teacher';
  KM.learns = () => !!me() && (me().role === 'student' || me().role === 'teacher');
  /* Panel: admin va guruh biriktirilgan ustoz uchun. teaches yo'q bo'lsa, bazaga v21 hali o'rnatilmagan */
  const hasPanel = () => isAdmin() && !(isTeacher() && me().teaches === 0);
  const homeHash = () => KM.isOwner() ? 'admin' : 'bosh';
  const TXP = () => S().xp + ((me() && me().bonus_xp) || 0), lvl = () => KM.quiz.level(TXP()).lv;
  const groups = () => (me() && me().groups) || [];
  const hasCourse = c => isAdmin() || groups().some(g => (g.courses || []).includes(c));
  /* O'quvchining Informatika dasturi: sinfining darajasi (agar sinfga Informatika biriktirilgan bo'lsa) */
  const infGradeOf = () => { const c = groups().find(g => g.kind === 'sinf' && (g.courses || []).includes('informatika')); return c ? c.grade : null; };
  /* Dasturlash kursini qaysi darajadan boshlash: to'garak yoki sinf darajasi */
  const codeStart = () => { const gs = groups().filter(g => (g.courses || []).includes('dasturlash')); return gs.length ? Math.min(...gs.map(g => g.grade)) : 1; };
  function nextLesson() {
    const L0 = S().last && KM.lesson(S().last);
    if (L0 && L0.g.kurs && !L0.g.sec) { const x = lessonsOf(L0.g).find(x => !isDone(x.id)); if (x) return x; }
    const lg = L0 && !L0.g.kurs ? L0.g.n : codeStart();
    const order = [...G().filter(g => g.n >= lg), ...G().filter(g => g.n < lg)];
    for (const g of order) for (const x of lessonsOf(g)) if (!isDone(x.id)) return x;
    return null;
  }
  function nextHref(L) {
    if (L.i < L.g.lessons.length) return '#dars-' + L.g.n + '-' + (L.i + 1);
    if (L.g.sec) return gHref(L.g);
    if (L.g.kurs) { const ti = T().indexOf(L.g); return T()[ti + 1] ? '#kurs-' + T()[ti + 1].n : '#dasturlash'; }
    const gi = G().indexOf(L.g);
    if (G()[gi + 1]) return '#sinf-' + G()[gi + 1].n;
    return '#profil';
  }
  const ICON = {
    lock: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    book: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10c6-2 12-2 18 2v28c-6-4-12-4-18-2z" fill="currentColor" opacity=".35"/><path d="M42 10c-6-2-12-2-18 2v28c6-4 12-4 18-2z" fill="currentColor"/></svg>',
    quiz: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="8" width="36" height="32" rx="6" fill="currentColor" opacity=".35"/><path d="M14 24l7 7 14-14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    code: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="4" y="8" width="40" height="32" rx="6" fill="currentColor" opacity=".35"/><path d="M18 17l-7 7 7 7M30 17l7 7-7 7" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>'
  };
  const ring = (p, sz) => { const r = 26, C = 2 * Math.PI * r; return '<svg class="ring" viewBox="0 0 64 64" width="' + (sz || 64) + '" height="' + (sz || 64) + '" aria-hidden="true"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="7"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * p) + ' ' + C + '" transform="rotate(-90 32 32)"/></svg>'; };
  const BADGES = [
    ['1', "Birinchi qadam", "Birinchi darsni tugatish", () => doneCount() >= 1],
    ['5', "Beshta dars", "5 ta darsni tugatish", () => doneCount() >= 5],
    ['10', "O'nta dars", "10 ta darsni tugatish", () => doneCount() >= 10],
    ['R', "Robot ustasi", "1-sinf kursini tugatish", () => gradeDone(1)],
    ['H', "HTML bilimdoni", "5-sinf kursini tugatish", () => gradeDone(5)],
    ['C', "CSS rassomi", "7-sinf kursini tugatish", () => gradeDone(7)],
    ['JS', "JS sehrgari", "9-sinf kursini tugatish", () => gradeDone(9)],
    ['3', "Ijodkor", "Kod maydonida 3 ta loyiha", () => S().projects.length >= 3],
    ['∞', "Uch kun ketma-ket", "3 kun ketma-ket dars qilish", () => Math.max(S().streak.n, (me() && me().login_streak) || 0) >= 3],
    ['XP', "500 XP", "500 XP to'plash", () => TXP() >= 500],
    ['11', "Bitiruvchi", "Hamma darslarni tugatish", () => doneCount() >= total()]
  ];
  function download(name, text, type) {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (err) { return false; }
  }
  /* "ishonchingiz komilmi?" tugmasi: birinchi bosish so'raydi, ikkinchisi bajaradi */
  function confirmBtn(b, ask, fn) {
    let armed = false; const orig = b.textContent;
    b.addEventListener('click', () => {
      if (!armed) { armed = true; b.textContent = ask; b.classList.add('warn'); setTimeout(() => { armed = false; b.textContent = orig; b.classList.remove('warn'); }, 3500); return; }
      armed = false; b.textContent = orig; b.classList.remove('warn'); fn();
    });
  }
  KM.ui = { confirmBtn, download, ring, lessonsOf, ICON };

  /* ---------- Yuqori panel ---------- */
  function header() {
    const top = $('#top'), u = me();
    top.hidden = !u; if (!u) return;
    const guest = u.role === 'guest';
    const nav = guest ? [['viktorina', 'Viktorina']] : KM.isStaff()
      ? [isTeacher() && ['bosh', 'Bosh'], hasPanel() && ['admin', 'Panel'], hasPanel() && ['admin-statistika', 'Statistika'], ['informatika', 'Informatika'], ['dasturlash', 'Dasturlash'], ['ai', 'AI'], ['office', 'Office'], ['olimpiada', 'Olimpiada'], ['savodxonlik', 'Savodxonlik'], KM.cyber && ['cyber', 'Cyber bilim'], ['tezyozish', 'Tez yozish'], ['viktorina', 'Viktorina'], KM.reja && ['kundalik', 'Kundalik'], isTeacher() && KM.shop && ['dokon', 'Do\'kon']].filter(Boolean)
      : [['bosh', 'Bosh'], hasCourse('informatika') && ['informatika', 'Informatika'], hasCourse('dasturlash') && ['dasturlash', 'Dasturlash'], KM.tracks.some(t => t.sec === 'ai') && ['ai', 'AI'], KM.tracks.some(t => t.sec === 'office') && ['office', 'Office'], ['olimpiada', 'Olimpiada'], (KM.savod || KM.games && KM.games.public) && ['savodxonlik', 'Savodxonlik'], KM.cyber && ['cyber', 'Cyber bilim'], KM.typing && ['tezyozish', 'Tez yozish'], ['viktorina', 'Viktorina'], KM.reja && ['kundalik', 'Kundalik'], KM.shop && ['dokon', 'Do\'kon']].filter(Boolean);
    /* XP yangilanganda ham faol bo'lim belgisi va menyuning surilgan joyi saqlansin */
    const on = ($('#nav a.on') || { dataset: {} }).dataset.r, sx = $('#nav').scrollLeft;
    $('#nav').innerHTML = nav.map(n => '<a href="#' + n[0] + '" data-r="' + n[0] + '"' + (n[0] === on ? ' class="on"' : '') + '>' + n[1] + '</a>').join('');
    $('#nav').scrollLeft = sx;
    $('#xp').hidden = $('#streak').hidden = !KM.learns();
    $('#xp').textContent = TXP() + ' XP';
    $('#streak').textContent = S().streak.n + ' kun';
    $('#who').textContent = u.full_name.split(' ')[0];
    $('#meph').innerHTML = KM.stk.face(u);
    $('#me').href = guest ? '#viktorina' : KM.isOwner() ? '#admin' : '#profil';
    if (KM.daily) KM.daily.chip();
  }
  const chips = header;
  KM.header = header;

  /* ---------- Kirish ---------- */
  function loginView(setup) {
    $('#top').hidden = true;
    const demo = KM.api.mode === 'demo';
    app.innerHTML = '<section class="login grid-bg"><div class="login-in"><div class="login-t"><a class="logo light big" href="#kirish"><img class="logo-em" src="assets/img/zis-it-green.svg?v=1" alt="" width="120" height="120"><span>' + e(KM.config.schoolName || 'ZIS ProStudent') + '<small><span class="lf">Zafar International School · </span>IT Department</small></span></a>' +
      '<p class="pill-tag"><i></i>Informatika · Dasturlash · Viktorina</p><h1>O\'rgan. <span class="hl">Yarat.</span> G\'olib bo\'l.</h1><p class="lead">Nazariya, amaliyot va o\'yin bitta platformada. Login va parolni o\'qituvchingiz beradi.</p></div>' +
      '<div class="term"><div class="term-bar"><i></i><i></i><i></i><span>prostudent: ~/' + (setup ? 'sozlash' : 'kirish') + '</span></div><form class="term-b" id="lf" novalidate>' +
      (setup ? '<p class="cmd"><b>$</b> prostudent --birinchi-sozlash</p><p class="cmt"># Admin (o\'qituvchi) hisobini yarating</p>' +
        '<label for="fn">Ismingiz</label><input id="fn" autocomplete="name" placeholder="Masalan: Xojimurod Temirov" required>' +
        '<label for="lg">Login</label><input id="lg" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="ustoz" required>' +
        '<label for="pw">Parol (kamida 8 belgi)</label><div class="pw"><input id="pw" type="password" autocomplete="new-password" required><button type="button" class="eye" aria-label="Parolni ko\'rsatish">' + ICON.eye + '</button></div>' +
        '<button class="btn pri wide" id="go">Admin yaratish</button>'
        : '<p class="cmd"><b>$</b> prostudent --kirish</p>' +
        '<label for="lg">Login</label><input id="lg" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="ism.familiya" required>' +
        '<label for="pw">Parol</label><div class="pw"><input id="pw" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" required><button type="button" class="eye" aria-label="Parolni ko\'rsatish">' + ICON.eye + '</button></div>' +
        '<button class="btn pri wide" id="go">Kirish</button><p class="hint-s">Parolni unutdingizmi? O\'qituvchingiz bir zumda yangisini beradi.</p>') +
      (setup ? '' : '<a class="btn ghost wide gj-link" href="#viktorina">🎮 Viktorinaga PIN bilan kirish <small>login shart emas</small></a>') +
      '<p class="err" id="err" role="alert" hidden></p></form>' +
      (demo && !setup ? '<div class="demo-box"><p><b>Demo rejim.</b> Server ulanmagan: ma\'lumotlar shu brauzerda saqlanadi. Namuna hisoblar:</p><button type="button" class="demo-acc" data-l="ustoz" data-p="ustoz2026"><span>Admin</span><code>ustoz / ustoz2026</code></button><button type="button" class="demo-acc" data-l="aziza.rahimova" data-p="olma-2026"><span>O\'quvchi</span><code>aziza.rahimova / olma-2026</code></button></div>' : '') +
      '<div class="login-thm"><span class="muted">Ko\'rinish</span>' + KM.theme.seg(true) + '</div>' +
      '</div></div></section>';
    const err = $('#err'), go = $('#go');
    $('.eye').onclick = () => { const p = $('#pw'); p.type = p.type === 'password' ? 'text' : 'password'; };
    $$('.demo-acc').forEach(b => b.onclick = () => { $('#lg').value = b.dataset.l; $('#pw').value = b.dataset.p; go.click(); });
    $('#lf').onsubmit = async ev => {
      ev.preventDefault(); err.hidden = true;
      const lg = $('#lg').value.trim(), pw = $('#pw').value;
      if (!lg || !pw) { err.textContent = 'Login va parolni kiriting'; err.hidden = false; return; }
      go.disabled = true; go.textContent = setup ? 'Yaratilmoqda…' : 'Tekshirilmoqda…';
      try {
        const r = setup ? await KM.api.setupAdmin(lg, pw, $('#fn').value.trim()) : await KM.api.login(lg, pw);
        start(r.user, r.progress || {});
        /* Viktorina QR kodi orqali kelgan o'quvchi kirgach to'g'ri o'yinga tushadi */
        if (/^#viktorina-pin-\d{6}$/.test(location.hash)) { route(); return; }
        location.hash = homeHash();
        if (location.hash === '#' + homeHash()) route();
      } catch (x) { err.textContent = x.message; err.hidden = false; go.disabled = false; go.textContent = setup ? 'Admin yaratish' : 'Kirish'; }
    };
    $('#lg').focus();
  }
  /* Oxirgi kirgan foydalanuvchi qurilmada eslab qolinadi: sahifa server javobini kutmasdan darhol ochiladi */
  const ME = 'km-me';
  KM.saveMe = u => { try { localStorage.setItem(ME, JSON.stringify(u)); } catch (x) {} };
  const loadMe = () => { try { const u = JSON.parse(localStorage.getItem(ME) || 'null'); return u && u.id && u.role ? u : null; } catch (x) { return null; } };
  const dropMe = () => { try { localStorage.removeItem(ME); } catch (x) {} };
  KM.loginView = () => loginView(KM._needSetup);
  function start(user, progress, quiet, pending) {
    KM.session = { user }; KM._needSetup = false; st.bind(user, progress, pending); KM.saveMe(user); header();
    if (!quiet && KM.daily) setTimeout(() => KM.daily.claim(), 700);
  }
  KM.startSession = (u, p) => start(u, p, true);
  async function logout(to) { const back = typeof to === 'string' ? to : me() && me().role === 'guest' ? 'viktorina' : 'kirish'; await st.flush(); if (KM.jurnal) await KM.jurnal.flush(); try { await KM.api.logout(); } catch (x) {} KM.session = null; KM._adminDirty = true; st.unbind(); dropMe(); location.hash = back; route(); }
  KM.logout = logout;
  KM.refreshMe = u => { KM.session.user = Object.assign(KM.session.user, u); header(); };

  /* ---------- Bosh sahifa ---------- */
  function gcard(g) {
    const p = gradeProg(g), mins = g.lessons.reduce((a, l) => a + l.min, 0), mine = !isAdmin() && hasCourse('dasturlash') && codeStart() === g.n;
    return '<a class="gc' + (p.d === p.n ? ' full' : '') + (mine ? ' mine' : '') + '" href="#sinf-' + g.n + '"><span class="gc-n">' + g.n + '<small>-daraja</small>' + (mine ? '<em>Sizdan boshlanadi</em>' : '') + '</span><span class="gc-t">' + e(g.t) + '</span><span class="gc-m">' + g.lessons.length + ' dars · ' + mins + ' daqiqa</span><span class="bar"><b style="width:' + (p.p * 100) + '%"></b></span><span class="gc-p">' + (p.d === p.n ? 'Tugatildi ✓' : p.d + ' / ' + p.n + ' dars') + '</span></a>';
  }
  function tcard(t) {
    const p = gradeProg(t), mins = t.lessons.reduce((a, l) => a + l.min, 0);
    return '<a class="tc st-' + t.stage + (p.d === p.n ? ' full' : '') + '" href="#kurs-' + t.n + '"><span class="tc-i">' + e(t.ic || t.t.slice(0, 2)) + '</span><span class="tc-b"><b>' + e(t.t) + '</b><span class="muted">' + e(t.d) + '</span><span class="gc-m">' + t.lessons.length + (t.free ? ' loyiha' : ' dars') + ' · ' + mins + ' daqiqa</span><span class="bar"><b style="width:' + (p.p * 100) + '%"></b></span><span class="gc-p">' + (p.d === p.n ? 'Tugatildi ✓' : p.d + ' / ' + p.n) + '</span></span></a>';
  }
  const goalBar = () => { const d = S().day && S().day.d === new Date().toDateString() ? S().day.xp : 0; return '<div class="goal"><div class="goal-h"><span>Bugungi maqsad</span><b>' + Math.min(d, 50) + ' / 50 XP</b></div><div class="goal-t"><i style="width:' + Math.min(100, d * 2) + '%"></i></div>' + (d >= 50 ? '<small>Bugungi maqsad bajarildi! 🎯</small>' : '') + '</div>'; };
  /* Ustoz bosh sahifasi: davom ettirish, kunlik mukofot va hamma bo'limlar */
  function teacherHome() {
    const u = me(), L0 = S().last && KM.lesson(S().last), wrong = Object.keys(S().wrong || {}).length;
    const nx = L0 ? lessonsOf(L0.g).find(x => !isDone(x.id)) || nextLesson() : null;
    const sum = gs => gs.reduce((a, g) => { const p = gradeProg(g); return { d: a.d + p.d, n: a.n + p.n }; }, { d: 0, n: 0 }), sec = k => sum(KM.tracks.filter(t => t.sec === k));
    const cards = [
      ['office', '📊', 'Office', 'Word, Excel, PowerPoint va Access amaliyotda', sec('office')],
      ['ai', '🤖', 'Sun\'iy intellekt', 'AI bilan ishlash va dasturlash', sec('ai')],
      ['savodxonlik', '💡', 'Savodxonlik', 'Kompyuter savodxonligi amaliyotlari va o\'yinlar'],
      ['cyber', '🛡️', 'Cyber bilim', 'Kiberxavfsizlik va tarmoqlar'],
      ['tezyozish', '⌨️', 'Tez yozish', '10 barmoq bilan yozish'],
      ['informatika', '📘', 'Informatika', '2–8-sinf fan darslari', { d: Object.keys(S().inf || {}).length, n: KM.infGrades.reduce((a, g) => a + g.lessons.length, 0) }],
      ['dasturlash', '💻', 'Dasturlash', 'HTML, CSS, JavaScript va Python', { d: doneCount(), n: total() }],
      ['olimpiada', '🏅', 'Olimpiada', '5–11-sinf olimpiada tayyorlovi']
    ];
    app.innerHTML = '<section class="hero grid-bg"><div class="wrap hero-in"><div class="hero-t"><p class="pill-tag"><i></i>O\'qituvchi</p>' +
      '<h1>Salom, ' + e(u.full_name.split(' ')[0]) + '! Bugun nimani <span class="hl">o\'rganamiz?</span></h1><p class="lead">Barcha darslar sizga ochiq. Natijangizni faqat siz va maktab admini ko\'radi, o\'quvchilarga ko\'rinmaydi.</p><div class="acts">' +
      (nx ? '<a class="btn pri big" href="#dars-' + nx.id + '">Davom etish: ' + e(nx.l.t) + ' <span aria-hidden="true">→</span></a>' : '<a class="btn pri big" href="#office">Office darslarini boshlash <span aria-hidden="true">→</span></a>') +
      (hasPanel() ? '<a class="btn ghost big" href="#admin">Sinflarim paneli</a>' : '') + (wrong ? '<a class="btn ghost big" href="#takrorlash">Xatolar ustida ishlash (' + wrong + ')</a>' : '') + '</div>' +
      '<div id="dl-home">' + (KM.daily ? KM.daily.card() : '') + '</div>' + goalBar() + '</div>' +
      '<div class="hero-v"><div class="polaroid tilt-r">' + KM.stk.face(u) + '<span class="pol-cap">' + e(u.login) + '</span></div><div class="sticker-tag">' + lvl() + '-daraja<small>' + TXP() + ' XP</small></div></div></div></section>' +
      '<section class="band"><div class="wrap"><h2 class="sub0">Bo\'limlar</h2><div class="tr-grid">' + cards.map(([h, ic, t, d, p]) => '<a class="tc" href="#' + h + '"><span class="tc-i" aria-hidden="true">' + ic + '</span><span class="tc-b"><b>' + t + '</b><span class="muted">' + d + '</span>' + (p ? '<span class="bar"><b style="width:' + (p.n ? p.d / p.n * 100 : 0) + '%"></b></span><span class="gc-p">' + p.d + ' / ' + p.n + ' dars</span>' : '') + '</span></a>').join('') + '</div></div></section>';
  }
  /* O'quvchi bosh sahifasi: sinf, to'garaklar, keyingi darslar, yangi materiallar */
  function home() {
    const u = me(), first = u.full_name.split(' ')[0], ig = infGradeOf(), IG = ig && KM.infGrades.find(g => g.n === ig);
    const infNext = IG && IG.lessons.find(l => !S().inf[ig + '-' + l.n]), infDone = IG ? IG.lessons.filter(l => S().inf[ig + '-' + l.n]).length : 0;
    const nx = hasCourse('dasturlash') ? nextLesson() : null;
    app.innerHTML = '<section class="hero grid-bg"><div class="wrap hero-in"><div class="hero-t">' +
      '<p class="pill-tag"><i></i>' + (u.class_name ? e(u.class_name) + ' sinf' : 'O\'quvchi') + (groups().filter(g => g.kind === 'togarak').length ? ' · ' + groups().filter(g => g.kind === 'togarak').map(g => e(g.name)).join(', ') : '') + '</p>' +
      '<h1>Salom, ' + e(first) + '! Bugun nimani <span class="hl">o\'rganamiz?</span></h1><p class="lead">Darslar, testlar, o\'yinlar va kod yozish — hammasi shu yerda. Boshqa saytga o\'tish shart emas.</p><div class="acts">' +
      (infNext ? '<a class="btn pri big" href="#infdars-' + ig + '-' + infNext.n + '">Informatika: ' + infNext.n + '-dars <span aria-hidden="true">→</span></a>' : '') +
      (nx ? '<a class="btn ' + (infNext ? 'ghost' : 'pri') + ' big" href="#dars-' + nx.id + '">Dasturlash: ' + e(nx.l.t) + '</a>' : '') +
      (!infNext && !nx ? '<a class="btn pri big" href="#savodxonlik">Savodxonlik amaliyotlari</a>' : '') + '<a class="btn ghost big" href="#mashq">🎯 Menga mos mashq</a><a class="btn ghost big" href="#viktorina">Viktorinaga kirish (PIN)</a>' + (Object.keys(S().wrong || {}).length ? '<a class="btn ghost big" href="#takrorlash">Xatolar ustida ishlash (' + Object.keys(S().wrong).length + ')</a>' : '') + '</div>' +
      '<div id="dl-home">' + (KM.daily ? KM.daily.card() : '') + '</div>' + goalBar() + '</div>' +
      '<div class="hero-v"><div class="polaroid tilt-r">' + KM.stk.face(u) + '<span class="pol-cap">' + e(u.login) + (u.class_name ? ' · ' + e(u.class_name) : '') + '</span></div>' +
      '<div class="term"><div class="term-bar"><i></i><i></i><i></i><span>' + e(u.login) + '@prostudent: ~</span></div><div class="term-b mono"><p class="cmd"><b>$</b> prostudent --men</p><p class="cmt"># ' + e(u.full_name) + '</p>' +
      '<p><span class="k">sinf       </span>: <span class="v">"' + e(u.class_name || '—') + '"</span></p><p><span class="k">xp         </span>: <span class="v">' + TXP() + '</span> <span class="cmt">(' + lvl() + '-daraja)</span></p>' +
      (IG ? '<p><span class="k">informatika</span>: <span class="v">' + infDone + ' / ' + IG.lessons.length + '</span></p>' : '') + (hasCourse('dasturlash') ? '<p><span class="k">dasturlash </span>: <span class="v">' + doneCount() + ' / ' + total() + '</span></p>' : '') +
      '<p class="cur-l"><b>$</b> <i class="caret"></i></p></div></div>' +
      '<div class="sticker-tag">' + lvl() + '-daraja<small>' + TXP() + ' XP</small></div></div></div></section>' +
      '<section class="band"><div class="wrap"><h2 class="sub0">Mening guruhlarim</h2><div class="grp-grid">' + (groups().length ? groups().map(g => {
        const links = (g.courses || []).map(c => c === 'informatika' && g.kind === 'sinf' && KM.infGrades.some(x => x.n === g.grade) ? '<a class="btn sm" href="#inf-' + g.grade + '">Informatika</a>' : c === 'dasturlash' ? '<a class="btn sm" href="#dasturlash">Dasturlash</a>' : '').join('');
        return '<div class="grp ' + g.kind + '"><span class="grp-k">' + (g.kind === 'sinf' ? 'Sinf' : 'To\'garak') + '</span><b>' + e(g.name) + '</b><span class="muted">' + (g.kind === 'sinf' ? g.grade + '-sinf dasturi' : g.grade + '-daraja') + '</span><div class="acts">' + links + '</div></div>';
      }).join('') : '<div class="empty-s"><p>Siz hali hech qaysi sinf yoki to\'garakka biriktirilmagansiz. O\'qituvchingizga ayting.</p></div>') + '</div>' +
      KM.olymp.section() + '</div></section>';
  }
  /* Dasturlash kursi: 1–11 darajalar xaritasi */
  function codingHome() {
    const nx = nextLesson(), dc = doneCount(), tl = total();
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><p class="pill-tag"><i></i>HTML · CSS · JavaScript</p><h1>Dasturlash</h1><p class="lead">Kod shu yerda yoziladi va avtomatik tekshiriladi. ' + dc + ' / ' + tl + ' dars tugatildi.</p></div><div class="acts">' +
      (nx ? '<a class="btn pri big" href="#dars-' + nx.id + '">' + (dc ? 'Davom etish' : 'Boshlash') + ': ' + e(nx.g.kurs ? nx.g.t : nx.g.n + '-daraja') + ', ' + e(nx.l.t) + ' <span aria-hidden="true">→</span></a>' : '') + '<a class="btn ghost big" href="#maydon">Kod maydoni</a></div></div></section>' +
      (T().length ? '<section class="band tracks"><div class="wrap"><div class="stage-h"><p class="eyebrow-s">Asosiy yo\'nalish</p><h2>Kurslar va loyihalar</h2><p>Noldan boshlang: avval HTML, keyin CSS, so\'ng JavaScript. Har bir dars oddiydan murakkabga, oxirida o\'zingiz tayyor loyiha yasaysiz.</p></div><div class="tr-grid">' + T().map(tcard).join('') + '</div></div></section>' : '') +
      '<section class="band"><div class="wrap"><div class="stage-h"><p class="eyebrow-s">Sinflar bo\'yicha</p><h2>1–11-sinf dasturi</h2><p>Har sinf uchun o\'z yoshiga mos darslar.</p></div></div></section>' +
      ['boshlang', 'orta', 'yuqori'].map(k => { const gs = G().filter(g => g.stage === k); if (!gs.length) return ''; return '<section class="band stage st-' + k + '"><div class="wrap"><div class="stage-h"><p class="eyebrow-s">' + e(KM.stages[k].d.split(':')[0]) + '</p><h2>' + e(KM.stages[k].t) + '</h2><p>' + e(KM.stages[k].d.split(': ')[1] || '') + '</p></div><div class="route r' + gs.length + '">' + gs.map(gcard).join('') + '</div></div></section>'; }).join('') +
      '<section class="band how"><div class="wrap"><h2>Dars qanday o\'tadi</h2><div class="how-in">' +
      '<div class="hw"><span class="hw-i">' + ICON.book + '</span><h3>Nazariya</h3><p>Qisqa tushuntirish va rangli kod misollari. Har bir misolni bir tugma bilan kod maydonida ochish mumkin.</p></div>' +
      '<div class="hw"><span class="hw-i">' + ICON.quiz + '</span><h3>Test</h3><p>10 tacha oson savol. Javob berilishi bilan to\'g\'ri yoki noto\'g\'ri ekani va sababi ko\'rsatiladi.</p></div>' +
      '<div class="hw"><span class="hw-i">' + ICON.code + '</span><h3>Amaliyot</h3><p>Chapda kod, o\'ngda jonli natija. "Tekshirish" har bir talabni alohida tekshiradi.</p></div>' +
      '</div></div></section>';
  }

  /* ---------- Sinf sahifasi ---------- */
  function grade(n) {
    const g = GA().find(g => g.n === n); if (!g) return notFound();
    const L = g.sec ? [] : g.kurs ? T() : G(), p = gradeProg(g), gi = L.indexOf(g), pg = L[gi - 1], ng = L[gi + 1];
    app.innerHTML = '<section class="ghead grid-bg st-' + g.stage + (g.sec ? ' sec-' + g.sec : '') + '"><div class="wrap ghead-in"><div>' + (g.sec === 'office' ? '<a class="back" href="#office">← Office dasturlari</a>' : '') + (g.sec ? '<p class="pill-tag"><i></i>' + e(g.tag || '') + '</p>' : '<a class="back" href="#dasturlash">← Dasturlash</a>') + '<h1>' + (g.sec ? e(g.t) : g.kurs ? e(g.t) + ' kursi' : g.n + '-sinf: ' + e(g.t)) + '</h1><p class="lead">' + e(g.d) + '</p></div><div class="gring">' + ring(p.p, 88) + '<span><b>' + p.d + ' / ' + p.n + '</b>dars tugatildi</span></div></div></section>' +
      (g.intro ? g.intro() : '') + '<section class="band"><div class="wrap narrow">' + (g.sec ? '<h2 class="sub0">Darslar</h2>' : '') + '<ol class="path">' + lessonsOf(g).map(x => {
        const d = isDone(x.id), u = unlocked(g, x.i), q = S().quiz[x.id];
        const meta = x.l.min + ' daqiqa · ' + (x.l.prac.type === 'robot' ? "Robot o'yini" : OFF[x.l.prac.type] ? OFF[x.l.prac.type] + ' amaliyoti' : x.l.prac.type === 'lab' ? 'Interaktiv mashq' : x.l.demo ? 'Loyiha' : 'Kod yozish') + (q != null ? ' · Test: ' + q + '/' + x.l.quiz.length : '') + (d && S().done[x.id].stars ? ' · ' + '★'.repeat(S().done[x.id].stars) : '');
        return '<li class="ls ' + (d ? 'done' : u ? 'open' : 'lock') + '"><span class="ls-dot">' + (d ? '✓' : u ? x.i : ICON.lock) + '</span><div class="ls-b"><h3>' + e(x.l.t) + '</h3><p>' + meta + '</p></div>' + (u ? '<a class="btn' + (d ? '' : ' pri') + '" href="#dars-' + x.id + '">' + (d ? 'Takrorlash' : 'Boshlash') + '</a>' : '<span class="ls-lk">Avvalgi darsni tugating</span>') + '</li>';
      }).join('') + '</ol>' +
      (p.d === p.n && !isAdmin() ? '<div class="cert-cta"><div><h3>Tabriklaymiz! ' + e(g.kurs ? g.t : g.n + '-sinf') + ' kursi tugadi.</h3><p>Sertifikatni chop etish yoki PDF qilib saqlash mumkin.</p></div><a class="btn pri" href="#sertifikat-' + g.n + '">Sertifikatni ochish</a></div>' : '') +
      '<div class="gnav">' + (pg ? '<a class="btn" href="' + gHref(pg) + '">← ' + e(gName(pg)) + '</a>' : '<span></span>') + (ng ? '<a class="btn" href="' + gHref(ng) + '">' + e(gName(ng)) + ' →</a>' : '') + '</div></div></section>';
  }

  /* ---------- Dars ---------- */
  function lesson(id, step) {
    const L = KM.lesson(id); if (!L) return notFound();
    const { g, l, i } = L;
    if (!unlocked(g, i)) { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Bu dars hali yopiq</h1><p>Avval ' + e(gName(g)) + ': ' + (i - 1) + '-darsni tugating.</p><a class="btn pri" href="#dars-' + g.n + '-' + (i - 1) + '">' + (i - 1) + '-darsga o\'tish</a></div></section>'; return; }
    if (S().last !== id) { S().last = id; st.save(); }
    st.act('dars', id, step || 'nazariya');
    const steps = [['', 'Nazariya'], ['test', 'Test'], ['amaliyot', 'Amaliyot']];
    app.innerHTML = '<div class="lbar st-' + g.stage + '"><div class="lbar-in"><a class="back" href="' + gHref(g) + '">← ' + e(gName(g)) + '</a><h1 class="lt">' + i + '. ' + e(l.t) + '</h1><nav class="steps" aria-label="Dars qadamlari">' +
      steps.map((s, j) => '<a href="#dars-' + id + (s[0] ? '-' + s[0] : '') + '" data-s="' + s[0] + '" class="' + (s[0] === step ? 'on' : '') + '"' + (s[0] === step ? ' aria-current="step"' : '') + '><i>' + (j + 1) + '</i>' + s[1] + '</a>').join('') + '</nav></div></div><div id="lv"></div>';
    markSteps(id);
    const v = $('#lv');
    if (step === 'test') quiz(v, L); else if (step === 'amaliyot') practice(v, L); else theory(v, L);
  }
  function markSteps(id) {
    const ok = { '': S().quiz[id] != null || isDone(id), test: S().quiz[id] != null, amaliyot: isDone(id) };
    $$('.steps a').forEach(a => { a.classList.toggle('ok', !!ok[a.dataset.s]); a.querySelector('i').textContent = ok[a.dataset.s] ? '✓' : ['', 'test', 'amaliyot'].indexOf(a.dataset.s) + 1; });
  }
  function theory(v, L) {
    const { l, id } = L;
    v.innerHTML = '<article class="band"><div class="wrap narrow theory">' + l.theory + (l.demo ? '<div class="demo"><div class="obar"><span class="dot"></span>Tayyor namuna<small>shu loyihani o\'zingiz yasaysiz</small></div><iframe sandbox="allow-scripts allow-modals" title="Tayyor namuna"></iframe></div>' : '') + '<div class="key"><b>Asosiy fikr</b><p>' + e(l.key) + '</p></div><div class="acts end"><a class="btn pri big" href="#dars-' + id + '-test">Testga o\'tish →</a></div></div></article>';
    $$('pre.ex', v).forEach(p => {
      const c = p.querySelector('code'), lang = p.dataset.l, raw = c.textContent;
      c.innerHTML = KM.hl(raw, lang);
      const b = document.createElement('button'); b.className = 'try'; b.textContent = "Maydonda sinab ko'rish";
      b.onclick = () => {
        const c0 = lang === 'css' ? { html: '<h1>Sarlavha</h1>\n<p>Paragraf matni.</p>\n<div class="quti">Quti</div>\n', css: raw } : { [lang]: raw };
        const pr = newProject('Misol: ' + l.t, c0); location.hash = 'maydon-' + pr.id;
      };
      p.appendChild(b);
    });
    if (l.demo) { const P = l.prac; KM.run($('.demo iframe', v), Object.assign({ html: P.html || '', css: P.css || '', js: P.js || '' }, P.sol), null, () => {}); }
  }
  function quiz(v, L) {
    const { l, id } = L;
    v.innerHTML = '<div class="band"><div class="wrap narrow"><div id="cqz"></div></div></div>';
    KM.quiz.box($('#cqz', v), l.quiz.concat((KM.moreQuiz || {})[id] || []), { key: 'k' + id, title: (L.g.kurs ? L.g.t : L.g.n + '-daraja') + ': ' + l.t, href: '#dars-' + id + '-test',
      extra: '<div class="acts"><a class="btn pri" href="#dars-' + id + '-amaliyot">Amaliyotga o\'tish →</a></div>',
      onFinish: r => { const best = S().quiz[id]; S().quiz[id] = Math.max(r.first, best == null ? -1 : best); st.save(); chips(); markSteps(id); } });
  }
  function robotPrac(v, L) {
    const { l, id } = L;
    v.innerHTML = '<div class="band"><div class="wrap"><div class="rtask"><h2>Vazifa</h2><p>' + l.prac.task + '</p></div><div id="rb"></div><div id="donebox" class="donebox"></div></div></div>';
    const r = KM.robot($('#rb', v), l.prac, stars => {
      const first = !isDone(id); let xp = 0;
      if (first) { S().done[id] = { at: Date.now(), stars }; xp = 10 + stars * 5; st.addXP(xp); }
      else if (stars > (S().done[id].stars || 0)) { S().done[id].stars = stars; st.save(); }
      win($('#donebox', v), L, xp); chips(); markSteps(id);
    });
    cleanup.push(() => r.stop());
  }
  /* Interaktiv mashq (AI bo'limi): mashq o'zi tekshiradi va bajarilganda done() ni chaqiradi */
  function labPrac(v, L) {
    const { l, id } = L;
    v.innerHTML = '<div class="band"><div class="wrap narrow"><div class="rtask"><h2>Mashq</h2><p>' + l.prac.task + '</p></div><div class="lab" id="lab"></div><div id="donebox" class="donebox"></div></div></div>';
    const r = l.prac.lab($('#lab', v), () => {
      const first = !isDone(id), xp = first ? 20 : 0;
      if (first) { S().done[id] = { at: Date.now() }; st.addXP(xp); }
      win($('#donebox', v), L, xp); chips(); markSteps(id);
    }, { e, mix: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
    if (r && r.stop) cleanup.push(r.stop);
  }
  function win(box, L, xp) {
    box.innerHTML = '<div class="win" role="status"><div><b>Dars tugadi!</b>' + (xp ? '<span class="xpb">+' + xp + ' XP</span>' : '') + '</div><a class="btn pri" href="' + nextHref(L) + '">' + (L.i < L.g.lessons.length ? 'Keyingi dars →' : 'Bo\'limga qaytish') + '</a></div>';
  }
  /* ---------- Office dasturlari ---------- */
  const OFF = { sheet: 'Excel', doc: 'Word', slides: 'PowerPoint', db: 'Access' };
  function officeHub() {
    const ts = KM.tracks.filter(t => t.sec === 'office');
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap ahead-in"><div><p class="pill-tag"><i></i>Word · Excel · PowerPoint · Access</p><h1>Office dasturlari</h1><p class="lead">Kompyuterdagi rus tilidagi Office kabi: tugma va menyu nomlari, formulalar (СУММ, ЕСЛИ, ВПР…) ruscha. Har darsda nazariya, test va amaliyot bor. Amaliyotda chapda vazifa, o\'ngda dastur turadi, natija avtomatik tekshiriladi.</p></div></div></section>' +
      '<section class="band"><div class="wrap"><div class="of-grid">' + ts.map(t => { const p = gradeProg(t); return '<a class="of-card of-' + t.n + '" href="' + gHref(t) + '"><span class="of-ic">' + e(t.ic) + '</span><h2>' + e(t.t) + '</h2><p>' + e(t.d) + '</p><div class="of-pr"><i style="width:' + Math.round(p.p * 100) + '%"></i></div><small>' + p.d + ' / ' + p.n + ' dars tugatildi</small></a>'; }).join('') + '</div></div></section>';
  }
  function officePrac(v, L) {
    const { l, id } = L, p = l.prac;
    document.body.classList.add('full');
    v.innerHTML = '<div class="xws"><aside class="ws-task xws-t"><h2>Vazifa</h2><div class="task">' + p.task + '</div><h3 class="tl-h">Talablar</h3><ul class="tl">' + p.checks.map((c, k) => '<li data-k="' + k + '"><i aria-hidden="true"></i><span>' + c[0] + '</span></li>').join('') + '</ul>' +
      '<div class="acts"><button class="btn pri" id="xchk">Tekshirish</button><button class="btn" id="xrst" title="Topshiriqni boshidan boshlash">Qaytadan</button></div>' + (p.tip ? '<details class="xtip"><summary>Yordam kerakmi?</summary><div>' + p.tip + '</div></details>' : '') + '<div id="xmsg" role="status"></div><div id="donebox" class="donebox"></div></aside><section class="xapp" id="xapp"></section></div>';
    const saved = S().code[id] && S().code[id].o;
    let t = null, live = null, won = isDone(id);
    const persist = () => { clearTimeout(t); t = setTimeout(() => { S().code[id] = { o: r.state() }; st.save(); }, 800); };
    const r = KM.office[p.type]($('#xapp', v), p, saved, () => { persist(); clearTimeout(live); live = setTimeout(() => check(false), 400); });
    function check(manual) {
      const res = p.checks.map(c => { try { return !!c[1](r.api); } catch (x) { return false; } });
      $$('.tl li', v).forEach((li, k) => { li.classList.toggle('pass', res[k]); li.classList.toggle('fail', !!manual && !res[k]); });
      const n = res.filter(Boolean).length, all = n === res.length, box = $('#xmsg', v);
      if (manual) box.innerHTML = all ? '' : '<div class="lose">' + n + ' / ' + res.length + ' talab bajarildi. Qizil belgilanganlarni tuzating.</div>';
      if (all && !won) {
        won = true; clearTimeout(t); S().code[id] = { o: r.state() };
        const first = !isDone(id), xp = first ? 20 : 0;
        if (first) { S().done[id] = { at: Date.now() }; st.addXP(xp); } else st.save();
        win($('#donebox', v), L, xp); chips(); markSteps(id);
        $('#donebox', v).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      } else if (all && manual) win($('#donebox', v), L, 0);
    }
    $('#xchk', v).onclick = () => check(true);
    $('#xrst', v).onclick = () => { if (confirm('Topshiriqni boshidan boshlaysizmi? Hozirgi ish o\'chadi.')) { r.reset(); $('#xmsg', v).innerHTML = ''; } };
    check(false);
    cleanup.push(() => { clearTimeout(t); clearTimeout(live); try { S().code[id] = { o: r.state() }; st.save(); } catch (x) {} if (r.stop) r.stop(); });
  }
  function practice(v, L) {
    const { l, id } = L, p = l.prac;
    if (p.type === 'robot') return robotPrac(v, L);
    if (p.type === 'lab') return labPrac(v, L);
    if (OFF[p.type]) return officePrac(v, L);
    document.body.classList.add('full');
    const code = Object.assign({ html: p.html || '', css: p.css || '', js: p.js || '' }, S().code[id] || {});
    const tabs = p.tabs || ['html', 'css', 'js']; let tab = p.open || tabs[0];
    v.innerHTML = '<div class="ws"><aside class="ws-task"><h2>Vazifa</h2><p class="task">' + p.task + '</p><h3 class="tl-h">Talablar</h3><ul class="tl">' + p.tests.map((t, k) => '<li data-k="' + k + '"><i aria-hidden="true"></i>' + e(t[0]) + '</li>').join('') + '</ul>' +
      '<div class="acts"><button class="btn pri" id="chk">Tekshirish</button><button class="btn" id="hint">Yordam</button></div><div id="donebox" class="donebox"></div>' +
      '<div id="hintbox" class="hintbox" hidden><b>Maslahat</b><pre><code>' + e(p.hint || '') + '</code></pre></div><div id="solbox"></div>' +
      '<button class="lnk" id="rst">Kodni boshidan boshlash</button></aside>' +
      '<section class="ws-ed"><div class="tabs" role="tablist">' + tabs.map(t => '<button class="tab" role="tab" data-t="' + t + '">' + t.toUpperCase() + '</button>').join('') + '<span class="kbd">Ctrl+Enter: ishga tushirish</span></div><div class="edhost"></div></section>' +
      '<section class="ws-out"><div class="obar"><span class="dot"></span>Natija<small>yozgan zahoti yangilanadi</small></div><iframe sandbox="allow-scripts allow-modals" title="Natija"></iframe><div class="cons"><div class="cons-h"><span>Konsol</span><button class="lnk" id="clr">Tozalash</button></div><div class="logs"></div></div></section></div>';
    const fr = $('iframe', v), logs = $('.logs', v), cons = $('.cons', v);
    let timer, wait, tries = 0;
    const run = KM.jurnal.run(), clock = KM.jurnal.clock();
    const ed = KM.editor($('.edhost', v), { lang: tab, onChange: val => { code[tab] = val; S().code[id] = Object.assign({}, code); st.save(); clearTimeout(timer); timer = setTimeout(() => go(false), 450); }, onRun: () => go(false) });
    const setTab = t => { tab = t; $$('.tab', v).forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); ed.set(code[t], t); };
    function go(check) {
      logs.innerHTML = '';
      KM.run(fr, code, check ? p.tests : null, m => {
        if (m.t === 'tests') { clearTimeout(wait); result(m.a); return; }
        const d = document.createElement('div'); d.className = 'l ' + m.t; d.textContent = m.a.join(' '); logs.appendChild(d); cons.scrollTop = cons.scrollHeight;
      });
      if (check) { $$('.tl li', v).forEach(li => li.className = 'run'); clearTimeout(wait); wait = setTimeout(() => result(p.tests.map(() => false), "Kod javob bermadi. Konsoldagi xatoni tekshiring."), 4000); }
    }
    function result(a, msg) {
      const ok = a.every(Boolean), box = $('#donebox', v);
      KM.jurnal.add(Object.assign({ r: run, k: 'code', l: 'k' + id, i: id, n: ++tries, c: ok, a: a.map(x => x ? 1 : 0).join('').slice(0, 60), h: !!(S().sol || {})[id] }, clock()));
      $$('.tl li', v).forEach((li, k) => li.className = a[k] ? 'pass' : 'fail');
      if (ok) {
        const first = !isDone(id), xp = first ? ((S().sol || {})[id] ? 10 : 20) : 0;
        if (first) { S().done[id] = { at: Date.now() }; st.addXP(xp); }
        win(box, L, xp); chips(); markSteps(id);
      } else {
        S().fails[id] = (S().fails[id] || 0) + 1; st.save();
        const n = a.filter(Boolean).length;
        box.innerHTML = '<div class="lose" role="status">' + e(msg || (n + ' / ' + a.length + " talab bajarildi. Qizil belgilanganlarni tuzating.")) + '</div>';
        if (S().fails[id] >= 3) showSol();
      }
    }
    function showSol() {
      const sb = $('#solbox', v); if (sb.innerHTML || !p.sol) return;
      sb.innerHTML = '<div class="solbox"><p>Qiyin bo\'lyaptimi? Yechimni ko\'rish mumkin, lekin bu dars uchun 20 emas, 10 XP beriladi.</p><button class="btn" id="sol">Yechimni ko\'rsatish</button></div>';
      confirmBtn($('#sol', v), 'Ishonchingiz komilmi? Yana bosing', () => {
        S().sol = S().sol || {}; S().sol[id] = 1;
        Object.assign(code, p.sol); S().code[id] = Object.assign({}, code); st.save(); setTab(tab); go(false);
        sb.innerHTML = '<p class="muted">Yechim muharrirga yuklandi. Uni o\'qib chiqing, keyin "Tekshirish" ni bosing.</p>';
      });
    }
    $$('.tab', v).forEach(b => b.onclick = () => setTab(b.dataset.t));
    $('#chk', v).onclick = () => go(true);
    $('#hint', v).onclick = () => { const h = $('#hintbox', v); h.hidden = !h.hidden; };
    $('#clr', v).onclick = () => { logs.innerHTML = ''; };
    confirmBtn($('#rst', v), "Kod o'chadi. Yana bosing", () => { delete S().code[id]; st.save(); Object.assign(code, { html: p.html || '', css: p.css || '', js: p.js || '' }); setTab(tab); go(false); });
    if ((S().fails[id] || 0) >= 3) showSol();
    setTab(tab); go(false);
    if (isDone(id)) win($('#donebox', v), L, 0);
    cleanup.push(() => { clearTimeout(timer); clearTimeout(wait); });
  }

  /* ---------- Informatika (fan darslari) ---------- */
  const infDone = id => !!S().inf[id];
  /* O'qituvchi ochgan oxirgi dars raqami (null — hammasi ochiq) */
  const infOpen = n => { if (isAdmin()) return null; const c = groups().find(g => g.kind === 'sinf' && g.grade === n && (g.courses || []).includes('informatika')); return c && c.inf_open != null ? c.inf_open : null; };
  KM.infInfo = { grade: infGradeOf, open: infOpen };
  function infIndex() {
    if (!isAdmin()) { const g = infGradeOf(); if (g && KM.infGrades.some(x => x.n === g)) { location.replace('#inf-' + g); return; } }
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap"><p class="pill-tag"><i></i>Fan darslari · taqvim-mavzu rejasi asosida</p><h1>Informatika</h1><p class="lead">Har bir mavzu: nazariya, "Esda tuting", test va uyga vazifa. Darsni sinfda proyektorga "Sinfda ko\'rsatish" tugmasi bilan chiqaring.</p></div></section>' + KM.inflab.strip('') +
      '<section class="band"><div class="wrap">' + KM.inflab.hub() + '<h2 class="sub0">Sinf darslari</h2><div class="inf-grid">' + Array.from({ length: 11 }, (_, i) => i + 1).map(n => {
        const g = KM.infGrades.find(x => x.n === n);
        if (!g) return '<div class="infc off"><span class="infc-n">' + n + '<small>-sinf</small></span><span class="muted">Reja hali yuklanmagan</span></div>';
        const parts = [...new Set(g.lessons.map(l => l.part))].length;
        return '<a class="infc" href="#inf-' + n + '"><span class="infc-n">' + n + '<small>-sinf</small></span><b>' + g.lessons.length + ' dars</b><span class="muted">' + g.hours + ' soat · haftasiga ' + (g.hours > 40 ? 2 : 1) + ' soat · ' + parts + ' bo\'lim</span></a>';
      }).join('') + '</div>' + (isAdmin() ? '' : '<p class="muted" style="margin-top:18px">Sizning sinfingizga Informatika kursi hali biriktirilmagan.</p>') + '</div></section>';
  }
  function infGradePage(n) {
    const g = KM.infGrades.find(x => x.n === n); if (!g) return notFound();
    if (!isAdmin() && infGradeOf() !== n) { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Bu boshqa sinf dasturi</h1><p>Siz faqat o\'z sinfingiz darslarini ko\'ra olasiz.</p><a class="btn pri" href="#informatika">Mening darslarim</a></div></section>'; return; }
    const done = g.lessons.filter(l => infDone(n + '-' + l.n)).length;
    let html = '', lastPart = null, lastSec = null;
    g.lessons.forEach(l => {
      if (l.part !== lastPart) { if (lastPart !== null) html += '</ol>'; html += '<h2 class="part-h">' + e(l.part || 'Darslar') + '</h2>'; lastPart = l.part; lastSec = null; html += '<ol class="inf-list">'; }
      if (l.sec && l.sec !== lastSec) { html += '<li class="sec-li">' + e(l.sec) + '</li>'; lastSec = l.sec; }
      const id = n + '-' + l.n, d = infDone(id), q = S().inf[id] && S().inf[id].q, ctrl = /nazorat/i.test(l.t), proj = /loyiha/i.test(l.t), op = infOpen(n), lk = op != null && l.n > op;
      if (lk) { html += '<li class="il lock"><div class="il-a"><span class="il-n">' + ICON.lock + '</span><span class="il-b"><b>' + e(l.t) + '</b><small>O\'qituvchi bu darsni hali ochmagan</small></span><span class="il-s"></span></div></li>'; return; }
      html += '<li class="il' + (d ? ' done' : '') + '"><a href="#infdars-' + id + '"><span class="il-n">' + (d ? '✓' : l.n) + '</span><span class="il-b"><b>' + e(l.t) + (ctrl ? ' <em class="tag-c">nazorat</em>' : proj ? ' <em class="tag-p">loyiha</em>' : '') + '</b><small>' + e(l.hw) + '</small></span><span class="il-s">' + (q != null ? (m => m ? '<em class="mst m-' + m[0] + '">' + m[1] + '</em> ' : '')(KM.quiz.mastery(q, (S().inf[id] && S().inf[id].n) || l.quiz.length)) + q + '/' + ((S().inf[id] && S().inf[id].n) || l.quiz.length) : '') + '</span></a></li>';
    });
    html += '</ol>';
    app.innerHTML = '<section class="ghead grid-bg st-orta"><div class="wrap ghead-in"><div><a class="back" href="#informatika">← Informatika</a><h1>' + n + '-sinf: Informatika</h1><p class="lead">' + g.lessons.length + ' dars · ' + g.hours + ' soat. Rejadagi mavzu va uyga vazifalar asosida.</p></div><div class="gring">' + ring(done / g.lessons.length, 88) + '<span><b>' + done + ' / ' + g.lessons.length + '</b>dars o\'qildi</span></div></div></section>' + KM.inflab.strip(isAdmin() ? null : '') +
      '<section class="band"><div class="wrap narrow">' + html + '</div></section>';
  }
  function infLessonPage(id) {
    const L = KM.infLesson(id); if (!L) return notFound();
    const { g, l } = L, n = g.n;
    if (!isAdmin() && infGradeOf() !== n) { location.replace('#informatika'); return; }
    st.act('inf', id, '');
    if (infOpen(n) != null && l.n > infOpen(n)) { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Bu dars hali yopiq</h1><p>O\'qituvchingiz darsda shu mavzuga yetganda ochadi.</p><a class="btn pri" href="#inf-' + n + '">Sinf darslari</a></div></section>'; return; }
    const prev = g.lessons[L.idx - 1], next = g.lessons[L.idx + 1];
    app.innerHTML = '<div class="lbar st-orta"><div class="lbar-in"><a class="back" href="#inf-' + n + '">← ' + n + '-sinf</a><h1 class="lt">' + l.n + '. ' + e(l.t) + '</h1><div class="acts" style="margin:0"><button class="btn sm ghost" id="present">Sinfda ko\'rsatish</button></div></div></div>' +
      '<article class="band inf-art"><div class="wrap inf-lay"><div class="theory" id="th"><p class="crumb">' + e([l.part, l.sec].filter(Boolean).join(' · ')) + '</p><h2 class="th-h">' + e(l.t) + '</h2>' + (KM.md(l.md) || '<p class="muted">Bu dars uchun nazariya hali yozilmagan.</p>') + '</div>' +
      '<aside class="inf-side"><div class="hw-card"><b>Uyga vazifa</b><p>' + e(l.hw || '—') + '</p></div>' + (l.quiz.length ? '<button type="button" class="btn pri wide" onclick="document.getElementById(\'q\').scrollIntoView({behavior:\'smooth\'})">Testni yechish (' + l.quiz.length + ' savol)</button>' : '') +
      '<div class="pn">' + (prev ? '<a class="btn" href="#infdars-' + n + '-' + prev.n + '">← ' + prev.n + '-dars</a>' : '<span></span>') + (next ? '<a class="btn" href="#infdars-' + n + '-' + next.n + '">' + next.n + '-dars →</a>' : '') + '</div></aside></div></article>' +
      '<section class="band alt" id="q"><div class="wrap narrow"><h2 class="sub0">Test</h2><div id="qz"></div><div id="rd"></div></div></section>';
    $$('pre.ex', app).forEach(p => { const c = p.querySelector('code'); c.innerHTML = KM.hl(c.textContent, p.dataset.l); });
    if (KM.py) KM.py.enhance(app);
    const mark = r => {
      const cur = S().inf[id], first = !cur;
      const best = Math.max(r ? r.first : -1, cur && cur.q != null ? cur.q : -1);
      S().inf[id] = { at: (cur && cur.at) || Date.now() }; if (best >= 0) { S().inf[id].q = best; S().inf[id].n = r ? r.total : cur.n; }
      if (KM.learns() && first) st.addXP(5); else st.save();
      chips();
    };
    if (l.quiz.length) KM.quiz.box($('#qz'), l.quiz, { key: 'i' + id, title: n + '-sinf: ' + l.t, href: '#infdars-' + n + '-' + l.n, onFinish: sc => { mark(sc); $('#rd').innerHTML = '<div class="win" role="status"><div><b>Dars o\'qildi!</b></div>' + (next ? '<a class="btn pri" href="#infdars-' + n + '-' + next.n + '">Keyingi dars →</a>' : '<a class="btn pri" href="#inf-' + n + '">Sinf darslari</a>') + '</div>'; } });
    else { $('#qz').innerHTML = '<p class="muted">Bu darsda test yo\'q.</p>'; $('#rd').innerHTML = '<button class="btn pri" id="readbtn">O\'qidim</button>'; $('#readbtn').onclick = () => { mark(null); $('#rd').innerHTML = '<p class="ok-t">Belgilandi ✓</p>'; }; }
    $('#present').onclick = () => {
      document.body.classList.toggle('present');
      const on = document.body.classList.contains('present');
      $('#present').textContent = on ? 'Ko\'rsatishni tugatish' : 'Sinfda ko\'rsatish';
      try { const r = on ? document.documentElement.requestFullscreen && document.documentElement.requestFullscreen() : document.fullscreenElement && document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); } catch (x) {}
    };
    const onFs = () => { if (!document.fullscreenElement && document.body.classList.contains('present')) { document.body.classList.remove('present'); const b = $('#present'); if (b) b.textContent = 'Sinfda ko\'rsatish'; } };
    document.addEventListener('fullscreenchange', onFs);
    cleanup.push(() => { document.removeEventListener('fullscreenchange', onFs); document.body.classList.remove('present'); });
  }
  /* Umumiy test bloki: questions = [[savol, [variantlar], to'g'ri_indeks, izoh], ...] */

  /* ---------- Kod maydoni (playground) ---------- */
  const TPL = {
    bosh: { name: 'Yangi loyiha', d: "Bo'sh sahifa", html: '<h1>Salom!</h1>\n', css: 'body {\n  font-family: sans-serif;\n  padding: 16px;\n}\n', js: '' },
    karta: { name: 'Tabriknoma', d: 'HTML va CSS', html: '<div class="karta">\n  <h1>Tug\'ilgan kuning bilan!</h1>\n  <p>Senga baxt va omad tilayman.</p>\n</div>\n', css: 'body {\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #ffd84a;\n  font-family: Georgia, serif;\n}\n\n.karta {\n  background: white;\n  padding: 32px;\n  border-radius: 20px;\n  text-align: center;\n  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);\n}\n', js: '' },
    oyin: { name: "Raqamni top o'yini", d: 'JavaScript', html: '<h1>1 dan 100 gacha son o\'yladim</h1>\n<input id="t" type="number" placeholder="Taxminingiz">\n<button id="b">Tekshirish</button>\n<p id="j"></p>\n', css: 'body {\n  font-family: sans-serif;\n  padding: 24px;\n}\n\ninput, button {\n  font-size: 18px;\n  padding: 8px;\n}\n', js: 'const son = Math.floor(Math.random() * 100) + 1;\nlet urinish = 0;\n\ndocument.querySelector("#b").addEventListener("click", () => {\n  const t = Number(document.querySelector("#t").value);\n  urinish++;\n  const j = document.querySelector("#j");\n  if (t === son) j.textContent = "Topdingiz! " + urinish + " ta urinishda.";\n  else if (t < son) j.textContent = "Kattaroq son ayting";\n  else j.textContent = "Kichikroq son ayting";\n});\n' },
    canvas: { name: 'Canvas rasm', d: 'Grafika', html: '<canvas id="c" width="400" height="300"></canvas>\n', css: 'body {\n  margin: 0;\n  background: #0b1020;\n}\n\ncanvas {\n  display: block;\n  max-width: 100%;\n}\n', js: 'const c = document.querySelector("#c");\nconst ctx = c.getContext("2d");\n\nfor (let i = 0; i < 60; i++) {\n  ctx.fillStyle = "hsl(" + (i * 6) + ", 90%, 60%)";\n  ctx.beginPath();\n  ctx.arc(Math.random() * 400, Math.random() * 300, Math.random() * 30 + 5, 0, Math.PI * 2);\n  ctx.fill();\n}\n' }
  };
  function newProject(name, c) {
    const pr = { id: 'p' + Date.now().toString(36), name, html: c.html || '', css: c.css || '', js: c.js || '', t: Date.now() };
    S().projects.unshift(pr); st.save(); return pr;
  }
  /* ---------- Python maydoni ---------- */
  function pythonPage() {
    st.act('python', '', '');
    const D0 = '# Python maydoni: kod yozing va "Ishga tushirish" ni bosing (Ctrl+Enter)\nism = input("Ismingiz: ")\nprint("Salom,", ism + "!")\n\nfor i in range(1, 6):\n    print(i, "x", i, "=", i * i)\n';
    app.innerHTML = '<div class="lbar"><div class="lbar-in"><a class="back" href="#maydon">← Kod maydoni</a><h1 class="lt">Python maydoni</h1><div class="acts" style="margin:0"><button class="btn sm ghost" id="pyreset">Namunaga qaytarish</button></div></div></div><section class="band py-page"><div class="wrap" id="pyh"></div></section>';
    let t = null;
    const r = KM.py.runner($('#pyh'), S().py || D0, { id: 'm', onChange: v => { clearTimeout(t); t = setTimeout(() => { S().py = v; st.save(); }, 600); } });
    cleanup.push(() => { clearTimeout(t); S().py = r.get(); st.save(); });
    KM.ui.confirmBtn($('#pyreset'), 'Kodingiz o\'chadi. Yana bosing', () => { r.set(D0); S().py = D0; st.save(); });
  }
  function maydon() {
    const ps = S().projects;
    app.innerHTML = '<section class="band"><div class="wrap"><div class="pg-h"><h1>Kod maydoni</h1><p class="lead">Darsdan tashqari erkin ijod: o\'z sahifangiz, o\'yiningiz yoki tajribangiz. Loyihalar hisobingizda saqlanadi.</p></div>' +
      '<a class="py-card" href="#python"><span class="py-ic" aria-hidden="true">Py</span><span><b>Python maydoni</b><small>print, input, sikllar, funksiyalar: brauzerning o\'zida, hech narsa o\'rnatmasdan</small></span><span aria-hidden="true">→</span></a>' +
      '<h2 class="sub">Yangi loyiha</h2><div class="tpls">' + Object.keys(TPL).map(k => '<button class="tpl" data-k="' + k + '"><b>' + e(TPL[k].name) + '</b><span>' + e(TPL[k].d) + '</span></button>').join('') + '</div>' +
      '<h2 class="sub">Mening loyihalarim</h2>' + (ps.length ? '<div class="projs">' + ps.map(p => '<a class="proj" href="#maydon-' + p.id + '"><b>' + e(p.name) + '</b><span>' + new Date(p.t).toLocaleDateString('uz-UZ') + ' · ' + (p.html.split('\n').length + p.css.split('\n').length + p.js.split('\n').length) + ' qator</span></a>').join('') + '</div>' : '<div class="empty-s"><p>Hali loyiha yo\'q. Yuqoridagi namunalardan birini tanlang yoki darsdagi misolni "Maydonda sinab ko\'rish" tugmasi bilan oching.</p></div>') +
      '</div></section>';
    $$('.tpl').forEach(b => b.onclick = () => { const t = TPL[b.dataset.k]; location.hash = 'maydon-' + newProject(t.name, t).id; });
  }
  function maydonEd(pid) {
    st.act('maydon', pid, '');
    const pr = S().projects.find(p => p.id === pid); if (!pr) return notFound();
    document.body.classList.add('full');
    let tab = 'html';
    app.innerHTML = '<div class="ws pg"><div class="pg-bar"><a class="back" href="#maydon">← Loyihalar</a><label class="vh" for="pname">Loyiha nomi</label><input id="pname" value="' + e(pr.name) + '"><div class="acts"><button class="btn" id="dl">Yuklab olish (.html)</button><button class="btn" id="del">O\'chirish</button></div></div>' +
      '<section class="ws-ed"><div class="tabs" role="tablist">' + ['html', 'css', 'js'].map(t => '<button class="tab" role="tab" data-t="' + t + '">' + t.toUpperCase() + '</button>').join('') + '<span class="kbd">Avtomatik saqlanadi</span></div><div class="edhost"></div></section>' +
      '<section class="ws-out"><div class="obar"><span class="dot"></span>Natija<small id="saved">saqlandi</small></div><iframe sandbox="allow-scripts allow-modals" title="Natija"></iframe><div class="cons"><div class="cons-h"><span>Konsol</span><button class="lnk" id="clr">Tozalash</button></div><div class="logs"></div></div></section></div>';
    const v = app, fr = $('iframe', v), logs = $('.logs', v), cons = $('.cons', v); let timer;
    const go = () => { logs.innerHTML = ''; KM.run(fr, pr, null, m => { const d = document.createElement('div'); d.className = 'l ' + m.t; d.textContent = m.a.join(' '); logs.appendChild(d); cons.scrollTop = cons.scrollHeight; }); };
    const ed = KM.editor($('.edhost', v), { lang: tab, onChange: val => { pr[tab] = val; pr.t = Date.now(); st.save(); clearTimeout(timer); timer = setTimeout(go, 450); }, onRun: go });
    const setTab = t => { tab = t; $$('.tab', v).forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); ed.set(pr[t], t); };
    $$('.tab', v).forEach(b => b.onclick = () => setTab(b.dataset.t));
    $('#pname').oninput = ev => { pr.name = ev.target.value || 'Nomsiz loyiha'; st.save(); };
    $('#clr').onclick = () => { logs.innerHTML = ''; };
    $('#dl').onclick = () => { if (!download((pr.name || 'loyiha').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '.html', KM.page(pr), 'text/html')) $('#saved').textContent = 'yuklab bo\'lmadi'; };
    confirmBtn($('#del'), "Rostdan o'chirilsinmi? Yana bosing", () => { S().projects = S().projects.filter(p => p.id !== pid); st.save(); location.hash = 'maydon'; });
    setTab('html'); go();
    cleanup.push(() => clearTimeout(timer));
  }

  /* ---------- Profil ---------- */
  function profil() {
    const u = me(), LV = KM.quiz.level(TXP()), lv = LV.lv, dc = doneCount(), tl = total();
    app.innerHTML = '<section class="phead grid-bg"><div class="wrap phead-in"><div class="polaroid tilt-l big">' + KM.stk.face(u) + '<span class="pol-cap">' + e(u.login) + (u.class_name ? ' · ' + e(u.class_name) : '') + '</span></div><div><p class="pill-tag"><i></i>' + (u.class_name ? e(u.class_name) + ' sinf' : isTeacher() ? 'O\'qituvchi' : 'O\'quvchi') + '</p><h1>' + e(u.full_name) + '</h1><p class="lead">' + lv + '-daraja · keyingi darajaga ' + (LV.to - TXP()) + ' XP qoldi</p><div class="lvbar"><i style="width:' + Math.round((TXP() - LV.from) * 100 / (LV.to - LV.from)) + '%"></i></div><div class="acts"><button class="btn pri" id="stkbtn">Stikerlarni o\'zgartirish</button><button class="btn ghost" id="pwbtn">Parolni o\'zgartirish</button><button class="btn ghost" id="outbtn">Chiqish</button></div></div></div></section>' +
      '<section class="band" id="edsec" hidden><div class="wrap"><div class="panel"><h2>Rasmimni bezash</h2><div id="sted"></div><div class="acts"><button class="btn pri" id="stksave">Saqlash</button><button class="btn" id="stkcancel">Bekor qilish</button><span id="stkmsg" class="muted" role="status"></span></div></div></div></section>' +
      '<section class="band slim"><div class="wrap narrow"><div class="panel thm-panel"><h2>Ko\'rinish rejimi</h2><p class="muted">Ekran ranglarini o\'zingizga qulay qilib tanlang. Tanlov shu qurilmada saqlanadi.</p>' + KM.theme.seg(false) + '</div></div></section>' +
      '<section class="band" id="pwsec" hidden><div class="wrap narrow"><form class="panel" id="pwf"><h2>Parolni o\'zgartirish</h2><label class="lab" for="op">Hozirgi parol</label><input class="inp" id="op" type="password" autocomplete="current-password"><label class="lab" for="np">Yangi parol (kamida 6 belgi)</label><input class="inp" id="np" type="password" autocomplete="new-password"><div class="acts"><button class="btn pri">Saqlash</button><span id="pwmsg" role="status"></span></div></form></div></section>' +
      '<section class="band"><div class="wrap"><div class="stats4"><div class="stat2"><b>' + TXP() + '</b><span>XP</span></div><div class="stat2"><b>' + dc + ' / ' + tl + '</b><span>dars tugatildi</span></div><div class="stat2"><b>🔥 ' + (u.login_streak != null ? u.login_streak : S().streak.n) + '</b><span>kun ketma-ket' + (u.login_best ? ' · rekord ' + u.login_best : '') + '</span></div><a class="stat2 sh-stat" href="#dokon" title="XP ni jonga almashtirish"><b>❤️ ' + (u.lives || 0) + '</b><span>jon · do\'kon →</span></a><div class="stat2"><b>' + S().projects.length + '</b><span>loyiha</span></div></div>' +
      '<h2 class="sub">Nishonlar</h2><div class="badges">' + BADGES.map(b => { const got = b[3](); return '<div class="bd' + (got ? ' got' : '') + '"><span class="bd-i">' + e(b[0]) + '</span><b>' + e(b[1]) + '</b><small>' + e(b[2]) + '</small></div>'; }).join('') + '</div>' +
      '<h2 class="sub">Dasturlash darajalari</h2><div class="gp">' + G().map(g => { const p = gradeProg(g); return '<a class="gp-r st-' + g.stage + '" href="#' + (p.d === p.n && !isAdmin() ? 'sertifikat-' : 'sinf-') + g.n + '"><span class="gp-n">' + g.n + '-daraja</span><span class="bar"><b style="width:' + p.p * 100 + '%"></b></span><span class="gp-v">' + p.d + '/' + p.n + '</span><span class="gp-c">' + (p.d === p.n ? (isAdmin() ? '✓' : 'Sertifikat') : '') + '</span></a>'; }).join('') + '</div></div></section>';
    $('#outbtn').onclick = logout;
    $('#pwbtn').onclick = () => { $('#pwsec').hidden = !$('#pwsec').hidden; if (!$('#pwsec').hidden) $('#op').focus(); };
    $('#pwf').onsubmit = async ev => {
      ev.preventDefault(); const m = $('#pwmsg');
      try { await KM.api.changePassword($('#op').value, $('#np').value); m.className = 'ok-t'; m.textContent = 'Parol o\'zgartirildi.'; $('#op').value = $('#np').value = ''; }
      catch (x) { m.className = 'bad-t'; m.textContent = x.message; }
    };
    let ed = null;
    $('#stkbtn').onclick = () => { $('#edsec').hidden = false; ed = KM.stk.editor($('#sted'), { name: u.full_name, photo: u.photo, photoKind: u.photo_kind, stickers: u.stickers, photoEdit: false, avatar: u.photo_kind !== 'photo' }); $('#edsec').scrollIntoView({ behavior: 'smooth' }); };
    $('#stkcancel').onclick = () => { $('#edsec').hidden = true; };
    $('#stksave').onclick = async () => {
      const m = $('#stkmsg'); m.textContent = 'Saqlanmoqda…';
      try {
        const g = ed.get(); await KM.api.setMyStickers(g.stickers);
        const upd = { stickers: g.stickers };
        if (u.photo_kind !== 'photo' && g.photo !== u.photo) { const r = await KM.api.setMyAvatar(g.photo); upd.photo = r.photo; upd.photo_kind = r.photo_kind; }
        KM.refreshMe(upd); profil();
      } catch (x) { m.textContent = x.message; }
    };
  }

  /* ---------- O'quv dasturi (admin uchun) ---------- */
  KM.curriculum = function () {
    const sample = "KM.sinf({ n: 12, stage: 'yuqori', t: `Mavzu`, d: `Qisqa tavsif`, lessons: [\n  {\n    t: `Dars nomi`, min: 20,\n    key: `Asosiy fikr bir gapda`,\n    theory: `<p>Nazariya matni...</p>` + KM.x(`<h1>Misol</h1>`),\n    quiz: [\n      [`Savol?`, [`A javob`, `B javob`, `C javob`], 1, `Nega B to'g'ri`]\n    ],\n    prac: {\n      task: `Vazifa matni`,\n      tabs: ['html', 'css'],\n      html: `<h1>Boshlang'ich kod</h1>`,\n      tests: [\n        [`Sahifada h2 bor`, () => !!document.querySelector('h2')]\n      ],\n      hint: `Maslahat`,\n      sol: { html: `<h1>Yechim</h1><h2>...</h2>` }\n    }\n  }\n] });";
    return '<div class="panel"><h2>O\'quv dasturi</h2><p class="muted">' + G().length + ' ta sinf, ' + total() + ' ta dars, jami ' + G().reduce((a, g) => a + g.lessons.reduce((b, l) => b + l.min, 0), 0) + ' daqiqa.</p>' +
      G().map(g => '<details class="cur"><summary><b>' + g.n + '-sinf</b> ' + e(g.t) + '<span>' + g.lessons.length + ' dars</span></summary><div class="scroll"><table><thead><tr><th>Dars</th><th>Daqiqa</th><th>Amaliyot</th><th>Talablar</th></tr></thead><tbody>' + lessonsOf(g).map(x => '<tr><td><a href="#dars-' + x.id + '">' + x.i + '. ' + e(x.l.t) + '</a></td><td>' + x.l.min + '</td><td>' + (x.l.prac.type === 'robot' ? 'Robot' : (x.l.prac.tabs || ['html', 'css', 'js']).join(', ').toUpperCase()) + '</td><td>' + (x.l.prac.tests ? x.l.prac.tests.length : 1) + '</td></tr>').join('') + '</tbody></table></div></details>').join('') + '</div>' +
      '<div class="panel"><h2>Yangi dars qo\'shish</h2><p>Har bir sinf alohida faylda: <code>content/sinf-01.js</code> … <code>content/sinf-11.js</code>. Yangi dars qo\'shish uchun shu faylning <code>lessons</code> ro\'yxatiga obyekt qo\'shing.</p><pre class="ex" data-l="js"><code>' + KM.hl(sample, 'js') + '</code></pre><p class="muted">Testlar o\'quvchi sahifasi ichida bajariladi: <code>document</code>, <code>getComputedStyle</code>, o\'quvchi yozgan funksiyalar va <code>window.__logs</code>.</p></div>';
  };

  /* ---------- Sertifikat ---------- */
  /* Sertifikat: ikki dizayn. a = klassik (sinf kurslari), b = sertifikatsiya (alohida kurslar va AI). O'quvchi ikkinchisiga ham o'ta oladi. */
  function certA(D) {
    return '<div class="zc zc-a"><i class="cxa-band"></i><i class="cxa-c1"></i><i class="cxa-c2"></i><img class="cxa-wm" src="assets/img/zis-emblem.png" alt="">' +
      '<div class="cxa-in"><p class="cxa-k">ZIS ProStudent · Zafar International School</p><div class="cxa-mid">' +
      '<div class="cxa-tr"><img class="cxa-em" src="assets/img/zis-emblem.png" alt="ZIS"><h1 class="cxa-t">Sertifikat</h1><img class="cxa-hx" src="assets/img/zis-it-green.svg" alt="ZIS IT Department"></div>' +
      '<p class="cxa-u">Ushbu sertifikat</p><p class="cxa-n' + (D.name.length > 26 ? ' long' : '') + '">' + e(D.name) + '</p>' +
      '<p class="cxa-d">ga <b>' + e(D.course) + '</b> ni muvaffaqiyatli tamomlagani uchun beriladi.</p></div>' +
      '<div class="cxa-ft"><div class="zc-qr"><span class="q">' + D.qr + '</span><span><b>' + e(D.code) + '</b><small>Haqiqiylik kodi. QR kodni skanerlang yoki saytda tekshiring</small></span></div>' +
      '<div class="cxa-st"><div><b>' + e(D.s1 || D.lessons + ' dars') + '</b><small>' + e(D.s2 || 'nazariya, test, amaliyot') + '</small></div><div><b>' + D.date + '</b><small>sana</small></div></div>' +
      '<div class="zc-sg"><img src="assets/img/imzo.png" alt="Imzo"><div class="ln"></div><b>Bektemirov Xojimurod, MSc</b><small>Head of ZIS IT Department</small></div></div></div></div>';
  }
  function certB(D) {
    return '<div class="zc zc-b"><i class="cxb-diag"></i><i class="cxb-diag2"></i>' +
      '<div class="cxb-side"><img class="cxb-zis" src="assets/img/zis-logo-white.png" alt="Zafar International School"><div class="cxb-hr"></div>' +
      '<div class="cxb-it"><img src="assets/img/zis-it-green.svg" alt=""><div class="w"><b>ZIS</b><span>IT<br>Department</span></div></div>' +
      '<div class="cxb-badge"><svg viewBox="0 0 220 220"><defs><linearGradient id="zcbf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#10b981"/></linearGradient><path id="zcbp" d="M110 110m-86 0a86 86 0 1 1 172 0a86 86 0 1 1-172 0"/></defs>' +
      '<circle cx="110" cy="110" r="104" fill="none" stroke="url(#zcbf)" stroke-width="5"/><circle cx="110" cy="110" r="96" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.25)"/>' +
      '<text font-family="JetBrains Mono" font-weight="700" font-size="13" letter-spacing="4" fill="#a7f3d0"><textPath href="#zcbp">ZIS PROSTUDENT • CERTIFIED • ' + D.year + ' •</textPath></text>' +
      '<image href="assets/img/zis-it-green.svg" x="62" y="62" width="96" height="96"/></svg></div></div>' +
      '<div class="cxb-in"><p class="cxb-k">ZIS PROSTUDENT · CERTIFICATION</p><h1 class="cxb-t">Sertifikat</h1>' +
      '<p class="cxb-p">Ushbu sertifikat egasi · This certifies that</p><p class="cxb-n' + (D.name.length > 30 ? ' long' : '') + '">' + e(D.name) + '</p>' +
      '<p class="cxb-c">' + e(D.course) + ' ni muvaffaqiyatli tamomladi</p>' +
      '<div class="cxb-meta"><div><b>' + e(D.s1 || D.lessons + ' dars') + '</b>' + e(D.s2 || 'nazariya, test, amaliyot') + '</div><div><b>' + D.date + '</b>berilgan sana</div><div><b>' + e(D.code) + '</b>sertifikat ID</div></div>' +
      '<div class="cxb-bot"><div class="zc-sg"><img src="assets/img/imzo.png" alt="Imzo"><div class="ln"></div><b>Bektemirov Xojimurod, MSc</b><small>Head of ZIS IT Department</small></div>' +
      '<div class="cxb-qr">' + D.qr + '<span>' + e(D.host) + '</span></div></div></div></div>';
  }
  function cert(n) {
    const g = GA().find(g => g.n === n); if (!g) return notFound();
    const p = gradeProg(g), cn = g.kurs ? '«' + g.t + '» kursi' : g.n + '-sinf dasturlash kursi «' + g.t + '»';
    if (p.d < p.n) { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Sertifikat hali tayyor emas</h1><p>' + e(gName(g)) + ': hamma darslarni tugating, hozir ' + p.d + ' / ' + p.n + '.</p><a class="btn pri" href="' + gHref(g) + '">Darslarga qaytish</a></div></section>'; return; }
    const last = Math.max(...lessonsOf(g).map(x => S().done[x.id].at || 0)), d = new Date(last || Date.now()), z = x => String(x).padStart(2, '0');
    const D = { name: me().full_name, course: cn, lessons: g.lessons.length, date: z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear(), year: d.getFullYear(), code: '…', qr: '', host: location.host || 'prostudent.uz' };
    const issue = () => st.flush().then(() => KM.api.certIssue('kod-' + n, cn, g.lessons.length));
    certPage(D, g.kurs ? 'b' : 'a', gHref(g), () => issue().catch(x => /tugating/.test(x.message) ? new Promise(r => setTimeout(r, 4000)).then(issue) : Promise.reject(x)));
  }
  /* Sertifikat sahifasi: D — ma'lumotlar, back — orqaga havola, issue() — serverdan kod oladi */
  function certPage(D, view, back, issue) {
    document.body.classList.add('cert-page'); cleanup.push(() => document.body.classList.remove('cert-page'));
    app.innerHTML = '<section class="band cert-band"><div class="wrap"><div class="acts noprint cert-bar"><div class="cseg" role="group" aria-label="Sertifikat ko\'rinishi"><button class="btn sm" data-v="a">1-ko\'rinish</button><button class="btn sm" data-v="b">2-ko\'rinish</button></div>' +
      '<button class="btn pri" id="pr">Chop etish yoki PDF</button><a class="btn" href="' + back + '">Orqaga</a></div><div class="zc-wrap" id="zcw"></div>' +
      '<p class="muted noprint cert-tip">Chop etishda "Landshaft" (yotiq) va "Fon grafikasi" ni yoqing. PDF uchun printer o\'rniga "PDF sifatida saqlash" ni tanlang.</p></div></section>';
    const w = $('#zcw');
    const fit = () => { const c = w.firstChild; if (!c) return; const k = Math.min(1, w.clientWidth / 1123); c.style.transform = 'scale(' + k + ')'; w.style.height = Math.ceil(794 * k) + 'px'; };
    const draw = () => { w.innerHTML = view === 'a' ? certA(D) : certB(D); $$('.cert-bar [data-v]').forEach(b => b.classList.toggle('pri', b.dataset.v === view)); fit(); };
    $$('.cert-bar [data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; draw(); });
    window.addEventListener('resize', fit); cleanup.push(() => window.removeEventListener('resize', fit));
    $('#pr').onclick = () => { try { window.print(); } catch (err) {} };
    draw();
    /* Avval progress serverga yoziladi, keyin kod so'raladi */
    const here = KM.here();
    if (!isAdmin()) issue().then(c => {
      if (!c || !c.code || !here() || !$('#zcw')) return;
      const url = location.origin + location.pathname.replace(/index\.html$/, '') + '#tekshirish-' + c.code;
      D.code = c.code;
      try { const q = qrcode(0, 'M'); q.addData(url); q.make(); D.qr = q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); } catch (x) {}
      draw();
    }).catch(() => {});
  }
  KM.certPage = certPage;
  function notFound() { app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Sahifa topilmadi</h1><p>Bunday sahifa yo\'q yoki o\'chirilgan.</p><a class="btn pri" href="#bosh">Bosh sahifaga</a></div></section>'; }
  KM.notFound = notFound;

  /* ---------- Natijani tiklash (o'qituvchi va admin): shu brauzerdagi boshqa nusxalardan ---------- */
  function restorePage() {
    const line = d => {
      const n = {}, inf = Object.keys(d.inf || {}).length;
      Object.keys(d.done || {}).forEach(id => { const L = KM.lesson(id), t = L ? (L.g.sec || L.g.kurs ? L.g.t : 'Dasturlash') : 'Boshqa'; n[t] = (n[t] || 0) + 1; });
      if (inf) n.Informatika = inf;
      return (Object.keys(n).map(t => e(t) + ': ' + n[t]).join(' · ') || 'Tugatilgan dars yo\'q') + ' · ' + (+d.xp || 0) + ' XP';
    };
    const cs = st.copies();
    app.innerHTML = '<section class="band"><div class="wrap narrow"><h1>Natijani tiklash</h1><p class="lead">Bu sahifa shu brauzerda saqlanib qolgan natijalarni ko\'rsatadi.</p>' +
      '<div class="panel"><h2>Hozirgi hisobingiz</h2><p>' + line(S()) + '</p></div>' +
      (cs.length ? cs.map((c, i) => '<div class="panel"><h2>' + e(c.d.name || 'Ismsiz nusxa') + '</h2><p>' + line(c.d) + '</p><button class="btn pri" data-c="' + i + '">O\'z hisobimga qo\'shish</button></div>').join('') + '<p class="muted">Faqat o\'zingiz ishlagan nusxani qo\'shing. Hozirgi natijangiz o\'chmaydi.</p>'
        : '<div class="panel"><h2>Boshqa nusxa topilmadi</h2><p>Avval ishlagan boshqa brauzer yoki kompyuteringizda ham shu sahifani ochib ko\'ring.</p></div>') + '</div></section>';
    $$('[data-c]', app).forEach(b => b.onclick = () => {
      const c = cs[+b.dataset.c];
      if (confirm('"' + (c.d.name || 'Ismsiz nusxa') + '" natijasi sizning hisobingizga qo\'shilsinmi?') && st.absorb(c.k)) { header(); restorePage(); }
    });
  }

  /* ---------- Router ---------- */
  function route() {
    visit++; cleanup.forEach(f => { try { f(); } catch (x) { console.error(x); } }); cleanup = []; document.body.classList.remove('full');
    const h = decodeURIComponent(location.hash.slice(1)) || '', p = h.split('-');
    if (KM.robo && KM.robo.rails) KM.robo.rails(!!KM.session && !/^(ota-ona|tekshirish)-/.test(h), p[0] === 'robototexnika');
    if (/^ota-ona-[0-9a-f]{16}$/.test(h) || /^tekshirish-[0-9A-Za-z]{4,20}$/.test(h)) {
      header(); document.body.classList.toggle('public', !KM.session);
      if (p[0] === 'ota') KM.staff.parentPage(app, p[2]); else KM.staff.verifyPage(app, p[1]);
      window.scrollTo(0, 0); return;
    }
    document.body.classList.remove('public');
    if (!KM.session) { if (/^(viktorina|oyin)$/.test(p[0]) && !KM._needSetup) { KM.live.guest(app, /^viktorina-pin-\d{6}$/.test(h) ? p[2] : ''); return; } loginView(KM._needSetup); return; }
    if (me().role === 'guest' && !/^(viktorina|oyin)$/.test(p[0])) { location.hash = 'viktorina'; return; }
    if (p[0] === 'kirish') { location.hash = homeHash(); return; }
    let nav = p[0] || 'bosh';
    if (p[0] === 'admin') { if (!hasPanel()) { location.hash = 'bosh'; return; } nav = h === 'admin-statistika' ? 'admin-statistika' : 'admin'; KM.admin.route(h, app); }
    else if (p[0] === 'dasturlash') { nav = 'dasturlash'; codingHome(); }
    else if (p[0] === 'sinf') { nav = 'dasturlash'; grade(+p[1]); }
    else if (p[0] === 'kurs') { nav = 'dasturlash'; grade(p[1]); }
    else if (p[0] === 'ai') { nav = 'ai'; grade('ai'); }
    else if (p[0] === 'oyinlar') { if (h === 'oyinlar') { location.hash = 'savodxonlik'; return; } nav = 'savodxonlik'; KM.games.route(h, app); }
    else if (p[0] === 'olimpiada') { nav = 'olimpiada'; KM.olymp.route(h, app); }
    else if (p[0] === 'office') { nav = 'office'; p[1] ? grade(p[1]) : officeHub(); }
    else if (p[0] === 'dars') { const L = KM.lesson(p[1] + '-' + p[2]); nav = L && L.g.sec ? L.g.sec : 'dasturlash'; lesson(p[1] + '-' + p[2], p[3] || ''); }
    else if (p[0] === 'informatika') { nav = 'informatika'; p[1] ? KM.inflab.route(h, app) : infIndex(); }
    else if (p[0] === 'inf') { nav = 'informatika'; infGradePage(+p[1]); }
    else if (p[0] === 'infdars') { nav = 'informatika'; infLessonPage(p[1] + '-' + p[2]); }
    else if (p[0] === 'viktorina' || p[0] === 'oyin') { nav = 'viktorina'; KM.live.route(h, app); }
    else if (p[0] === 'savodxonlik' && KM.savod) { nav = 'savodxonlik'; KM.savod.route(h, app); }
    else if (p[0] === 'cyber' && KM.cyber) { nav = 'cyber'; KM.cyber.route(h, app); }
    else if (p[0] === 'tezyozish' && KM.typing) { nav = 'tezyozish'; KM.typing.route(h, app); }
    else if (p[0] === 'robototexnika' && KM.robo && KM.robo.route) { nav = 'robototexnika'; KM.robo.route(h, app); }
    else if (p[0] === 'kundalik' && KM.reja) { nav = 'kundalik'; KM.reja.route(h, app); }
    else if (p[0] === 'python') { nav = 'dasturlash'; pythonPage(); }
    else if (p[0] === 'mashq') { if (isAdmin()) { location.hash = homeHash(); return; } nav = 'bosh'; KM.mashq.page(app); }
    else if (p[0] === 'takrorlash') { nav = 'bosh'; KM.quiz.review(app); }
    else if (p[0] === 'tiklash') { if (!isAdmin()) { location.hash = 'bosh'; return; } nav = 'admin'; restorePage(); }
    else if (p[0] === 'maydon') { nav = 'maydon'; p[1] ? maydonEd(p[1]) : maydon(); }
    else if (p[0] === 'profil') { if (KM.isOwner()) { location.hash = 'admin'; return; } profil(); }
    else if (p[0] === 'dokon' && KM.shop) { if (KM.isOwner()) { location.hash = 'admin'; return; } nav = 'dokon'; KM.shop.page(app); }
    else if (p[0] === 'sertifikat' && p[1] === 'olimp') { nav = 'olimpiada'; KM.olymp.cert(+p[2]); }
    else if (p[0] === 'sertifikat') cert(/^\d+$/.test(p[1]) ? +p[1] : p[1]);
    else if (KM.isOwner()) { location.hash = 'admin'; return; }
    else { nav = 'bosh'; isTeacher() ? teacherHome() : home(); }
    header();
    $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === nav));
    app.classList.remove('pg-in'); void app.offsetWidth; app.classList.add('pg-in');
    window.scrollTo(0, 0);
    /* Tor ekranda faol bo'lim yorlig'i ko'rinib tursin */
    $$('.ix-tabs a.on, .as-l.sm a.on', app).concat($$('#nav a.on')).forEach(a => { const b = a.parentNode; b.scrollLeft += a.getBoundingClientRect().left - b.getBoundingClientRect().left - (b.clientWidth - a.offsetWidth) / 2; });
  }
  KM.route = route;
  window.addEventListener('hashchange', route);
  $('#out').onclick = logout;

  /* ---------- Ishga tushirish ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  (async function boot() {
    app.innerHTML = '<div class="splash grid-bg"><span class="caret"></span></div>';
    if (KM.api.hasToken()) {
      const cached = KM.api.mode === 'supabase' ? loadMe() : null;
      if (cached) {
        /* Darhol ochamiz, server bilan fonda tekshiramiz */
        start(cached, null, true, true); route();
        const u0 = KM.session;
        let n = 0, wait = 0, busy = false, ok = false;
        const check = () => {
          if (ok || busy || KM.session !== u0) return;
          busy = true; clearTimeout(wait);
          KM.api.me().then(r => {
            busy = false; if (KM.session !== u0) return; ok = true;
            KM.session.user = r.user; KM.saveMe(r.user);
            if (st.bind(r.user, r.progress)) route(); else header();
            if (KM.daily) KM.daily.claim();
          }, x => {
            busy = false; if (KM.session !== u0) return;
            if (x.code === 'SESSION') { ok = true; KM.api.clearToken(); dropMe(); KM.session = null; st.unbind(); location.hash = 'kirish'; route(); }
            /* Internet yo'q yoki sust: natija shu qurilmada yig'iladi, server javob bergach birlashtiriladi */
            else wait = setTimeout(check, Math.min(60000, 5000 * Math.pow(2, n++)));
          });
        };
        window.addEventListener('online', check);
        check();
        return;
      }
      try { const r = await KM.api.me(); start(r.user, r.progress); route(); return; }
      catch (x) { if (x.code === 'SESSION') { KM.api.clearToken(); dropMe(); } else return diag(x); }
    }
    if (KM.api.mode === 'supabase') {
      try { const s = await KM.api.setupStatus(); KM._needSetup = !s.has_admin; }
      catch (x) { return diag(x); }
    }
    route();
  })();
  /* Server bilan muammo bo'lsa: aniq sabab va nima qilish kerakligi */
  function diag(x) {
    const m = String(x.message || ''), st = x.status || 0;
    let why = 'Noma\'lum xato.', fix = 'Sahifani yangilang. Xato takrorlansa, quyidagi matnni o\'qituvchiga yoki dasturchiga yuboring.';
    if (x.code === 'NET') { why = 'Serverga ulanib bo\'lmadi.'; fix = 'config.js dagi supabaseUrl to\'g\'riligini tekshiring (https://....supabase.co, oxirida / siz). Internet borligini va Supabase loyihasi "Paused" holatda emasligini tekshiring.'; }
    else if (/Could not find the function|schema cache|PGRST202/i.test(m) || st === 404) { why = 'Bazada kerakli funksiyalar topilmadi.'; fix = 'Supabase → SQL Editor → supabase/schema.sql faylini to\'liq joylashtirib Run bosing. "Success" chiqishi kerak. Keyin 1 daqiqa kutib, sahifani yangilang.'; }
    /* "permission denied" kalit xatosidan oldin tekshiriladi: PostgREST ruxsat yo'qligida ham 401 qaytaradi */
    else if (/permission denied/i.test(m) || st === 403) { why = 'Bazada funksiyaga ruxsat yo\'q (kalit to\'g\'ri).'; fix = 'Yangilangan supabase/schema.sql ni SQL Editor\'da qayta Run qiling: u kerakli ruxsatlarni beradi.'; }
    else if (/api key|apikey|JWT|Invalid|No API key/i.test(m) || st === 401) { why = 'Supabase kaliti noto\'g\'ri.'; fix = 'config.js dagi supabaseKey ga Project Settings → API Keys → Publishable key ni (sb_publishable_ bilan boshlanadi) to\'liq nusxalang.'; }
    app.innerHTML = '<section class="login grid-bg"><div class="login-in"><div class="login-t"><h1>Sayt bazaga ulanmadi</h1><p class="lead"><b>' + e(why) + '</b></p><p class="lead">' + e(fix) + '</p><div class="acts"><button class="btn pri big" onclick="location.reload()">Qayta urinish</button></div></div>' +
      '<div class="term"><div class="term-bar"><i></i><i></i><i></i><span>diagnostika</span></div><div class="term-b mono"><p class="cmt"># server javobi</p><p><span class="k">holat </span>: <span class="v">' + (st || x.code || '—') + '</span></p><p><span class="k">xabar </span>: <span class="v">' + e(m.slice(0, 300)) + '</span></p><p><span class="k">server</span>: <span class="v">' + e(String(KM.config.supabaseUrl || '—')) + '</span></p><p><span class="k">kalit </span>: <span class="v">' + e(String(KM.config.supabaseKey || '—').slice(0, 18)) + '…</span></p></div></div></div></section>';
    $('#top').hidden = true;
  }
})();
