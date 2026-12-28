/* Server bilan aloqa. Ikki rejim:
   - supabase: config.js to'ldirilgan bo'lsa, supabase/schema.sql dagi km_* funksiyalarini chaqiradi
   - demo: server yo'q, xuddi shu funksiyalar brauzer xotirasida (sinab ko'rish uchun) */
(function () {
  const cfg = KM.config || {};
  const TK = 'km-token';
  const getToken = () => { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } };
  /* O'yin tokeni: bitta brauzerning ikki oynasida boshlovchi va o'quvchi bo'lsa, umumiy km-token almashib qoladi.
     Shuning uchun o'yin sahifasi o'zi ochilgan paytdagi tokenni ushlab turadi (sahifa yangilansa ham). */
  const GK = 'km-game-token'; let gameToken = '';
  const pinGame = gid => {
    gameToken = getToken();
    try { const k = JSON.parse(sessionStorage.getItem(GK) || 'null'); if (k && k.g === gid && k.t) gameToken = k.t; else sessionStorage.setItem(GK, JSON.stringify({ g: gid, t: gameToken })); } catch (e) {}
  };
  /* true: ushlangan token umumiy tokendan boshqa edi, endi umumiysi ishlatiladi */
  const unpinGame = () => { const other = !!gameToken && gameToken !== getToken(); gameToken = ''; try { sessionStorage.removeItem(GK); } catch (e) {} return other; };
  const setToken = t => { gameToken = ''; try { sessionStorage.removeItem(GK); } catch (e) {} try { t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK); } catch (e) {} };
  class ApiError extends Error { constructor(m, code) { super(m); this.code = code; } }

  /* ---------- Supabase (PostgREST RPC) ---------- */
  async function rpc(fn, args, opt) {
    const h = { 'Content-Type': 'application/json', apikey: cfg.supabaseKey };
    if (/^eyJ/.test(cfg.supabaseKey)) h.Authorization = 'Bearer ' + cfg.supabaseKey;
    const base = String(cfg.supabaseUrl).trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
    let r;
    /* Internet juda sust bo'lsa sahifa cheksiz kutib qolmasin: 25 soniyadan keyin to'xtatamiz */
    const ac = typeof AbortController === 'function' && !(opt && opt.keepalive) ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), (opt && opt.timeout) || 25000) : 0;
    try { r = await fetch(base + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args || {}), keepalive: !!(opt && opt.keepalive), signal: ac ? ac.signal : undefined }); }
    catch (e) { clearTimeout(tm); throw new ApiError(e && e.name === 'AbortError' ? "Server javob bermadi (internet sust). Birozdan keyin qayta urinib ko'ring." : "Serverga ulanib bo'lmadi. Internetni tekshiring.", 'NET'); }
    clearTimeout(tm);
    const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const m = (j && (j.message || j.msg || j.error)) || ('Server xatosi (' + r.status + ')'); const er = new ApiError(m === 'SESSION' ? 'Sessiya tugagan, qayta kiring' : m, m === 'SESSION' ? 'SESSION' : 'ERR'); er.status = r.status; throw er; }
    return j;
  }

  /* ---------- Demo (brauzer xotirasi) ---------- */
  const DK = 'kodmaktab-demo-db4';
  const uid = () => 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const now = () => new Date().toISOString();
  const WORDS = ['olma', 'anor', 'nok', 'gilos', 'uzum', 'kitob', 'qalam', 'daftar', 'robot', 'yulduz', 'quyosh', 'bulut', 'daryo', 'lola', 'burgut', 'lochin', 'sher', 'kema', 'raketa', 'sayyora', 'kompas', 'piksel', 'ekran', 'kod', 'chinor', 'bodom'];
  const genPw = () => WORDS[Math.floor(Math.random() * WORDS.length)] + '-' + String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  /* Ustozlarga osonroq: bitta so'z va 3 raqam (serverdagi km.gen_password_easy) */
  const genEasy = () => ['olma', 'anor', 'nok', 'gilos', 'uzum', 'kitob', 'qalam', 'lola', 'sher', 'gul', 'non', 'choy', 'asal', 'limon', 'banan', 'bahor'][Math.floor(Math.random() * 16)] + (100 + Math.floor(Math.random() * 900));
  function seed() {
    const G = (id, name, grade, kind, courses, about) => ({ id, name, grade, kind, courses, about: about || null, created_at: now() });
    const c = [G('c3a', '3-A', 3, 'sinf', ['informatika']), G('c5a', '5-A', 5, 'sinf', ['informatika']), G('c6b', '6-B', 6, 'sinf', ['informatika', 'dasturlash']),
      G('kweb', 'Web dasturlash', 7, 'togarak', ['dasturlash'], 'Seshanba va payshanba, 15:00 · kompyuter sinfi'), G('kscr', 'Yosh dasturchilar', 1, 'togarak', ['dasturlash'], 'Shanba, 10:00 · 2–4-sinflar uchun')];
    const done = ids => { const o = {}; ids.forEach(i => o[i] = { at: Date.now() - 864e5 }); return o; };
    const g = (n, k) => Array.from({ length: k }, (_, i) => n + '-' + (i + 1));
    const S = (name, login, cls, xp, ids, inf, st, hoursAgo) => ({ id: uid(), role: 'student', login, pw: 'olma-2026', full_name: name, class_id: cls, photo: null, photo_kind: null, stickers: st || [], progress: { xp, done: done(ids), inf: done(inf), quiz: {}, code: {}, projects: [], streak: { last: '', n: 0 }, fails: {}, last: ids.length ? ids[ids.length - 1] : '' }, xp, lessons_done: ids.length + inf.length, created_at: now(), last_seen: hoursAgo == null ? null : new Date(Date.now() - hoursAgo * 36e5).toISOString() });
    const u = [
      { id: 'admin', role: 'admin', login: 'ustoz', pw: 'ustoz2026', full_name: 'Xojimurod Temirov', class_id: null, photo: null, stickers: [], progress: {}, xp: 0, lessons_done: 0, created_at: now(), last_seen: now() },
      S('Aziza Rahimova', 'aziza.rahimova', 'c6b', 410, [...g(5, 3), ...g(6, 3), ...g(7, 3), '8-1'], g('i6', 12), [{ k: 'crown', x: .5, y: .12, s: .34, r: -8 }, { k: 'e', t: '🚀', x: .8, y: .8, s: .26, r: 12 }], 1),
      S('Sardor Aliyev', 'sardor.aliyev', 'c6b', 260, [...g(5, 3), '6-1'], g('i6', 8), [{ k: 'glasses', x: .5, y: .45, s: .62, r: 0 }], 3),
      S('Madina Yusupova', 'madina.yusupova', 'c6b', 330, [...g(5, 3), ...g(6, 2)], g('i6', 10), [{ k: 'e', t: '🌟', x: .2, y: .2, s: .24, r: -12 }], 26),
      S('Jasur Karimov', 'jasur.karimov', 'c5a', 95, [], g('i5', 9), [], 50),
      S('Laylo Nazarova', 'laylo.nazarova', 'c5a', 180, [], g('i5', 14), [{ k: 'heart', x: .82, y: .2, s: .26, r: 12 }, { k: 'alo', x: .3, y: .84, s: .34, r: -6 }], 5),
      S('Bekzod Toshmatov', 'bekzod.toshmatov', 'c5a', 60, [], g('i5', 4), [{ k: 'e', t: '😎', x: .5, y: .5, s: .5, r: 0 }], 70),
      S('Ali Valiyev', 'ali.valiyev', 'c3a', 120, [...g(1, 3), '2-1'], g('i3', 6), [{ k: 'party', x: .5, y: .1, s: .3, r: 14 }], 2),
      S('Zarina Ergasheva', 'zarina.ergasheva', 'c3a', 75, ['1-1', '1-2'], g('i3', 5), [{ k: 'e', t: '🦄', x: .2, y: .78, s: .28, r: -10 }], 8)
    ];
    u.forEach(x => { if (x.progress && x.progress.inf) { const o = {}; Object.keys(x.progress.inf).forEach(k => o[k.replace(/^i/, '')] = x.progress.inf[k]); x.progress.inf = o; } });
    const byLogin = l => u.find(x => x.login === l).id;
    const members = [['kweb', 'aziza.rahimova'], ['kweb', 'sardor.aliyev'], ['kweb', 'madina.yusupova'], ['kscr', 'ali.valiyev'], ['kscr', 'zarina.ergasheva'], ['kscr', 'laylo.nazarova']].map(([gid, l]) => ({ group_id: gid, user_id: byLogin(l) }));
    const M = (title, kind, url, body, group_ids) => ({ id: uid(), title, kind, url: url || null, body: body || null, file_id: null, group_ids, created_at: now() });
    const materials = [
      M('Typing Jungle: 10 barmoq bilan yozish', 'link', 'https://www.edclub.com/library/typing-jungle', 'Har dars boshida 10 daqiqa mashq qiling. Natijangizni daftarga yozing.', ['c3a', 'c5a']),
      M('Jungle Junior: kichiklar uchun klaviatura', 'link', 'https://www.edclub.com/library/jungle-junior', null, ['c3a', 'kscr']),
      M('Scratch: loyihalar sayti', 'link', 'https://scratch.mit.edu/projects/editor/', 'Scratch muharririda bugungi topshiriqni bajaring.', ['c5a', 'c6b', 'kscr']),
      M('To\'garak qoidalari', 'text', null, '**Har darsda:**\n- Kompyuterni ehtiyot qiling.\n- Kodni saqlab boring.\n- Savol bo\'lsa — qo\'l ko\'taring.\n\n> Uyga vazifa platformada, "Dasturlash" bo\'limida.', ['kweb', 'kscr'])
    ];
    materials.forEach((m, i) => { m.created_at = new Date(Date.now() - i * 864e5).toISOString(); });
    const quizzes = [{ id: 'qz1', owner_id: 'admin', title: 'HTML teglari', questions: [
      { q: 'Paragraf qaysi teg bilan yoziladi?', o: ['<p>', '<h1>', '<br>', '<img>'], a: 0, t: 20 },
      { q: 'Havola tegining manzil atributi?', o: ['src', 'href', 'alt'], a: 1, t: 20 },
      { q: 'Rasm tegi qaysi?', o: ['<pic>', '<image>', '<img>'], a: 2, t: 20 },
      { q: 'HTML sahifaning ko\'rinadigan qismi?', o: ['<head>', '<body>', '<title>'], a: 1, t: 10 }], created_at: now(), updated_at: now() }];
    const assignments = [{ id: 'as1', title: 'Word: "Mening maktabim" hujjati', body: 'Maktabingiz haqida 5–7 gapli matn yozing, sarlavhani qalin qiling va 1 ta rasm qo\'shing. Faylni shu yerga yuklang.', group_ids: ['c5a', 'c6b'], due_at: new Date(Date.now() + 3 * 864e5).toISOString(), max_score: 5, lesson_ref: '5-13', created_at: now() }];
    return { classes: c, users: u, members, materials, files: [], sessions: {}, quizzes, games: [], players: [], answers: [], assignments, subs: [], awards: [] };
  }
  let db;
  const dload = () => { if (db) return db; try { db = JSON.parse(localStorage.getItem(DK) || 'null'); } catch (e) {} if (!db) { db = seed(); dsave(); } return db; };
  const dsave = () => { try { localStorage.setItem(DK, JSON.stringify(db)); } catch (e) { throw new ApiError("Brauzer xotirasi to'ldi (demo rejim). Kichikroq fayl tanlang."); } };
  const fail = m => { throw new ApiError(m, m === 'SESSION' ? 'SESSION' : 'ERR'); };
  const groupsOf = u => db.classes.filter(c => c.id === u.class_id || db.members.some(m => m.group_id === c.id && m.user_id === u.id)).sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name)).map(c => ({ id: c.id, name: c.name, grade: c.grade, kind: c.kind, courses: c.courses, inf_open: c.inf_open == null ? null : c.inf_open }));
  const pub = u => { const c = dload().classes.find(c => c.id === u.class_id); return { id: u.id, role: u.role, login: u.login, full_name: u.full_name, class_id: u.class_id, class_name: c ? c.name : null, grade: c ? c.grade : null, photo: u.photo, photo_kind: u.photo_kind || null, stickers: u.stickers, xp: u.xp, bonus_xp: u.bonus_xp || 0, lessons_done: u.lessons_done, last_seen: u.last_seen, login_streak: u.login_streak || 0, login_best: u.login_best || 0, login_last: u.login_last || null, lives: u.lives || 0, teaches: u.role === 'teacher' ? myStaffGroups(u).length : null, created_at: u.created_at, groups: groupsOf(u) }; };
  /* XP do'koni va jonlar (supabase/v11_dokon.sql bilan bir xil qoidalar) */
  const SHOP_PRICE = 4000, LIFE_CAP = 15;
  const shopBal = u => Math.max(0, (u.xp || 0) + (u.bonus_xp || 0) - (u.xp_spent || 0));
  const lifeHist = (uid, n) => (db.lifelog || []).filter(x => x.user_id === uid).sort((x, y) => y.at.localeCompare(x.at) || y.id - x.id).slice(0, n)
    .map(x => ({ id: x.id, kind: x.kind, qty: x.qty, cost: x.cost, note: x.note || null, by: x.by_id ? ((db.users.find(b => b.id === x.by_id) || {}).full_name || null) : null, at: x.at }));
  const lifeLog = r => { db.lifelog = db.lifelog || []; r.id = db.lifelog.reduce((m, x) => Math.max(m, x.id), 0) + 1; r.at = now(); db.lifelog.push(r); };
  const shopJson = u => ({ xp_total: (u.xp || 0) + (u.bonus_xp || 0), xp_spent: u.xp_spent || 0, balance: shopBal(u), lives: u.lives || 0, max_lives: LIFE_CAP, life_price: SHOP_PRICE, history: lifeHist(u.id, 10) });
  const adminLives = u => ({ lives: u.lives || 0, max_lives: LIFE_CAP, xp_spent: u.xp_spent || 0, balance: shopBal(u), history: lifeHist(u.id, 50) });
  const dauth = (t, role) => { const id = dload().sessions[t], u = db.users.find(u => u.id === id); if (!u) fail('SESSION');
    if (u.role === 'guest' && role !== 'any') fail('SESSION');
    if (role === 'owner') { if (u.role !== 'admin') fail('Bu amalni faqat bosh admin bajara oladi'); }
    else if (role === 'admin') { if (u.role !== 'admin' && u.role !== 'teacher') fail("Bu amal uchun ruxsat yo'q"); if (u.role === 'teacher' && !myStaffGroups(u).length) fail('Sizga guruh biriktirilmagan. Bosh adminga ayting.'); }
    else if (role && role !== 'any' && u.role !== role) fail("Bu amal uchun ruxsat yo'q"); return u; };
  const myStaffGroups = u => u.role === 'admin' ? db.classes.map(c => c.id) : db.classes.filter(c => (c.teacher_ids || []).includes(u.id)).map(c => c.id);
  const hex = n => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
  const uniq = b => { b = (b || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 34); if (b.length < 3) b = 'oquvchi'; let c = b, n = 1; while (dload().users.some(u => u.login === c)) c = b + (++n); return c; };
  const sess = u => { const t = uid() + uid(); db.sessions[t] = u.id; u.last_seen = now(); dsave(); return t; };
  const myGroupIds = u => [u.class_id, ...db.members.filter(m => m.user_id === u.id).map(m => m.group_id)].filter(Boolean);
  const matJson = m => { const f = db.files.find(f => f.id === m.file_id); return { id: m.id, title: m.title, kind: m.kind, url: m.url, body: m.body, group_ids: m.group_ids, created_at: m.created_at, file: f ? { id: f.id, name: f.name, mime: f.mime, size: Math.round(f.data.length * 3 / 4) } : null }; };
  const groupStudents = gids => db.users.filter(u => u.role === 'student' && (gids.includes(u.class_id) || db.members.some(m => m.user_id === u.id && gids.includes(m.group_id)))).sort((x, y) => x.full_name.localeCompare(y.full_name));
  const fileMeta = s => { const f = db.files.find(f => f.id === s.file_id); return { body: s.body, link: s.link, submitted_at: s.submitted_at, score: s.score == null ? null : s.score, comment: s.comment || null, graded_at: s.graded_at || null, file: f ? { id: f.id, name: f.name, mime: f.mime, size: Math.round(f.data.length * 3 / 4) } : null }; };
  /* Jonli viktorina yordamchilari */
  const shuf = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const gset = g => g.settings || {};
  const nextTeam = (gid, n) => { const c = Array.from({ length: n }, (_, i) => db.players.filter(p => p.game_id === gid && p.team === i).length); return c.indexOf(Math.min(...c)); };
  const hostGame = a => { const u = dauth(a.p_token), g = db.games.find(g => g.id === a.p_game && g.host_id === u.id); if (!g) fail("Faqat o'yinni boshlagan odam boshqara oladi"); return g; };
  function checkQuiz(q) {
    if (!Array.isArray(q) || q.length < 1 || q.length > 40) fail("Viktorinada 1 tadan 40 tagacha savol bo'lsin");
    q.forEach(e => {
      if (!String(e.q || '').trim() || e.q.length > 300) fail("Har bir savol matni 1–300 belgi bo'lsin");
      if (!Array.isArray(e.o) || e.o.length < 2 || e.o.length > 4) fail("Har savolda 2–4 ta javob bo'lsin");
      if (e.o.some(x => !String(x).trim() || String(x).length > 120)) fail("Javob variantlari bo'sh bo'lmasin (120 belgigacha)");
      if (!(e.a >= 0 && e.a < e.o.length)) fail("Har savolda to'g'ri javobni belgilang");
      if ('m' in e && !(Number.isInteger(e.m) && e.m > 0 && e.m < 1 << e.o.length && e.m >> e.a & 1)) fail("To'g'ri javoblarni qayta belgilang");
      if ('x' in e && ![0, 1, 2].includes(e.x)) fail("Ball turi noto'g'ri");
      if ('img' in e && (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(e.img) || e.img.length > 90000)) fail("Rasm noto'g'ri yoki juda katta");
      if (![5, 10, 20, 30, 60, 90].includes(+(e.t || 20))) fail('Vaqt 5, 10, 20, 30, 60 yoki 90 soniya bo\'lsin');
    });
  }
  const rightMask = q => q.m || 1 << q.a;
  const closeQ = g => { if (g.state !== 'question') return; db.players.forEach(p => { if (p.game_id === g.id && !(p.powers.shield && p.powers.shield.q === g.q_index) && !db.answers.some(x => x.game_id === g.id && x.user_id === p.user_id && x.q_index === g.q_index)) p.streak = 0; }); g.state = 'reveal'; };
  const gc = () => { db.files = db.files.filter(f => db.materials.some(m => m.file_id === f.id) || db.subs.some(x => x.file_id === f.id)); };
  const demo = {
    km_setup_status: () => ({ has_admin: dload().users.some(u => u.role === 'admin') }),
    km_setup_admin: a => { if (dload().users.some(u => u.role === 'admin')) fail('Admin allaqachon yaratilgan'); const u = { id: uid(), role: 'admin', login: a.p_login.toLowerCase().trim(), pw: a.p_password, full_name: a.p_name || 'Admin', stickers: [], progress: {}, xp: 0, lessons_done: 0, created_at: now() }; db.users.push(u); return { token: sess(u), user: pub(u) }; },
    km_login: a => { const u = dload().users.find(u => u.login === String(a.p_login || '').toLowerCase().trim()); if (!u || u.pw !== a.p_password) return { error: "Login yoki parol noto'g'ri" }; return { token: sess(u), user: pub(u), progress: u.progress }; },
    km_logout: a => { delete dload().sessions[a.p_token]; dsave(); },
    km_me: a => { const u = dauth(a.p_token, 'any'); u.last_seen = now(); dsave(); return { user: pub(u), progress: u.progress }; },
    km_save_progress: a => { const u = dauth(a.p_token); u.progress = a.p_progress; u.xp = a.p_xp; u.lessons_done = a.p_done; u.last_seen = now(); dsave(); },
    km_log_responses: a => { dauth(a.p_token); return a.p_rows.length; },
    km_set_my_stickers: a => { const u = dauth(a.p_token); u.stickers = a.p_stickers.slice(0, 30); dsave(); },
    km_set_my_avatar: a => { const u = dauth(a.p_token); if (u.photo_kind === 'photo') fail("Rasmingizni faqat o'qituvchi o'zgartira oladi"); u.photo = a.p_photo || null; u.photo_kind = a.p_photo ? 'emoji' : null; dsave(); return pub(u); },
    km_change_password: a => { const u = dauth(a.p_token); if (u.pw !== a.p_old) fail("Eski parol noto'g'ri"); if ((a.p_new || '').length < 6) fail("Yangi parol kamida 6 belgi bo'lsin"); u.pw = a.p_new; dsave(); },
    km_admin_overview: a => { const me = dauth(a.p_token, 'admin'), mg = myStaffGroups(me); return { role: me.role, teachers: me.role === 'admin' ? db.users.filter(u => u.role === 'teacher').map(t => ({ id: t.id, full_name: t.full_name, login: t.login, last_seen: t.last_seen, group_ids: db.classes.filter(c => (c.teacher_ids || []).includes(t.id)).map(c => c.id) })) : [], classes: db.classes.filter(c => mg.includes(c.id)).slice().sort((x, y) => x.kind.localeCompare(y.kind) || x.grade - y.grade || x.name.localeCompare(y.name)).map(c => Object.assign({}, c, { count: c.kind === 'sinf' ? db.users.filter(u => u.class_id === c.id).length : db.members.filter(m => m.group_id === c.id).length, member_ids: c.kind === 'togarak' ? db.members.filter(m => m.group_id === c.id).map(m => m.user_id) : [] })), students: db.users.filter(u => u.role === 'student').sort((x, y) => x.full_name.localeCompare(y.full_name)).map(pub) }; },
    km_admin_save_group: a => {
      dauth(a.p_token, 'admin'); const d = a.p_data, name = String(d.name || '').trim(), grade = +d.grade;
      if (!name || name.length > 40 || !(grade >= 1 && grade <= 11)) fail("Nomi 1–40 belgi, daraja 1–11 bo'lsin");
      if (db.classes.some(c => c.name === name && c.id !== a.p_id)) fail('"' + name + '" nomi band');
      let c = db.classes.find(c => c.id === a.p_id); if (a.p_id && !c) fail('Guruh topilmadi');
      if (!c) { const me = dauth(a.p_token, 'admin'); c = { id: uid(), kind: d.kind === 'togarak' ? 'togarak' : 'sinf', created_at: now(), teacher_ids: me.role === 'teacher' ? [me.id] : [] }; db.classes.push(c); }
      if ('tg_chat' in d) c.tg_chat = String(d.tg_chat || '').trim() || null;
      Object.assign(c, { name, grade, courses: (d.courses || []).filter(x => x === 'informatika' || x === 'dasturlash'), about: (d.about || '').trim() || null }); if ('inf_open' in d) c.inf_open = d.inf_open === '' || d.inf_open == null ? null : +d.inf_open; dsave(); return c;
    },
    km_admin_delete_class: a => { dauth(a.p_token, 'admin'); db.classes = db.classes.filter(c => c.id !== a.p_id); db.members = db.members.filter(m => m.group_id !== a.p_id); db.users.forEach(u => { if (u.class_id === a.p_id) u.class_id = null; }); dsave(); },
    km_admin_set_members: a => { dauth(a.p_token, 'admin'); if (!db.classes.some(c => c.id === a.p_group && c.kind === 'togarak')) fail("To'garak topilmadi"); (a.p_add || []).forEach(id => { if (db.users.some(u => u.id === id && u.role === 'student') && !db.members.some(m => m.group_id === a.p_group && m.user_id === id)) db.members.push({ group_id: a.p_group, user_id: id }); }); db.members = db.members.filter(m => !(m.group_id === a.p_group && (a.p_remove || []).includes(m.user_id))); dsave(); },
    km_admin_move_students: a => { dauth(a.p_token, 'admin'); if (a.p_class && !db.classes.some(c => c.id === a.p_class && c.kind === 'sinf')) fail('Sinf topilmadi'); db.users.forEach(u => { if (a.p_ids.includes(u.id) && u.role === 'student') u.class_id = a.p_class || null; }); dsave(); },
    km_admin_create_students: a => { dauth(a.p_token, 'admin'); if (!a.p_items.length) fail("O'quvchilar ro'yxati bo'sh"); if (a.p_items.length > 60) fail("Bir martada ko'pi bilan 60 ta o'quvchi"); const out = []; a.p_items.forEach(it => { if (!String(it.full_name || '').trim()) return; const pw = genPw(); const u = { id: uid(), role: 'student', login: uniq(it.login_base || it.full_name), pw, full_name: it.full_name.trim().slice(0, 80), class_id: it.class_id || null, photo: it.photo || null, photo_kind: it.photo ? (it.photo_kind || 'photo') : null, stickers: it.stickers || [], progress: {}, xp: 0, lessons_done: 0, created_at: now(), last_seen: null }; db.users.push(u); out.push({ user: pub(u), password: pw }); }); dsave(); return out; },
    km_admin_update_student: a => { dauth(a.p_token, 'admin'); const u = db.users.find(u => u.id === a.p_id && u.role === 'student'); if (!u) fail("O'quvchi topilmadi"); const d = a.p_data; if ('login' in d) { const l = String(d.login).toLowerCase().trim(); if (!/^[a-z0-9._-]{3,40}$/.test(l)) fail('Login: 3–40 ta lotin harf, raqam, nuqta yoki chiziqcha'); if (db.users.some(x => x.login === l && x.id !== u.id)) fail('Bu login band'); u.login = l; } if ('full_name' in d) u.full_name = String(d.full_name).trim().slice(0, 80); if ('class_id' in d) u.class_id = d.class_id || null; if ('photo' in d) { u.photo = d.photo || null; u.photo_kind = u.photo ? (d.photo_kind || 'photo') : null; } if ('stickers' in d) u.stickers = d.stickers.slice(0, 30); dsave(); return pub(u); },
    km_admin_reset_passwords: a => { dauth(a.p_token, 'admin'); const out = []; db.users.filter(u => a.p_ids.includes(u.id) && u.role === 'student').sort((x, y) => x.full_name.localeCompare(y.full_name)).forEach(u => { u.pw = genPw(); Object.keys(db.sessions).forEach(t => { if (db.sessions[t] === u.id) delete db.sessions[t]; }); out.push({ user: pub(u), password: u.pw }); }); dsave(); return out; },
    km_admin_delete_student: a => { dauth(a.p_token, 'admin'); db.users = db.users.filter(u => !(u.id === a.p_id && u.role === 'student')); db.members = db.members.filter(m => m.user_id !== a.p_id); dsave(); },
    km_admin_student: a => { dauth(a.p_token, 'admin'); const u = db.users.find(u => u.id === a.p_id && u.role === 'student'); if (!u) fail("O'quvchi topilmadi");
      const att = {}; (db.attendance || []).filter(x => x.user_id === u.id).forEach(x => att[x.status] = (att[x.status] || 0) + 1);
      return { user: pub(u), progress: u.progress, parent_code: u.parent_code || null, attendance: att, awards: db.awards.filter(x => x.user_id === u.id).slice(-20).reverse() }; },
    /* ---------- v5 (demo: soddalashtirilgan) ---------- */
    km_admin_create_teacher: a => { dauth(a.p_token, 'owner'); const n = String(a.p_name || '').trim(); if (!n) fail("O'qituvchi ismini yozing"); const pw = genEasy(); const t = { id: uid(), role: 'teacher', login: uniq(a.p_login || KM.translit(n)), pw, full_name: n.slice(0, 80), class_id: null, photo: null, stickers: [], progress: {}, xp: 0, lessons_done: 0, created_at: now(), last_seen: null }; db.users.push(t); dsave(); return { user: pub(t), password: pw }; },
    km_daily_claim: a => {
      const u = dauth(a.p_token), dk = t => { const d = new Date(t + (new Date().getTimezoneOffset() + 300) * 6e4); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      const today = dk(Date.now()), cy = n => n > 0 ? ((n - 1) % 30) + 1 : 0;
      u.login_streak = u.login_streak || 0; u.lives = u.lives || 0; u.login_best = u.login_best || 0;
      if (u.role !== 'student' && u.role !== 'teacher') return { claimed: false, streak: u.login_streak, lives: u.lives, day: 0 };
      if (u.login_last === today) return { claimed: false, streak: u.login_streak, lives: u.lives, day: cy(u.login_streak), best: u.login_best };
      const gap = u.login_last ? Math.round((Date.parse(today) - Date.parse(u.login_last)) / 864e5) : null; let st, used = 0;
      if (gap === 1) st = u.login_streak + 1; else if (gap > 1 && u.login_streak > 0 && gap - 1 <= u.lives) { used = gap - 1; st = u.login_streak + 1; } else st = 1;
      const day = cy(st), xp = day * 10, life = day === 30;
      u.login_streak = st; u.login_last = today; u.login_best = Math.max(u.login_best, st); u.lives = Math.min(15, u.lives - used + (life ? 1 : 0)); u.bonus_xp = (u.bonus_xp || 0) + xp; dsave();
      return { claimed: true, day, streak: st, xp, lives: u.lives, life, used, best: u.login_best, reset: gap > 1 && !used, bonus_xp: u.bonus_xp };
    },
    km_admin_photos: a => { dauth(a.p_token, 'admin'); const o = {}; db.users.forEach(u => { if ((a.p_ids || []).includes(u.id) && u.role === 'student' && u.photo) o[u.id] = u.photo; }); return o; },
    km_admin_admins: a => { const me = dauth(a.p_token, 'owner'); return db.users.filter(u => u.role === 'admin').map(u => ({ id: u.id, full_name: u.full_name, login: u.login, last_seen: u.last_seen, created_at: u.created_at, me: u.id === me.id })); },
    km_shop_state: a => shopJson(dauth(a.p_token)),
    km_shop_buy: a => {
      const u = dauth(a.p_token), q = +a.p_qty;
      if (u.role !== 'student' && u.role !== 'teacher') fail("Do'kon faqat o'quvchilar va ustozlar uchun");
      if (a.p_item !== 'life') fail("Bunday mahsulot yo'q");
      if (!Number.isInteger(q) || q < 1 || q > LIFE_CAP) fail('Miqdor 1 dan ' + LIFE_CAP + " gacha bo'lsin");
      if ((u.lives || 0) + q > LIFE_CAP) fail("Ko'pi bilan " + LIFE_CAP + ' ta jon saqlash mumkin. Hozir sizda ' + (u.lives || 0) + ' ta jon bor');
      const cost = SHOP_PRICE * q, bal = shopBal(u);
      if (bal < cost) fail('XP yetarli emas: kerak ' + cost + ' XP, sizda ' + bal + ' XP bor');
      u.lives = (u.lives || 0) + q; u.xp_spent = (u.xp_spent || 0) + cost;
      lifeLog({ user_id: u.id, kind: 'buy', qty: q, cost, note: null, by_id: null, seen: true }); dsave();
      return Object.assign(shopJson(u), { bought: q, cost });
    },
    km_admin_lives: a => { dauth(a.p_token, 'admin'); const u = db.users.find(u => u.id === a.p_user && u.role === 'student'); if (!u) fail("O'quvchi topilmadi"); return adminLives(u); },
    km_admin_remove_lives: a => {
      const me = dauth(a.p_token, 'admin'), u = db.users.find(u => u.id === a.p_user && u.role === 'student'), n = String(a.p_note || '').trim(), q = +a.p_qty;
      if (!u) fail("O'quvchi topilmadi");
      if (n.length < 3) fail('Sababni yozing (kamida 3 ta harf)');
      if (n.length > 300) fail('Sabab 300 belgidan oshmasin');
      if (!Number.isInteger(q) || q < 1 || q > LIFE_CAP) fail('Miqdor 1 dan ' + LIFE_CAP + " gacha bo'lsin");
      if ((u.lives || 0) < q) fail("O'quvchida faqat " + (u.lives || 0) + ' ta jon bor');
      u.lives -= q; lifeLog({ user_id: u.id, kind: 'take', qty: q, cost: 0, note: n, by_id: me.id, seen: false }); dsave();
      return adminLives(u);
    },
    km_life_notices: a => { const u = dauth(a.p_token); return (db.lifelog || []).filter(x => x.user_id === u.id && x.kind === 'take' && !x.seen).sort((x, y) => x.id - y.id)
      .map(x => ({ id: x.id, qty: x.qty, note: x.note, by: (db.users.find(b => b.id === x.by_id) || {}).full_name || null, at: x.at })); },
    km_life_notices_seen: a => { const u = dauth(a.p_token), ids = a.p_ids || []; (db.lifelog || []).forEach(x => { if (x.user_id === u.id && ids.includes(x.id)) x.seen = true; }); dsave(); },
    km_admin_create_admin: a => { dauth(a.p_token, 'owner'); const n = String(a.p_name || '').trim(); if (!n) fail('Admin ismini yozing'); const l = String(a.p_login || KM.translit(n)).toLowerCase(); if (db.users.some(u => u.login === l)) fail('Bu login band'); const pw = genPw(); const t = { id: uid(), role: 'admin', login: uniq(l), pw, full_name: n.slice(0, 80), class_id: null, photo: null, stickers: [], progress: {}, xp: 0, bonus_xp: 0, lessons_done: 0, last_seen: null, created_at: now() }; db.users.push(t); dsave(); return { user: pub(t), password: pw }; },
    km_admin_pw_list: a => { dauth(a.p_token, 'owner'); const o = {}; db.users.forEach(u => { if (u.pw) o[u.id] = u.pw; }); return o; },
    km_admin_admin_password: a => { const me = dauth(a.p_token, 'owner'); if (a.p_id === me.id) fail("O'z parolingizni «Parolni o'zgartirish» orqali almashtiring"); const t = db.users.find(u => u.id === a.p_id && u.role === 'admin'); if (!t) fail('Admin topilmadi'); t.pw = genPw(); dsave(); return { user: pub(t), password: t.pw }; },
    km_admin_delete_admin: a => { const me = dauth(a.p_token, 'owner'); if (a.p_id === me.id) fail("O'zingizni o'chira olmaysiz"); db.users = db.users.filter(u => !(u.id === a.p_id && u.role === 'admin')); dsave(); },
    km_admin_set_role: a => { const me = dauth(a.p_token, 'owner'); if (a.p_id === me.id) fail("O'z rolingizni o'zgartira olmaysiz"); const t = db.users.find(u => u.id === a.p_id && (u.role === 'admin' || u.role === 'teacher')); if (!t) fail('Xodim topilmadi'); t.role = a.p_role === 'admin' ? 'admin' : 'teacher'; dsave(); },
    km_admin_teachers: a => {
      dauth(a.p_token, 'owner'); const days = Math.max(1, Math.min(60, a.p_days || 7)), since = Date.now() - days * 864e5, feed = [], n = o => Object.keys(o || {}).length;
      const teachers = db.users.filter(u => u.role === 'teacher').map(u => {
        const pr = u.progress || {}, by = {}, add = (t, l, s, at) => { if (at > since) feed.push({ u: u.id, t, l, s: s || null, at: new Date(at).toISOString() }); };
        Object.entries(pr.done || {}).forEach(([k, v]) => { const p = k.split('-')[0]; by[p] = (by[p] || 0) + 1; add('done', k, null, v.at); });
        Object.entries(pr.inf || {}).forEach(([k, v]) => add('infdone', k, null, v.at));
        (pr.acts || []).forEach(x => add('open', x.k + ':' + x.id, x.s, x.at));
        if (u.last_seen) add('seen', null, null, Date.parse(u.last_seen));
        return { id: u.id, full_name: u.full_name, login: u.login, stickers: u.stickers, photo: u.photo, photo_kind: u.photo_kind, xp: (u.xp || 0) + (u.bonus_xp || 0), last_seen: u.last_seen, streak: u.login_streak || 0, best: u.login_best || 0, login_last: u.login_last || null, lives: u.lives || 0, by, inf: n(pr.inf), cyber: n(pr.cyber), typing: n((pr.typing || {}).done) };
      });
      feed.sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
      return { days, now: now(), teachers, feed: feed.slice(0, 600) };
    },
    km_admin_activity: a => {
      const me = dauth(a.p_token, 'admin'), days = Math.max(1, Math.min(60, a.p_days || 7)), now = Date.now(), since = now - days * 864e5;
      const ss = me.role === 'admin' ? db.users.filter(u => u.role === 'student') : groupStudents(myStaffGroups(me));
      /* Demo: vaqt yozilmagan bo'lsa, o'quvchi oxirgi kirgan vaqt atrofida barqaror namunaviy vaqt */
      const rnd = seed => { let x = 0; for (const ch of seed) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296); };
      const feed = [], iso = t => new Date(t).toISOString();
      const students = ss.map(u => {
        const pr = u.progress || {}, ls = u.last_seen ? Date.parse(u.last_seen) : null, r = rnd(u.id), base = ls || now - 20 * 864e5;
        let done = 0;
        Object.entries(pr.done || {}).forEach(([k, v]) => { const t = (v && v.at) || base - Math.floor(r() * 5 * 864e5); if (t > since) { feed.push({ u: u.id, t: 'done', l: k, s: null, at: iso(t) }); done++; } });
        Object.entries(pr.inf || {}).forEach(([k, v]) => { const t = (v && v.at) || base - Math.floor(r() * 6 * 864e5); if (t > since) feed.push({ u: u.id, t: 'infdone', l: k, s: null, at: iso(t) }); });
        (Array.isArray(pr.acts) ? pr.acts : []).forEach(x => { if (x && x.at > since && x.at < now + 36e5) feed.push({ u: u.id, t: 'open', l: x.k + ':' + x.id, s: x.s || null, at: iso(x.at) }); });
        if (!(pr.acts || []).length && ls) { const pick = ['dars:excel-' + (1 + Math.floor(r() * 12)), 'oyin:robot', 'dars:' + (pr.last || '6-1'), 'inf:7-' + (1 + Math.floor(r() * 9))][Math.floor(r() * 4)]; feed.push({ u: u.id, t: 'open', l: pick, s: pick.startsWith('dars') ? 'amaliyot' : '2', at: iso(ls - Math.floor(r() * 30) * 6e4) }); }
        db.subs.filter(x => x.user_id === u.id && x.submitted_at && Date.parse(x.submitted_at) > since).forEach(x => { const as = db.assignments.find(y => y.id === x.assignment_id); feed.push({ u: u.id, t: 'sub', l: as ? as.title : 'Topshiriq', s: null, at: x.submitted_at }); });
        db.players.filter(x => x.user_id === u.id && Date.parse(x.joined_at) > since).forEach(x => { const g = db.games.find(y => y.id === x.game_id); feed.push({ u: u.id, t: 'vik', l: g ? g.title : 'Viktorina', s: String(x.score || 0), at: x.joined_at }); });
        if (ls && ls > since) feed.push({ u: u.id, t: 'seen', l: null, s: null, at: u.last_seen });
        return { id: u.id, n: u.full_name, cid: u.class_id, ls: u.last_seen, st: u.login_streak || 0, done };
      });
      feed.sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
      return { days, now: iso(now), students, feed: feed.slice(0, 600) };
    },
    km_admin_stats: a => {
      const me = dauth(a.p_token, 'admin'), days = Math.max(7, Math.min(90, a.p_days || 30)), since = Date.now() - days * 864e5;
      const ss = me.role === 'admin' ? db.users.filter(u => u.role === 'student') : groupStudents(myStaffGroups(me));
      const dkey = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      /* Demo: progress bo'sh bo'lsa, grafiklar bo'sh qolmasligi uchun barqaror namunaviy faollik */
      const rnd = seed => { let x = 0; for (const ch of seed) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296); };
      const PFX = ['5', '6', '7', 'html', 'css', 'js', 'excel', 'word', 'ppt', 'access', 'ai'];
      const daily = {}, active = {}, add = (t, p, id) => { if (t < since) return; const k = dkey(t); daily[k + '|' + p] = (daily[k + '|' + p] || 0) + 1; (active[k] = active[k] || new Set()).add(id); };
      const students = ss.map(u => {
        const pr = u.progress || {}, by = {}; let inf = 0;
        Object.entries(pr.done || {}).forEach(([k, v]) => { const p = k.split('-')[0]; by[p] = (by[p] || 0) + 1; add((v && v.at) || Date.now(), p, u.id); });
        Object.entries(pr.inf || {}).forEach(([k, v]) => { inf++; add((v && v.at) || Date.now(), 'inf', u.id); });
        if (!Object.keys(by).length && !inf) {
          const r = rnd(u.id), n = Math.floor(r() * 14);
          for (let i = 0; i < n; i++) { const p = PFX[Math.floor(r() * PFX.length)]; by[p] = (by[p] || 0) + 1; add(Date.now() - Math.floor(r() * days) * 864e5, p, u.id); }
          inf = Math.floor(r() * 12); for (let i = 0; i < inf; i++) add(Date.now() - Math.floor(r() * days) * 864e5, 'inf', u.id);
        }
        const subs = db.subs.filter(x => x.user_id === u.id), graded = subs.filter(x => x.score != null);
        return { id: u.id, n: u.full_name, cid: u.class_id, xp: (u.xp || 0) + (u.bonus_xp || 0), ls: u.last_seen, by, inf, vk: db.players.filter(x => x.user_id === u.id).reduce((t, x) => t + (x.score || 0), 0), gb: (() => { const o = {}, G = pr.games || {}; Object.keys(G).forEach(k => { o[k] = Object.values(G[k] || {}).reduce((t, v) => t + Math.min(3, +v || 0), 0); }); if (!Object.keys(o).length) { const r = rnd(u.id + 'g'); ['robot', 'binar', 'xotira', 'klav', 'mantiq', 'xavf', 'sanoq', 'bug'].forEach(k => { if (r() < .6) o[k] = Math.floor(r() * 13); }); } return o; })(), sub: subs.length, pct: graded.length ? Math.round(graded.reduce((t, x) => { const as = db.assignments.find(y => y.id === x.assignment_id); return t + x.score * 100 / ((as && as.max_score) || 5); }, 0) / graded.length) : null };
      });
      return { days, students, daily: Object.entries(daily).map(([k, n]) => { const [d, p] = k.split('|'); return { d, p, n }; }), active: Object.entries(active).map(([d, set]) => ({ d, u: set.size })) };
    },
    km_admin_teacher_password: a => { dauth(a.p_token, 'owner'); const t = db.users.find(u => u.id === a.p_id && u.role === 'teacher'); if (!t) fail("O'qituvchi topilmadi"); t.pw = genEasy(); dsave(); return { user: pub(t), password: t.pw }; },
    km_admin_delete_teacher: a => { dauth(a.p_token, 'owner'); db.classes.forEach(c => c.teacher_ids = (c.teacher_ids || []).filter(x => x !== a.p_id)); db.users = db.users.filter(u => !(u.id === a.p_id && u.role === 'teacher')); dsave(); },
    km_admin_set_teacher_groups: a => { dauth(a.p_token, 'owner'); db.classes.forEach(c => { const has = (c.teacher_ids || []).includes(a.p_id), want = (a.p_groups || []).includes(c.id); c.teacher_ids = (c.teacher_ids || []).filter(x => x !== a.p_id); if (want) c.teacher_ids.push(a.p_id); }); dsave(); },
    km_file_ticket: () => fail('demo'),
    km_admin_storage_trash: () => [],
    km_admin_storage_purged: () => null,
    km_practice: a => { const u = dauth(a.p_token, 'student'), c = db.classes.find(c => c.id === u.class_id); return c ? KM.bilim.demoOwn(c, groupStudents([c.id]), u.id) : { rows: [], items: [] }; },
    km_admin_knowledge: a => { const me = dauth(a.p_token, 'admin'); if (!myStaffGroups(me).includes(a.p_group)) fail('Bu guruh sizga biriktirilmagan'); return KM.bilim.demoData(db.classes.find(c => c.id === a.p_group), groupStudents([a.p_group])); },
    km_admin_attendance: a => { dauth(a.p_token, 'admin'); return { students: groupStudents([a.p_group]).map(u => ({ id: u.id, full_name: u.full_name })), marks: (db.attendance || []).filter(x => x.group_id === a.p_group && x.day >= a.p_from && x.day <= a.p_to).map(x => ({ u: x.user_id, day: x.day, s: x.status })) }; },
    km_admin_attendance_set: a => { dauth(a.p_token, 'admin'); db.attendance = db.attendance || []; Object.keys(a.p_marks || {}).forEach(id => { db.attendance = db.attendance.filter(x => !(x.group_id === a.p_group && x.user_id === id && x.day === a.p_day)); if (a.p_marks[id]) db.attendance.push({ group_id: a.p_group, user_id: id, day: a.p_day, status: a.p_marks[id] }); }); dsave(); },
    km_admin_settings: a => { dauth(a.p_token, 'admin'); return { tg_token_set: false, site_url: '', pg_net: false, tg_errors: [] }; },
    km_admin_settings_save: () => fail("Demo rejimda Telegram ishlamaydi. Haqiqiy saytda sozlang."),
    km_admin_announce: () => fail("Demo rejimda Telegram ishlamaydi"),
    km_admin_tg_scan: () => fail("Demo rejimda Telegram ishlamaydi"),
    km_admin_tg_chats: () => ({ ready: true, chats: [] }),
    km_admin_parent_code: a => { dauth(a.p_token, 'admin'); const u = db.users.find(u => u.id === a.p_user && u.role === 'student'); if (!u) fail("O'quvchi topilmadi"); if (!u.parent_code || a.p_new) u.parent_code = hex(16); dsave(); return u.parent_code; },
    km_parent_view: a => { const u = dload().users.find(u => u.parent_code && u.parent_code === a.p_code && u.role === 'student'); if (!u) fail("Havola eskirgan yoki noto'g'ri. O'qituvchidan yangisini so'rang."); const g = myGroupIds(u), att = {}; (db.attendance || []).filter(x => x.user_id === u.id).forEach(x => att[x.status] = (att[x.status] || 0) + 1); const c = db.classes.find(c => c.id === u.class_id);
      return { user: { full_name: u.full_name, class_name: c ? c.name : null, photo: u.photo, photo_kind: u.photo_kind, stickers: u.stickers, xp: u.xp + (u.bonus_xp || 0), lessons_done: u.lessons_done, last_seen: u.last_seen }, groups: db.classes.filter(c => g.includes(c.id)).map(c => c.name),
        assignments: db.assignments.filter(x => x.group_ids.some(y => g.includes(y))).map(x => { const s = db.subs.find(s => s.assignment_id === x.id && s.user_id === u.id) || {}; return { title: x.title, due_at: x.due_at, max_score: x.max_score, submitted_at: s.submitted_at || null, score: s.score == null ? null : s.score, comment: s.comment || null }; }),
        attendance: att, absences: (db.attendance || []).filter(x => x.user_id === u.id && x.status !== 'bor').slice(-10).reverse().map(x => ({ day: x.day, s: x.status })), awards: db.awards.filter(x => x.user_id === u.id).slice(-10).reverse(), certs: (db.certs || []).filter(x => x.user_id === u.id) }; },
    km_cert_issue: a => { const u = dauth(a.p_token, 'student'); db.certs = db.certs || []; let c = db.certs.find(x => x.user_id === u.id && x.level === a.p_level); if (c) return c; const pre = a.p_level.split('-')[1] + '-', n = Object.keys((u.progress || {}).done || {}).filter(k => k.startsWith(pre)).length; if (n < Math.max(1, a.p_need || 1)) fail('Bosqichdagi barcha darslarni tugating'); c = { code: hex(10).toUpperCase(), user_id: u.id, level: a.p_level, title: a.p_title, issued_at: now() }; db.certs.push(c); dsave(); return c; },
    km_olymp_cert: a => { const u = dauth(a.p_token, 'student'); db.certs = db.certs || []; const lv = 'olimp-' + a.p_grade; let c = db.certs.find(x => x.user_id === u.id && x.level === lv); if (c) return c; const o = ((u.progress || {}).olymp || {})[a.p_grade] || {}, st = Object.values(o.stars || {}).reduce((x, y) => x + (+y || 0), 0), ex = Math.max(0, ...(o.exams || []).map(x => +x.s || 0)); if (st < 21 || ex < 18) fail('Hamma orollarni 3 yulduz bilan va chempion testini 18+ ball bilan tugating'); c = { code: hex(10).toUpperCase(), user_id: u.id, level: lv, title: a.p_title, issued_at: now() }; db.certs.push(c); dsave(); return c; },
    km_cert_verify: a => { const c = (dload().certs || []).find(x => x.code === String(a.p_code || '').trim().toUpperCase()); if (!c) return { valid: false }; const u = db.users.find(u => u.id === c.user_id) || {}, cl = db.classes.find(x => x.id === u.class_id); return { valid: true, code: c.code, title: c.title, issued_at: c.issued_at, full_name: u.full_name, class_name: cl ? cl.name : null }; },
    km_admin_report: a => { const me = dauth(a.p_token, 'admin'), mg = myStaffGroups(me); return db.classes.filter(c => mg.includes(c.id)).map(c => { const st = groupStudents([c.id]), as = db.assignments.filter(x => x.group_ids.includes(c.id)), sb = db.subs.filter(s => as.some(x => x.id === s.assignment_id) && st.some(u => u.id === s.user_id)), gr = sb.filter(s => s.score != null), at = (db.attendance || []).filter(x => x.group_id === c.id);
      return { id: c.id, name: c.name, kind: c.kind, grade: c.grade, students: st.length, avg_lessons: st.length ? Math.round(st.reduce((s, u) => s + u.lessons_done, 0) / st.length * 10) / 10 : null, avg_xp: st.length ? Math.round(st.reduce((s, u) => s + u.xp + (u.bonus_xp || 0), 0) / st.length) : null, active7: st.filter(u => u.last_seen && Date.now() - new Date(u.last_seen) < 7 * 864e5).length, assignments: as.length, submitted: sb.filter(s => s.submitted_at).length, avg_pct: gr.length ? Math.round(gr.reduce((s, x) => s + x.score * 100 / as.find(y => y.id === x.assignment_id).max_score, 0) / gr.length) : null, att_total: at.length, att_present: at.filter(x => x.status === 'bor' || x.status === 'kech').length }; }); },
    km_admin_backup: a => { dauth(a.p_token, 'owner'); return Object.assign({ format: 'zis-prostudent', version: 5, created_at: now(), demo: true }, JSON.parse(JSON.stringify(db)), { sessions: {} }); },
    km_admin_restore: a => { dauth(a.p_token, 'owner'); const d = a.p_data; if (!d || d.format !== 'zis-prostudent' || !d.demo) fail("Bu demo zaxira fayli emas"); const s = db.sessions; db = Object.assign({}, d); delete db.format; delete db.version; delete db.created_at; delete db.demo; db.sessions = s; dsave(); return { users: db.users.length, classes: db.classes.length }; },
    km_materials: a => { const u = dauth(a.p_token), g = myGroupIds(u); return db.materials.filter(m => u.role === 'admin' || m.group_ids.some(x => g.includes(x))).sort((x, y) => y.created_at.localeCompare(x.created_at)).map(matJson); },
    km_admin_save_material: a => {
      dauth(a.p_token, 'admin'); const d = a.p_data;
      if (!['link', 'video', 'text', 'file'].includes(d.kind)) fail("Material turi noto'g'ri");
      if ((d.kind === 'link' || d.kind === 'video') && !/^https?:\/\//i.test(d.url || '')) fail('Havola http:// yoki https:// bilan boshlansin');
      const title = String(d.title || '').trim(); if (!title || title.length > 120) fail("Sarlavha 1–120 belgi bo'lsin");
      let fid = null; if (d.file) { fid = uid(); db.files.push({ id: fid, name: d.file.name, mime: d.file.mime, data: d.file.data }); }
      let m = db.materials.find(m => m.id === a.p_id); if (a.p_id && !m) fail('Material topilmadi');
      if (!m) { if (d.kind === 'file' && !fid) fail('Fayl tanlanmagan'); m = { id: uid(), created_at: now(), file_id: null }; db.materials.unshift(m); }
      Object.assign(m, { title, kind: d.kind, url: (d.url || '').trim() || null, body: d.body || null, group_ids: d.group_ids || [] }); if (fid) m.file_id = fid;
      gc(); dsave(); return matJson(m);
    },
    km_admin_delete_material: a => { dauth(a.p_token, 'admin'); db.materials = db.materials.filter(m => m.id !== a.p_id); gc(); dsave(); },

    /* ---------- viktorina ---------- */
    km_quiz_save: a => { const u = dauth(a.p_token), q = a.p_questions; const t = String(a.p_title || '').trim(); if (!t || t.length > 80) fail("Viktorina nomi 1–80 belgi bo'lsin"); checkQuiz(q);
      let z = db.quizzes.find(z => z.id === a.p_id); if (a.p_id && (!z || (z.owner_id !== u.id && u.role !== 'admin'))) fail('Viktorina topilmadi');
      if (!z) { z = { id: uid(), owner_id: u.id, created_at: now() }; db.quizzes.unshift(z); } Object.assign(z, { title: t, questions: q, updated_at: now() }); dsave(); return { id: z.id, title: z.title }; },
    km_quiz_list: a => { const u = dauth(a.p_token); return db.quizzes.filter(z => z.owner_id === u.id || u.role === 'admin').sort((x, y) => y.updated_at.localeCompare(x.updated_at)).map(z => ({ id: z.id, title: z.title, questions: z.questions.map(q => { if (!q.img) return q; const c = Object.assign({ pic: true }, q); delete c.img; return c; }), mine: z.owner_id === u.id, owner: (db.users.find(x => x.id === z.owner_id) || {}).full_name, updated_at: z.updated_at })); },
    km_quiz_get: a => { const u = dauth(a.p_token), z = db.quizzes.find(z => z.id === a.p_id && (z.owner_id === u.id || u.role === 'admin')); if (!z) fail('Viktorina topilmadi'); return { id: z.id, title: z.title, questions: z.questions }; },
    km_game_image: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.id === a.p_game); if (!g || (g.host_id !== u.id && !db.players.some(p => p.game_id === g.id && p.user_id === u.id))) fail("Siz bu o'yinga ulanmagansiz"); if (a.p_q > g.q_index) fail('Savol hali ochilmagan'); return g.questions[a.p_q].img || null; },
    km_quiz_delete: a => { const u = dauth(a.p_token); db.quizzes = db.quizzes.filter(z => !(z.id === a.p_id && (z.owner_id === u.id || u.role === 'admin'))); dsave(); },
    km_game_create: a => { const u = dauth(a.p_token), z = db.quizzes.find(z => z.id === a.p_quiz && (z.owner_id === u.id || u.role === 'admin')); if (!z) fail('Viktorina topilmadi');
      db.games.forEach(g => { if (g.host_id === u.id && !g.ended_at) { g.state = 'end'; g.ended_at = now(); } });
      let pin; do { pin = String(100000 + Math.floor(Math.random() * 900000)); } while (db.games.some(g => g.pin === pin && !g.ended_at));
      const g = { id: uid(), pin, host_id: u.id, title: z.title, questions: JSON.parse(JSON.stringify(z.questions)), state: 'lobby', q_index: -1, q_started_at: null, created_at: now(), ended_at: null }; db.games.push(g); dsave(); return { id: g.id, pin }; },
    km_game_join_guest: a => { const db = dload(), nm = String(a.p_name || '').trim().replace(/\s+/g, ' '), g = db.games.find(g => g.pin === String(a.p_pin || '').replace(/\D/g, '') && !g.ended_at);
      if (nm.length < 2 || nm.length > 24) fail("Ismingiz 2–24 belgidan iborat bo'lsin"); if (/[<>&"]/.test(nm)) fail('Ismda < > & " belgilari bo\'lmasin');
      if (!g) fail("Bunday PIN bilan o'yin topilmadi. Raqamlarni tekshiring."); if (g.state === 'end') fail("O'yin tugagan"); if (g.locked) fail("O'yin qulflangan: yangi o'yinchi qabul qilinmaydi. Boshlovchiga ayting.");
      if (db.players.some(p => p.game_id === g.id && ((db.users.find(x => x.id === p.user_id) || {}).full_name || '').toLowerCase() === nm.toLowerCase())) fail("Bu ism o'yinda bor. Familiyangizni yoki boshqa ism qo'shib yozing.");
      const u = { id: uid(), role: 'guest', login: 'mehmon-' + hex(12), pw: null, full_name: nm, class_id: null, photo: null, stickers: [], progress: {}, xp: 0, lessons_done: 0, created_at: now() }; db.users.push(u);
      const n = gset(g).teams || 0; db.players.push({ game_id: g.id, user_id: u.id, score: 0, streak: 0, best: 0, powers: {}, avatar: null, team: n ? nextTeam(g.id, n) : null, joined_at: now() });
      return { token: sess(u), user: pub(u), id: g.id, title: g.title }; },
    km_game_join: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.pin === String(a.p_pin || '').replace(/\D/g, '') && !g.ended_at); if (!g) fail("Bunday PIN bilan o'yin topilmadi. Raqamlarni tekshiring.");
      if (g.host_id !== u.id) {
        if ((g.banned || []).includes(u.id)) fail("Boshlovchi sizni bu o'yindan chiqargan");
        if (!db.players.some(p => p.game_id === g.id && p.user_id === u.id)) {
          if (g.locked) fail("O'yin qulflangan: yangi o'yinchi qabul qilinmaydi. Boshlovchiga ayting.");
          const n = gset(g).teams || 0; db.players.push({ game_id: g.id, user_id: u.id, score: 0, streak: 0, best: 0, powers: {}, avatar: null, team: n ? nextTeam(g.id, n) : null, joined_at: now() });
        }
      }
      dsave(); return { id: g.id, title: g.title, host: g.host_id === u.id }; },
    km_game_set: a => { const g = hostGame(a), o = a.p_opts || {}, s = gset(g);
      if (typeof o.lock === 'boolean') g.locked = o.lock; if (typeof o.reactions === 'boolean') s.reactions = o.reactions;
      if (g.state === 'lobby') {
        ['shuffle_q', 'shuffle_a', 'unlimited', 'powers'].forEach(k => { if (typeof o[k] === 'boolean') s[k] = o[k]; });
        if ([0, 5, 10, 15, 20].includes(o.limit)) s.limit = o.limit;
        if ([0, 2, 3, 4].includes(o.teams) && o.teams !== s.teams) { s.teams = o.teams; const ps = db.players.filter(p => p.game_id === g.id); ps.forEach(p => { p.team = null; }); if (o.teams) shuf(ps).forEach(p => { p.team = nextTeam(g.id, o.teams); }); }
      }
      g.settings = s; dsave(); return Object.assign({}, s, { lock: !!g.locked }); },
    km_game_kick: a => { const g = hostGame(a); (g.banned = g.banned || []).push(a.p_user); db.players = db.players.filter(p => !(p.game_id === g.id && p.user_id === a.p_user)); db.answers = db.answers.filter(x => !(x.game_id === g.id && x.user_id === a.p_user)); dsave(); },
    km_game_avatar: a => { const u = dauth(a.p_token, 'any'), p = db.players.find(p => p.game_id === a.p_game && p.user_id === u.id); if (p) { p.avatar = String(a.p_avatar).slice(0, 9); dsave(); } },
    km_game_power: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.id === a.p_game), me = g && db.players.find(p => p.game_id === g.id && p.user_id === u.id); if (!me) fail("Siz bu o'yinga ulanmagansiz");
      if (!gset(g).powers || !['half', 'x2', 'shield'].includes(a.p_power)) fail("Bu yordam o'chirilgan");
      if (g.state !== 'question' || g.q_index !== a.p_q || db.answers.some(x => x.game_id === g.id && x.user_id === u.id && x.q_index === g.q_index)) fail('Yordamni javob berishdan oldin ishlating');
      if (me.powers[a.p_power]) return me.powers; const cq = g.questions[g.q_index], w = { q: g.q_index };
      if (a.p_power === 'half') { const bad = cq.o.map((_, i) => i).filter(i => !(rightMask(cq) >> i & 1)); if (cq.o.length < 3 || bad.length < 2) fail('Bu savolda javoblar kam, 50/50 ishlamaydi'); w.hide = shuf(bad).slice(0, cq.m ? 1 : cq.o.length - 2); }
      me.powers[a.p_power] = w; dsave(); return me.powers; },
    km_game_state: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.id === a.p_game); if (!g) fail("O'yin topilmadi"); const host = g.host_id === u.id, ps = db.players.filter(p => p.game_id === g.id), me = ps.find(p => p.user_id === u.id);
      if (!host && !me) fail((g.banned || []).includes(u.id) ? "Boshlovchi sizni bu o'yindan chiqardi" : "Siz bu o'yinga ulanmagansiz");
      if (g.state === 'question' && !gset(g).unlimited && Date.now() > new Date(g.q_started_at).getTime() + (g.questions[g.q_index].t || 20) * 1000 + 2500) { closeQ(g); dsave(); }
      const s = gset(g), cq = g.q_index >= 0 ? g.questions[g.q_index] : null, t = cq ? cq.t || 20 : 20, nm = id => (db.users.find(x => x.id === id) || {}).full_name;
      const el = g.state === 'question' ? Date.now() - new Date(g.q_started_at).getTime() : null, q = g.state === 'question', sorted = ps.slice().sort((x, y) => y.score - x.score || x.joined_at.localeCompare(y.joined_at));
      const r = { v: 16, state: g.state, q_index: g.q_index, total: g.state === 'lobby' && s.limit ? Math.min(s.limit, g.questions.length) : g.questions.length, title: g.title, host, settings: Object.assign({}, s, { lock: !!g.locked }), players: ps.length, time: t, lead_ms: q ? Math.max(0, -el) : null, remaining_ms: q && !s.unlimited ? Math.max(0, t * 1000 - Math.max(0, el)) : null };
      const ans = db.answers.filter(x => x.game_id === g.id && x.q_index === g.q_index);
      if (host) Object.assign(r, { pin: g.pin, list: ps.map(p => ({ id: p.user_id, name: nm(p.user_id), av: p.avatar, team: p.team })), answered: ans.length });
      if (q || g.state === 'reveal') r.question = { q: cq.q, o: cq.o, t, multi: !!cq.m, x: cq.x == null ? 1 : cq.x, pic: !!cq.img };
      if (g.state === 'reveal' || g.state === 'end') { if (g.state === 'reveal') { r.answer = cq.a; r.mask = rightMask(cq); r.counts = cq.o.map((_, i) => ans.filter(x => cq.m ? x.choice >> i & 1 : x.choice === i).length); }
        r.top = sorted.slice(0, 10).map(p => ({ id: p.user_id, name: nm(p.user_id), av: p.avatar, team: p.team, score: p.score, streak: p.streak }));
        if (s.teams) r.teams = Array.from({ length: s.teams }, (_, i) => { const m = ps.filter(p => p.team === i); return { team: i, n: m.length, score: m.length ? Math.round(m.reduce((t, p) => t + p.score, 0) / m.length) : 0 }; }).filter(x => x.n).sort((x, y) => y.score - x.score || x.team - y.team); }
      if (!host) { const i = sorted.indexOf(me), la = ans.find(x => x.user_id === u.id), up = i > 0 ? sorted[i - 1] : null;
        r.me = { score: q && la ? me.score - la.points : me.score, rank: q ? null : i + 1, answered: !!la, av: me.avatar, team: me.team, powers: me.powers, streak: q && la ? null : me.streak, best: g.state === 'end' ? me.best : null, choice: !q && la ? la.choice : null, correct: !q && la ? la.correct : null, points: !q && la ? la.points : null, ahead: g.state === 'reveal' && up ? { name: nm(up.user_id), gap: up.score - me.score } : null }; }
      return r; },
    km_game_answer: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.id === a.p_game); if (!g) fail("O'yin topilmadi"); const me = db.players.find(p => p.game_id === g.id && p.user_id === u.id); if (!me) fail("Siz bu o'yinga ulanmagansiz");
      if (g.state !== 'question' || g.q_index !== a.p_q) fail('Bu savolga javob vaqti tugagan'); const cq = g.questions[g.q_index], t = cq.t || 20, unl = gset(g).unlimited; let ms = Date.now() - new Date(g.q_started_at).getTime();
      ms = Math.max(0, ms);
      if (!unl && ms > t * 1000 + 1500) fail('Vaqt tugadi'); if (db.answers.some(x => x.game_id === g.id && x.user_id === u.id && x.q_index === g.q_index)) return { accepted: true };
      const ok = a.p_choice === (cq.m || cq.a), on = k => me.powers[k] && me.powers[k].q === g.q_index, st = ok ? me.streak + 1 : on('shield') ? me.streak : 0;
      const pts = ok ? ((unl ? 1000 : Math.max(500, Math.round(1000 * (1 - Math.min(ms, t * 1000) / (t * 1000) / 2)))) + Math.min(st - 1, 5) * 100) * (on('x2') ? 2 : 1) * (cq.x == null ? 1 : cq.x) : 0;
      db.answers.push({ game_id: g.id, user_id: u.id, q_index: g.q_index, choice: a.p_choice, ms, correct: ok, points: pts }); me.score += pts; me.streak = st; me.best = Math.max(me.best, st); dsave(); return { accepted: true }; },
    km_game_next: a => { const g = hostGame(a), s = gset(g); if (a.p_from && (g.state !== a.p_from || (a.p_q != null && g.q_index !== a.p_q))) return { ok: true, skipped: true };
      if (g.state === 'lobby') { if (s.shuffle_q) g.questions = shuf(g.questions); if (s.limit) g.questions = g.questions.slice(0, s.limit); if (s.shuffle_a) g.questions = g.questions.map(q => { if (q.o.length < 3) return q; const o = shuf(q.o.map((_, i) => i)); return Object.assign({}, q, { o: o.map(i => q.o[i]), a: o.indexOf(q.a) }, q.m ? { m: o.reduce((t, i, k) => t | (q.m >> i & 1) << k, 0) } : {}); }); }
      if (g.state === 'lobby' || (g.state === 'reveal' && g.q_index + 1 < g.questions.length)) { g.state = 'question'; g.q_index++; g.q_started_at = new Date(Date.now() + 4000).toISOString(); }
      else if (g.state === 'question') closeQ(g);
      else if (g.state === 'reveal') { g.state = 'end'; g.ended_at = now(); } dsave(); return { ok: true }; },
    km_game_report: a => { const u = dauth(a.p_token, 'any'), g = db.games.find(g => g.id === a.p_game); if (!g) fail("O'yin topilmadi"); if (g.state !== 'end') fail("Hisobot o'yin tugagach ochiladi");
      const ans = db.answers.filter(x => x.game_id === g.id), qs = g.questions.slice(0, g.q_index + 1), ok = l => l.filter(x => x.correct).length;
      if (g.host_id === u.id) return { title: g.title, questions: qs.map((q, i) => { const l = ans.filter(x => x.q_index === i); return Object.assign({}, q, { img: undefined, mask: rightMask(q), ok: ok(l), n: l.length, ms: l.length ? Math.round(l.reduce((t, x) => t + x.ms, 0) / l.length) : 0 }); }),
        players: db.players.filter(p => p.game_id === g.id).sort((x, y) => y.score - x.score).map(p => { const l = ans.filter(x => x.user_id === p.user_id); return { name: (db.users.find(x => x.id === p.user_id) || {}).full_name, score: p.score, best: p.best, team: p.team, ok: ok(l), n: l.length }; }) };
      return { title: g.title, mine: qs.map((q, i) => { const x = ans.find(x => x.user_id === u.id && x.q_index === i); return { q: q.q, o: q.o, mask: rightMask(q), multi: !!q.m, choice: x ? x.choice : null, correct: !!(x && x.correct) }; }) }; },
    km_game_end: a => { const u = dauth(a.p_token), g = db.games.find(g => g.id === a.p_game && (g.host_id === u.id || u.role === 'admin')); if (g) { g.state = 'end'; g.ended_at = g.ended_at || now(); dsave(); } },
    /* ---------- topshiriqlar ---------- */
    km_assignments: a => { const u = dauth(a.p_token), sj = x => x ? fileMeta(x) : null;
      if (u.role === 'admin') return db.assignments.slice().sort((x, y) => y.created_at.localeCompare(x.created_at)).map(x => Object.assign({}, x, { total: groupStudents(x.group_ids).length, submitted: db.subs.filter(s => s.assignment_id === x.id).length, graded: db.subs.filter(s => s.assignment_id === x.id && s.score != null).length }));
      const g = myGroupIds(u); return db.assignments.filter(x => x.group_ids.some(y => g.includes(y))).sort((x, y) => y.created_at.localeCompare(x.created_at)).map(x => Object.assign({}, x, { sub: sj(db.subs.find(s => s.assignment_id === x.id && s.user_id === u.id)) })); },
    km_admin_save_assignment: a => { dauth(a.p_token, 'admin'); const d = a.p_data, t = String(d.title || '').trim(), mx = +(d.max_score || 5); if (!t || t.length > 120 || !(mx >= 1 && mx <= 100)) fail("Sarlavha 1–120 belgi, maksimal ball 1–100 bo'lsin");
      let x = db.assignments.find(x => x.id === a.p_id); if (a.p_id && !x) fail('Topshiriq topilmadi'); if (!x) { x = { id: uid(), created_at: now() }; db.assignments.unshift(x); }
      Object.assign(x, { title: t, body: d.body || null, group_ids: d.group_ids || [], due_at: d.due_at || null, max_score: mx, lesson_ref: d.lesson_ref || null }); dsave(); return x; },
    km_admin_delete_assignment: a => { dauth(a.p_token, 'admin'); db.assignments = db.assignments.filter(x => x.id !== a.p_id); db.subs = db.subs.filter(s => s.assignment_id !== a.p_id); gc(); dsave(); },
    km_submit: a => { const u = dauth(a.p_token), x = db.assignments.find(x => x.id === a.p_assignment && x.group_ids.some(y => myGroupIds(u).includes(y))); if (!x) fail('Topshiriq topilmadi');
      let s = db.subs.find(s => s.assignment_id === x.id && s.user_id === u.id); if (s && s.score != null) fail("Baholangan topshiriqni o'zgartirib bo'lmaydi"); const d = a.p_data;
      if (!String(d.body || '').trim() && !String(d.link || '').trim() && !d.file && !(s && s.file_id)) fail("Javob yozing, havola qo'ying yoki fayl biriktiring");
      if (d.link && !/^https?:\/\//i.test(d.link)) fail('Havola http:// yoki https:// bilan boshlansin');
      if (!s) { s = { assignment_id: x.id, user_id: u.id, file_id: null }; db.subs.push(s); }
      if (d.file) { const fid = uid(); db.files.push({ id: fid, name: d.file.name, mime: d.file.mime, data: d.file.data }); s.file_id = fid; }
      Object.assign(s, { body: d.body || null, link: (d.link || '').trim() || null, submitted_at: now(), score: null, comment: null, graded_at: null }); gc(); dsave(); return fileMeta(s); },
    km_admin_submissions: a => { dauth(a.p_token, 'admin'); const x = db.assignments.find(x => x.id === a.p_assignment); if (!x) fail('Topshiriq topilmadi');
      return { assignment: x, rows: groupStudents(x.group_ids).map(u => ({ user: pub(u), sub: (s => s ? fileMeta(s) : null)(db.subs.find(s => s.assignment_id === x.id && s.user_id === u.id)) })) }; },
    km_admin_grade: a => { dauth(a.p_token, 'admin'); const x = db.assignments.find(x => x.id === a.p_assignment); if (!x) fail('Topshiriq topilmadi'); if (a.p_score != null && !(a.p_score >= 0 && a.p_score <= x.max_score)) fail("Ball 0 dan " + x.max_score + " gacha bo'lsin");
      let s = db.subs.find(s => s.assignment_id === x.id && s.user_id === a.p_user); if (!s) { s = { assignment_id: x.id, user_id: a.p_user, body: null, link: null, file_id: null, submitted_at: now() }; db.subs.push(s); }
      Object.assign(s, { score: a.p_score, comment: a.p_comment || null, graded_at: a.p_score == null ? null : now() }); dsave(); return fileMeta(s); },
    km_admin_gradebook: a => { dauth(a.p_token, 'admin'); const st = groupStudents([a.p_group]), as = db.assignments.filter(x => x.group_ids.includes(a.p_group)).sort((x, y) => x.created_at.localeCompare(y.created_at));
      return { students: st.map(u => ({ id: u.id, full_name: u.full_name, login: u.login, xp: u.xp + (u.bonus_xp || 0), lessons_done: u.lessons_done, last_seen: u.last_seen })), assignments: as.map(x => ({ id: x.id, title: x.title, max_score: x.max_score, due_at: x.due_at })), scores: db.subs.filter(s => as.some(x => x.id === s.assignment_id)).map(s => ({ a: s.assignment_id, u: s.user_id, score: s.score, submitted_at: s.submitted_at })) }; },
    km_admin_award: a => { dauth(a.p_token, 'admin'); const u = db.users.find(u => u.id === a.p_user && u.role === 'student'); if (!u) fail("O'quvchi topilmadi"); if (!(a.p_xp >= 0 && a.p_xp <= 500)) fail("XP 0 dan 500 gacha bo'lsin");
      if (a.p_sticker) { if (u.stickers.length >= 30) u.stickers.shift(); u.stickers.push(a.p_sticker); } u.bonus_xp = (u.bonus_xp || 0) + (a.p_xp || 0); db.awards.push({ user_id: u.id, sticker: a.p_sticker, xp: a.p_xp, note: a.p_note, created_at: now() }); dsave(); return pub(u); },
    km_get_file: a => { const u = dauth(a.p_token), f = db.files.find(f => f.id === a.p_id); if (!f || (u.role !== 'admin' && !db.materials.some(m => m.file_id === f.id && m.group_ids.some(x => myGroupIds(u).includes(x))) && !db.subs.some(x => x.file_id === f.id && x.user_id === u.id))) fail('Fayl topilmadi'); return { name: f.name, mime: f.mime, data: f.data }; }
  };

  const mode = cfg.supabaseUrl && cfg.supabaseKey ? 'supabase' : 'demo';
  /* Admin ma'lumotini o'zgartiradigan so'rovdan keyin admin keshi yangilanadi */
  const WRITE = /^km_admin_.*(save|create|delete|set|move|reset|award|grade|announce|restore|password|role|members|parent_code|import|add|remove|open|cleanup)/;
  const call = async (fn, args, opt) => {
    if (WRITE.test(fn)) KM._adminDirty = true;
    const res = mode === 'supabase' ? await rpc(fn, args, opt)
      : (await new Promise(r => setTimeout(r, 60)), db = null, JSON.parse(JSON.stringify(demo[fn](JSON.parse(JSON.stringify(args || {}))) || null)));
    /* Yangi berilgan parollar bosh admin ro'yxatida darhol ko'rinsin */
    if (KM.pw && /password|create_(students|teacher|admin)/.test(fn)) [].concat(res || []).forEach(r => { if (r && r.user && r.password) KM.pw.set(r.user.id, r.password); });
    return res;
  };
  const T = () => getToken(), G = () => gameToken || getToken();
  const missing = x => x.status === 404 || /could not find the function|schema cache|does not exist/i.test(x.message);
  KM.ApiError = ApiError;
  const sbase = () => String(cfg.supabaseUrl).trim().replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
  const sh = extra => { const h = Object.assign({ apikey: cfg.supabaseKey }, extra || {}); if (/^eyJ/.test(cfg.supabaseKey)) h.Authorization = 'Bearer ' + cfg.supabaseKey; return h; };
  const readData = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new ApiError("Faylni o'qib bo'lmadi")); r.readAsDataURL(f); });
  /* Fayl yuklash: avval Supabase Storage (25 MB gacha), bo'lmasa bazaga (4 MB gacha). Natija: km_admin_save_material / km_submit ga beriladigan {id} yoki {name, mime, data} */
  async function upload(f, purpose, onProgress) {
    const mime = f.type || 'application/octet-stream';
    if (mode === 'supabase') {
      let t = null;
      try { t = await call('km_file_ticket', { p_token: T(), p_name: f.name, p_mime: mime, p_size: f.size, p_purpose: purpose }); }
      catch (e) { if (e.code === 'SESSION' || /25 MB|ko'p fayl|ruxsat/.test(e.message)) throw e; }
      if (t) {
        try {
          const r = await new Promise((res, rej) => {
            const x = new XMLHttpRequest(); x.open('POST', sbase() + '/storage/v1/object/' + t.bucket + '/' + t.path.split('/').map(encodeURIComponent).join('/'));
            Object.entries(sh({ 'Content-Type': mime, 'x-upsert': 'false' })).forEach(([k, v]) => x.setRequestHeader(k, v));
            if (onProgress) x.upload.onprogress = ev => ev.lengthComputable && onProgress(ev.loaded / ev.total);
            x.onload = () => res(x); x.onerror = () => rej(new Error('net')); x.send(f);
          });
          if (r.status >= 200 && r.status < 300) return { id: t.id };
        } catch (e) {}
      }
    }
    if (f.size > 4 * 1024 * 1024) throw new ApiError(mode === 'supabase' ? "Fayl omboriga yuklab bo'lmadi. 4 MB dan kichik fayl tanlang yoki administratorga ayting (Storage sozlanmagan)." : 'Demo rejimda fayl 4 MB dan kichik bo\'lsin');
    return { name: f.name, mime, data: await readData(f) };
  }
  /* Faylni ochish: {name, mime, blob} */
  /* Xavfsizlik: yuklangan fayl sayt nomidan ishga tushmasligi uchun faqat shu turlar brauzerda ochiladi */
  const SAFE_MIME = /^(image\/(png|jpe?g|gif|webp|bmp)|application\/pdf|text\/plain|video\/(mp4|webm|ogg)|audio\/(mpeg|mp3|ogg|wav|webm|mp4|x-m4a))$/;
  const safeFile = (name, mime, blob) => { const m = String(mime || '').toLowerCase().split(';')[0].trim(), ok = SAFE_MIME.test(m) && !/\.(html?|svg|xhtml|xml|js|mjs)$/i.test(name || '');
    return { name, mime: ok ? m : 'application/octet-stream', blob: new Blob([blob], { type: ok ? m : 'application/octet-stream' }) }; };
  async function fileBlob(id) {
    const f = await call('km_get_file', { p_token: T(), p_id: id });
    if (f.path) {
      const r = await fetch(sbase() + '/storage/v1/object/authenticated/' + f.bucket + '/' + f.path.split('/').map(encodeURIComponent).join('/'), { headers: sh() });
      if (!r.ok) throw new ApiError("Faylni yuklab bo'lmadi (" + r.status + ')');
      return safeFile(f.name, f.mime, await r.blob());
    }
    if (!/^data:/.test(f.data || '')) throw new ApiError("Faylni yuklab bo'lmadi");
    return safeFile(f.name, f.mime, await (await fetch(f.data)).blob());
  }
  /* Keraksiz Storage fayllarini tozalash (admin panel ochilganda, jim) */
  async function storageCleanup() {
    if (mode !== 'supabase') return;
    try {
      const paths = await call('km_admin_storage_trash', { p_token: T() });
      if (!paths || !paths.length) return;
      const r = await fetch(sbase() + '/storage/v1/object/prostudent', { method: 'DELETE', headers: sh({ 'Content-Type': 'application/json' }), body: JSON.stringify({ prefixes: paths }) });
      if (r.ok) { const del = await r.json(); const gone = (Array.isArray(del) ? del : []).map(x => x.name); const missing = paths.filter(p => !gone.includes(p)); await call('km_admin_storage_purged', { p_token: T(), p_paths: gone.concat(missing) }); }
    } catch (e) {}
  }
  KM.api = {
    mode,
    hasToken: () => !!getToken(),
    async setupStatus() { return call('km_setup_status'); },
    async setupAdmin(login, password, name) { const r = await call('km_setup_admin', { p_login: login, p_password: password, p_name: name }); setToken(r.token); return r; },
    async login(login, password) { const r = await call('km_login', { p_login: login, p_password: password }); if (r.error) throw new ApiError(r.error); setToken(r.token); return r; },
    async logout() { const t = T(); setToken(''); if (t) { try { await call('km_logout', { p_token: t }); } catch (e) {} } },
    me: () => call('km_me', { p_token: T() }),
    daily: () => call('km_daily_claim', { p_token: T() }, { timeout: 15000 }),
    shop: {
      state: () => call('km_shop_state', { p_token: T() }),
      buy: (item, qty) => call('km_shop_buy', { p_token: T(), p_item: item, p_qty: qty }),
      notices: () => call('km_life_notices', { p_token: T() }),
      noticesSeen: ids => call('km_life_notices_seen', { p_token: T(), p_ids: ids })
    },
    saveProgress: (p, xp, done, keepalive) => call('km_save_progress', { p_token: T(), p_progress: p, p_xp: xp, p_done: done }, { keepalive }),
    practice: lessons => call('km_practice', { p_token: T(), p_lessons: lessons }),
    logResponses: (rows, keepalive) => call('km_log_responses', { p_token: T(), p_rows: rows }, { keepalive }),
    setMyStickers: s => call('km_set_my_stickers', { p_token: T(), p_stickers: s }),
    setMyAvatar: p => call('km_set_my_avatar', { p_token: T(), p_photo: p }),
    changePassword: (o, n) => call('km_change_password', { p_token: T(), p_old: o, p_new: n }),
    materials: () => call('km_materials', { p_token: T() }),
    file: id => call('km_get_file', { p_token: T(), p_id: id }),
    fileBlob, upload, storageCleanup,
    parentView: code => call('km_parent_view', { p_code: code }),
    certIssue: (level, title, need) => call('km_cert_issue', { p_token: T(), p_level: level, p_title: title, p_need: need }),
    certVerify: code => call('km_cert_verify', { p_code: code }),
    olympCert: (grade, title) => call('km_olymp_cert', { p_token: T(), p_grade: grade, p_title: title }),
    quiz: {
      list: () => call('km_quiz_list', { p_token: T() }),
      save: (id, title, qs) => call('km_quiz_save', { p_token: T(), p_id: id || null, p_title: title, p_questions: qs }),
      /* v16: to'liq viktorina rasmlari bilan. Eski bazada ro'yxatning o'zida hammasi bor. */
      get: id => call('km_quiz_get', { p_token: T(), p_id: id }).catch(async x => { if (!missing(x)) throw x; return (await call('km_quiz_list', { p_token: T() })).find(z => z.id === id); }),
      /* Bazaga v16 o'rnatilganmi: rasm, bir nechta javob va ball turi faqat shunda ishlaydi */
      async v16() { if (this.is16 == null) { try { await call('km_game_image', { p_token: T(), p_game: '00000000-0000-0000-0000-000000000000', p_q: 0 }); } catch (x) { if (x.code === 'NET' || x.code === 'SESSION') return false; this.is16 = !missing(x); } } return !!this.is16; },
      image: (gid, qi) => call('km_game_image', { p_token: G(), p_game: gid, p_q: qi }),
      pin: pinGame, unpin: unpinGame,
      del: id => call('km_quiz_delete', { p_token: T(), p_id: id }),
      create: qid => call('km_game_create', { p_token: T(), p_quiz: qid }),
      join: pin => call('km_game_join', { p_token: T(), p_pin: pin }),
      /* v17: login va parolsiz — PIN va ism bilan mehmon bo'lib kirish */
      async joinGuest(pin, name) {
        let r; try { r = await call('km_game_join_guest', { p_pin: pin, p_name: name }); }
        catch (x) { if (missing(x)) throw new ApiError("Mehmon bo'lib kirish hali yoqilmagan. O'qituvchi bazaga supabase/v17_mehmon.sql ni o'rnatishi kerak."); throw x; }
        setToken(r.token); return r;
      },
      state: gid => call('km_game_state', { p_token: G(), p_game: gid }),
      answer: (gid, qi, c) => call('km_game_answer', { p_token: G(), p_game: gid, p_q: qi, p_choice: c }),
      next: (gid, from, q) => call('km_game_next', { p_token: G(), p_game: gid, p_from: from || null, p_q: q == null ? null : q })
        .catch(x => { if (/p_from|function|schema cache|not find/i.test(x.message)) return call('km_game_next', { p_token: G(), p_game: gid }); throw x; }),
      end: gid => call('km_game_end', { p_token: G(), p_game: gid }),
      /* v15: bazada supabase/v15_viktorina.sql o'rnatilgan bo'lishi kerak */
      set: (gid, o) => call('km_game_set', { p_token: G(), p_game: gid, p_opts: o }),
      kick: (gid, u) => call('km_game_kick', { p_token: G(), p_game: gid, p_user: u }),
      avatar: (gid, a) => call('km_game_avatar', { p_token: G(), p_game: gid, p_avatar: a }),
      power: (gid, q, p) => call('km_game_power', { p_token: G(), p_game: gid, p_q: q, p_power: p }),
      report: gid => call('km_game_report', { p_token: G(), p_game: gid })
    },
    assignments: () => call('km_assignments', { p_token: T() }),
    submit: (aid, data) => call('km_submit', { p_token: T(), p_assignment: aid, p_data: data }),
    admin: {
      overview: () => call('km_admin_overview', { p_token: T() }),
      saveGroup: (id, data) => call('km_admin_save_group', { p_token: T(), p_id: id || null, p_data: data }),
      deleteClass: id => call('km_admin_delete_class', { p_token: T(), p_id: id }),
      setMembers: (g, add, rem) => call('km_admin_set_members', { p_token: T(), p_group: g, p_add: add || [], p_remove: rem || [] }),
      moveStudents: (ids, cls) => call('km_admin_move_students', { p_token: T(), p_ids: ids, p_class: cls || null }),
      createStudents: items => call('km_admin_create_students', { p_token: T(), p_items: items }),
      updateStudent: (id, data) => call('km_admin_update_student', { p_token: T(), p_id: id, p_data: data }),
      resetPasswords: ids => call('km_admin_reset_passwords', { p_token: T(), p_ids: ids }),
      deleteStudent: id => call('km_admin_delete_student', { p_token: T(), p_id: id }),
      student: id => call('km_admin_student', { p_token: T(), p_id: id }),
      saveMaterial: (id, data) => call('km_admin_save_material', { p_token: T(), p_id: id || null, p_data: data }),
      deleteMaterial: id => call('km_admin_delete_material', { p_token: T(), p_id: id }),
      saveAssignment: (id, data) => call('km_admin_save_assignment', { p_token: T(), p_id: id || null, p_data: data }),
      deleteAssignment: id => call('km_admin_delete_assignment', { p_token: T(), p_id: id }),
      submissions: id => call('km_admin_submissions', { p_token: T(), p_assignment: id }),
      grade: (aid, uid, score, comment) => call('km_admin_grade', { p_token: T(), p_assignment: aid, p_user: uid, p_score: score, p_comment: comment }),
      gradebook: gid => call('km_admin_gradebook', { p_token: T(), p_group: gid }),
      award: (uid, sticker, xp, note) => call('km_admin_award', { p_token: T(), p_user: uid, p_sticker: sticker || null, p_xp: xp || 0, p_note: note || '' }),
      lives: uid => call('km_admin_lives', { p_token: T(), p_user: uid }),
      removeLives: (uid, qty, note) => call('km_admin_remove_lives', { p_token: T(), p_user: uid, p_qty: qty, p_note: note }),
      createTeacher: (name, login) => call('km_admin_create_teacher', { p_token: T(), p_name: name, p_login: login || '' }),
      teacherPassword: id => call('km_admin_teacher_password', { p_token: T(), p_id: id }),
      deleteTeacher: id => call('km_admin_delete_teacher', { p_token: T(), p_id: id }),
      admins: () => call('km_admin_admins', { p_token: T() }),
      createAdmin: (name, login) => call('km_admin_create_admin', { p_token: T(), p_name: name, p_login: login || '' }),
      pwList: () => call('km_admin_pw_list', { p_token: T() }),
      adminPassword: id => call('km_admin_admin_password', { p_token: T(), p_id: id }),
      deleteAdmin: id => call('km_admin_delete_admin', { p_token: T(), p_id: id }),
      setRole: (id, role) => call('km_admin_set_role', { p_token: T(), p_id: id, p_role: role }),
      stats: days => call('km_admin_stats', { p_token: T(), p_days: days || 30 }),
      photos: ids => call('km_admin_photos', { p_token: T(), p_ids: ids }),
      teachers: days => call('km_admin_teachers', { p_token: T(), p_days: days || 7 }),
      activity: days => call('km_admin_activity', { p_token: T(), p_days: days || 7 }),
      setTeacherGroups: (id, groups) => call('km_admin_set_teacher_groups', { p_token: T(), p_id: id, p_groups: groups }),
      knowledge: gid => call('km_admin_knowledge', { p_token: T(), p_group: gid }),
      attendance: (gid, from, to) => call('km_admin_attendance', { p_token: T(), p_group: gid, p_from: from, p_to: to }),
      setAttendance: (gid, day, marks) => call('km_admin_attendance_set', { p_token: T(), p_group: gid, p_day: day, p_marks: marks }),
      settings: () => call('km_admin_settings', { p_token: T() }),
      saveSettings: d => call('km_admin_settings_save', { p_token: T(), p_data: d }),
      announce: (gid, text) => call('km_admin_announce', { p_token: T(), p_group: gid, p_text: text }),
      tgScan: () => call('km_admin_tg_scan', { p_token: T() }),
      tgChats: rid => call('km_admin_tg_chats', { p_token: T(), p_req: rid }),
      parentCode: (uid, renew) => call('km_admin_parent_code', { p_token: T(), p_user: uid, p_new: !!renew }),
      report: () => call('km_admin_report', { p_token: T() }),
      backup: () => call('km_admin_backup', { p_token: T() }),
      restore: d => call('km_admin_restore', { p_token: T(), p_data: d })
    },
    clearToken: () => setToken('')
  };

  /* Bosh admin: foydalanuvchilarning parollari {id: parol}. Baza hali yangilanmagan bo'lsa jim bo'sh qoladi. */
  KM.pw = {
    map: {}, at: 0,
    owner: () => !!(KM.isOwner && KM.isOwner()),
    async load(force) {
      if (!this.owner()) { this.map = {}; return this.map; }
      if (!force && this.at && Date.now() - this.at < 60000) return this.map;
      try { this.map = (await KM.api.admin.pwList()) || {}; } catch (x) { if (x && x.code === 'SESSION') throw x; this.map = {}; }
      this.at = Date.now(); return this.map;
    },
    set(id, p) { if (id && p) this.map[id] = p; },
    get(id) { return this.map[id] || ''; },
    /* login yonida: «parol: kitob-4821 [Nusxa]» */
    html(u, label) {
      if (!this.owner() || !u) return '';
      const p = this.get(u.id), e = KM.esc;
      if (!p) return '<span class="pw-v muted" title="Bu parol hali saqlanmagan. Foydalanuvchi keyingi safar kirganda yoki «Yangi parol» berilganda ko\'rinadi.">' + (label === false ? '' : 'parol: ') + '—</span>';
      const site = location.origin + location.pathname.replace(/index\.html$/, '');
      return '<span class="pw-v">' + (label === false ? '' : 'parol: ') + '<code>' + e(p) + '</code> <button type="button" class="pw-c" title="Sayt, login va parolni nusxalash" data-pw="' + e('Sayt: ' + site + '\nLogin: ' + u.login + '\nParol: ' + p) + '">Nusxa</button></span>';
    }
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('.pw-c'); if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    (navigator.clipboard ? navigator.clipboard.writeText(b.dataset.pw) : Promise.reject()).then(() => { b.textContent = 'Olindi ✓'; setTimeout(() => { b.textContent = 'Nusxa'; }, 1500); }, () => { b.textContent = 'Bo\'lmadi'; });
  }, true);

  /* Ism-familiyadan login: "Aziza Rahimova" → "aziza.rahimova", "Ғайрат Шукуров" → "gayrat.shukurov" */
  const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
  KM.translit = function (name) {
    const s = String(name || '').toLowerCase().split('').map(ch => CYR[ch] !== undefined ? CYR[ch] : ch).join('')
      .replace(/[ʻʼ'’‘`]/g, '').replace(/[^a-z0-9\s.-]/g, '').trim().split(/\s+/).slice(0, 2).join('.');
    return s.replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '');
  };
})();
