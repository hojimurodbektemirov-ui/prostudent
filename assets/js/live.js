/* Jonli viktorina: bosh sahifa, PIN yoki QR bilan kirish, tahrirlovchi. O'yinning o'zi: assets/js/arena.js */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const Q = () => KM.api.quiz;
  const LET = ['A', 'B', 'C', 'D'], TIMES = [5, 10, 20, 30, 60, 90];
  const me = () => KM.session.user, isAdmin = () => ['admin', 'teacher'].includes(me().role), isGuest = () => !!KM.session && me().role === 'guest';
  const site = () => location.origin + location.pathname.replace(/index\.html$/, '');
  const err = (el, x) => { if (el) { el.textContent = x.message || String(x); el.className = 'msg bad-t'; } };
  /* Tayyor savollar (Office, AI): [savol, variantlar, to'g'ri indeks] → viktorina savoli. Variantlar aralashtiriladi, 4 tagacha olinadi;
     server cheklovlariga sig'maydigan savollar tashlab ketiladi. */
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const toLive = list => list.map(q => {
    const ord = mix([q[2]].concat(q[1].map((_, j) => j).filter(j => j !== q[2])).slice(0, 4));
    return { q: String(q[0]).trim(), o: ord.map(j => String(q[1][j]).trim()), a: ord.indexOf(q[2]), t: String(q[0]).length > 90 ? 30 : 20 };
  }).filter(q => q.q && q.q.length <= 300 && q.o.length >= 2 && q.o.every(o => o && o.length <= 120));
  const bank = () => KM.vikBank || [];
  const SECS = [['office', 'Office'], ['ai', 'AI dasturlash'], ['cyber', 'Cyber bilim']];
  /* Office va AI kurslarining dars testlari */
  const trackLessons = () => KM.tracks.filter(t => t.sec === 'office' || t.sec === 'ai').map(t => ({ t: t.t, ls: (t.lessons || []).map((l, i) => ({ k: t.n + '-' + (i + 1), t: l.t, n: (l.quiz || []).length })).filter(l => l.n) })).filter(g => g.ls.length);

  /* ---------- Bosh sahifa: kod bilan kirish + viktorinalarim ---------- */
  async function hub(app, pin) {
    if (isGuest()) return guest(app, pin);
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap lv-hub"><div><p class="pill-tag"><i></i>Jonli viktorina</p><h1>Kim tez va <span class="hl">to\'g\'ri?</span></h1><p class="lead">O\'qituvchi yoki sinfdoshingiz viktorinani boshlaydi, ekranda PIN chiqadi. Siz shu PIN bilan kirasiz va hamma bir vaqtda javob beradi. Tez va to\'g\'ri javob ko\'proq ball beradi.</p></div>' +
      '<form class="pin-card" id="pf"><label for="pin">O\'yin PIN-kodi</label><input id="pin" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="123 456"><button class="btn pri big wide">Kirish</button><p class="msg" id="pm" role="alert"></p>' + (me().role === 'teacher' ? '<p class="hint-s">Jonli o\'yinda ismingiz va balingiz boshqa o\'yinchilarga ham ko\'rinadi.</p>' : '') + '</form></div></section>' +
      '<section class="band"><div class="wrap"><div class="sec-h"><h2>Mening viktorinalarim</h2><div class="acts" style="margin:0"><a class="btn pri" href="#viktorina-yangi">+ Yangi viktorina</a></div></div><div class="qz-grid" id="ql"><div class="skel" role="status" aria-label="Yuklanmoqda"><i></i><i></i><i></i></div></div></div></section>' +
      (bank().length ? '<section class="band"><div class="wrap"><div class="sec-h"><h2>Tayyor viktorinalar</h2></div><p class="muted">Bir bosishda boshlang yoki savollarni o\'zingizga moslab tahrirlang. Javob variantlari har safar aralashtiriladi.</p>' +
        SECS.map(([k, t]) => { const L = bank().filter(b => b.sec === k); return L.length ? '<h3 class="sec-t">' + e(t) + '</h3><div class="qz-grid">' + L.map(b => '<div class="qz qz-' + e(k) + '"><b>' + e(b.t) + '</b><span class="muted">' + b.qs.length + ' ta savol</span><div class="acts"><button class="btn pri sm" data-ready="' + e(b.id) + '">▶ Boshlash</button><a class="btn sm" href="#viktorina-yangi-' + e(b.id) + '">Tahrirlab olish</a></div></div>').join('') + '</div>' : ''; }).join('') + '</div></section>' : '');
    $$('[data-ready]').forEach(b => b.onclick = async () => {
      const B = bank().find(x => x.id === b.dataset.ready); if (!B) return; b.disabled = true;
      try {
        /* Oldin saqlangan nusxa faqat tayyor savollar bilan aynan bir xil bo'lsa ishlatiladi: eskirgan yoki tahrirlangan nusxa o'rniga yangisi saqlanadi */
        const sig = qs => qs.map(q => JSON.stringify([q.q, q.o[q.a], q.o.slice().sort(), q.m || 0, q.x == null ? 1 : q.x, !!q.pic])).sort().join('\n'), now = sig(toLive(B.qs));
        const mine = (await Q().list()).find(z => z.mine && z.title === B.t && sig(z.questions) === now);
        const id = mine ? mine.id : (await Q().save(null, B.t, toLive(B.qs))).id;
        const g = await Q().create(id); location.hash = 'oyin-' + g.id;
      } catch (x) { b.disabled = false; alertMsg(x.message); }
    });
    $('#pin').oninput = ev => { const d = ev.target.value.replace(/\D/g, '').slice(0, 6); ev.target.value = d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d; };
    $('#pf').onsubmit = async ev => {
      ev.preventDefault(); const pin = $('#pin').value.replace(/\D/g, '');
      if (pin.length !== 6) return err($('#pm'), { message: 'PIN 6 ta raqamdan iborat' });
      try { const r = await Q().join(pin); location.hash = 'oyin-' + r.id; } catch (x) { err($('#pm'), x); }
    };
    /* QR koddan kelganda (#viktorina-pin-123456) PIN o'zi yoziladi va kiriladi */
    if (pin) { $('#pin').value = pin.slice(0, 3) + ' ' + pin.slice(3); history.replaceState(null, '', '#viktorina'); $('#pf').requestSubmit(); }
    else $('#pin').focus();
    const here = KM.here();
    let list; try { list = await Q().list(); } catch (x) { if (here()) $('#ql').innerHTML = '<p class="bad-t">' + e(x.message) + '</p>'; return; }
    const el = $('#ql'); if (!el || !here()) return;
    el.innerHTML = list.length ? list.map(z => '<div class="qz"><b>' + e(z.title) + '</b><span class="muted">' + z.questions.length + ' ta savol' + (z.mine ? '' : ' · ' + e(z.owner || '')) + '</span><div class="acts"><button class="btn pri sm" data-play="' + e(z.id) + '">▶ Boshlash</button><a class="btn sm" href="#viktorina-tahrir-' + e(z.id) + '">Tahrirlash</a><button class="btn sm" data-del="' + e(z.id) + '">O\'chirish</button></div></div>').join('')
      : '<div class="empty-s"><p>Hali viktorina yo\'q. "Yangi viktorina" ni bosing: savollarni o\'zingiz yozasiz yoki Informatika, Office va AI darslaridan tayyor savollarni olasiz. Pastdagi tayyor viktorinalarni ham darhol boshlash mumkin.</p></div>';
    $$('[data-play]', el).forEach(b => b.onclick = async () => { b.disabled = true; try { const g = await Q().create(b.dataset.play); location.hash = 'oyin-' + g.id; } catch (x) { b.disabled = false; alertMsg(x.message); } });
    $$('[data-del]', el).forEach(b => KM.ui.confirmBtn(b, 'Yana bosing', async () => { try { await Q().del(b.dataset.del); if (here()) hub(app); } catch (x) { alertMsg(x.message); } }));
  }
  /* ---------- Mehmon: login va parolsiz, PIN va ism bilan (kahoot uslubida) ---------- */
  function guest(app, pin) {
    const g = isGuest() ? me() : null;
    let step = pin && !g ? 'name' : 'pin', code = pin || '';
    document.body.classList.add('public'); $('#top').hidden = !g; window.scrollTo(0, 0);
    const fmt = d => d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d;
    const draw = (msg) => {
      app.innerHTML = '<section class="gj grid-bg"><div class="gj-in"><p class="gj-logo">' + e(KM.config.schoolName || 'ZIS ProStudent') + '<span>Jonli viktorina</span></p>' +
        '<form class="pin-card gj-card" id="gf" novalidate>' +
        (step === 'pin'
          ? '<label for="gi">O\'yin PIN-kodi</label><input id="gi" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="PIN" value="' + e(fmt(code)) + '"><button class="btn pri big wide" id="gb">Kirish</button>'
          : '<p class="gj-pin">PIN <b>' + e(fmt(code)) + '</b> <button type="button" class="lnk" id="gc">o\'zgartirish</button></p><label for="gi">Ismingiz</label><input id="gi" class="gj-name" autocomplete="nickname" maxlength="24" placeholder="Masalan: Aziz" enterkeyhint="go"><button class="btn pri big wide" id="gb">Tayyor, o\'ynaymiz!</button>') +
        '<p class="msg' + (msg ? ' bad-t' : '') + '" id="gm" role="alert">' + e(msg || '') + '</p></form>' +
        '<p class="gj-alt">' + (g ? 'Siz: <b>' + e(g.full_name) + '</b> (mehmon) · <button type="button" class="lnk" id="gout">boshqa ism bilan kirish</button>'
          : 'Login va parol shart emas. ' + (KM.loginView ? '<button type="button" class="lnk" id="glog">Hisobingiz bormi? Login bilan kiring</button> — XP hisobingizga yoziladi.' : '')) + '</p></div></section>';
      const inp = $('#gi'); inp.focus();
      if (step === 'pin') inp.oninput = () => { const d = inp.value.replace(/\D/g, '').slice(0, 6); inp.value = fmt(d); };
      const c = $('#gc'); if (c) c.onclick = () => { step = 'pin'; draw(); };
      const lo = $('#glog'); if (lo) lo.onclick = () => { if (code.length === 6) history.replaceState(null, '', '#viktorina-pin-' + code); KM.loginView(); };
      const out = $('#gout'); if (out) out.onclick = () => KM.logout('viktorina');
      $('#gf').onsubmit = async ev => {
        ev.preventDefault(); const b = $('#gb');
        if (step === 'pin') {
          code = inp.value.replace(/\D/g, '');
          if (code.length !== 6) return err($('#gm'), { message: 'PIN 6 ta raqamdan iborat' });
          if (!g) { step = 'name'; return draw(); }
          b.disabled = true;
          try { const r = await Q().join(code); location.hash = 'oyin-' + r.id; } catch (x) { b.disabled = false; err($('#gm'), x); }
          return;
        }
        const nm = inp.value.trim().replace(/\s+/g, ' ');
        if (nm.length < 2) return err($('#gm'), { message: 'Ismingizni yozing (kamida 2 harf)' });
        b.disabled = true; b.textContent = 'Kirilmoqda…';
        try {
          const r = await Q().joinGuest(code, nm);
          KM.startSession(r.user, {}); location.hash = 'oyin-' + r.id;
        } catch (x) {
          b.disabled = false; b.textContent = 'Tayyor, o\'ynaymiz!';
          if (/PIN/.test(x.message)) { step = 'pin'; draw(x.message); } else err($('#gm'), x);
        }
      };
    };
    if (pin) history.replaceState(null, '', '#viktorina');
    draw();
  }
  const alertMsg = t => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 4000); };

  /* Savol rasmi: eng uzun tomoni 900 px, JPEG, taxminan 60 KB gacha kichraytiriladi */
  async function shrink(file) {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u;
    try { await im.decode(); } catch (x) { throw new Error('Bu fayl rasm emas yoki ochilmadi. JPG yoki PNG tanlang.'); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
    let side = 900;
    for (let n = 0; n < 6; n++, side *= .8) {
      const k = Math.min(1, side / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      for (const q of [.82, .7, .58]) { const d = c.toDataURL('image/jpeg', q); if (d.length <= 85000) return d; }
    }
    throw new Error('Rasm juda katta. Kichikroq rasm tanlang.');
  }
  const PTS = [[1, 'Oddiy ball'], [2, 'Ball x2'], [0, 'Ballsiz']], MAXPIC = 15;

  /* ---------- Tahrirlovchi ---------- */
  async function editor(app, id, from) {
    const here = KM.here();
    let more = false, title = '', qs = [{ q: '', o: ['', '', '', ''], a: 0, t: 20 }];
    if (from) { const B = bank().find(b => b.id === from); if (!B) return KM.notFound(); title = B.t; qs = toLive(B.qs); }
    if (id) { try { const z = await Q().get(id); if (!here()) return; if (!z) return KM.notFound(); title = z.title; qs = JSON.parse(JSON.stringify(z.questions)); } catch (x) { return here() ? KM.notFound() : undefined; } }
    const myInf = (me().groups || []).find(g => g.kind === 'sinf' && (g.courses || []).includes('informatika'));
    const grades = KM.infGrades.filter(g => isAdmin() || (myInf && g.n === myInf.grade));
    app.innerHTML = '<section class="ahead grid-bg"><div class="wrap"><a class="back" href="#viktorina">← Viktorina</a><h1>' + (id ? 'Viktorinani tahrirlash' : 'Yangi viktorina') + '</h1></div></section>' +
      '<section class="band"><div class="wrap narrow"><div class="panel"><label class="lab" for="qt">Viktorina nomi</label><input class="inp" id="qt" maxlength="80" placeholder="Masalan: HTML teglari" value="' + e(title) + '">' +
      (bank().length ? '<div class="vb"><p class="vb-h">Tayyor testlar: bosing, savollar pastga qo\'shiladi</p>' + SECS.map(([k, t]) => { const L = bank().filter(b => b.sec === k); return L.length ? '<div class="vb-g"><span class="vb-t">' + e(t) + '</span><div class="vb-l">' + L.map(b => '<button type="button" class="vb-b vb-' + e(k) + '" data-bank="' + e(b.id) + '">' + e(b.t.replace(/^[^:]+:\s*/, '').replace(/^./, c => c.toUpperCase())) + ' <small>' + b.qs.length + '</small></button>').join('') + '</div></div>' : ''; }).join('') + '</div>' : '') +
      (grades.length ? '<details class="imp"><summary>Informatika darsidan savollarni olish</summary><div class="row-f"><div><label class="lab" for="ig">Sinf</label><select class="inp" id="ig">' + grades.map(g => '<option value="' + g.n + '">' + g.n + '-sinf</option>').join('') + '</select></div><div style="flex:3 1 260px"><label class="lab" for="il">Dars</label><select class="inp" id="il"></select></div><div class="acts" style="margin:0"><button type="button" class="btn" id="iadd">Savollarni qo\'shish</button></div></div></details>' : '') +
      '<details class="imp"><summary>Office va AI darslarining testlaridan olish</summary><div class="row-f"><div style="flex:3 1 260px"><label class="lab" for="bk">To\'plam yoki dars</label><select class="inp" id="bk">' +
        SECS.map(([k, t]) => { const L = bank().filter(b => b.sec === k); return L.length ? '<optgroup label="Tayyor to\'plam: ' + e(t) + '">' + L.map(b => '<option value="b:' + e(b.id) + '">' + e(b.t) + ' (' + b.qs.length + ')</option>').join('') + '</optgroup>' : ''; }).join('') +
        trackLessons().map(g => '<optgroup label="' + e(g.t) + ' darslari">' + g.ls.map(l => '<option value="l:' + e(l.k) + '">' + e(l.t.slice(0, 70)) + ' (' + l.n + ')</option>').join('') + '</optgroup>').join('') +
      '</select></div><div class="acts" style="margin:0"><button type="button" class="btn" id="badd">Savollarni qo\'shish</button></div></div></details>' +
      '</div><div id="qs"></div><div class="acts sticky-save"><button type="button" class="btn" id="qadd">+ Savol</button><button type="button" class="btn" id="qtf">+ To\'g\'ri/noto\'g\'ri</button><button class="btn pri" id="qsave">Saqlash</button><button class="btn" id="qplay">Saqlash va boshlash ▶</button><span class="msg" id="qm" role="status"></span></div></div></section>';
    const fillLessons = () => { const g = KM.infGrades.find(g => g.n === +$('#ig').value); $('#il').innerHTML = g.lessons.filter(l => l.quiz.length).map(l => '<option value="' + l.n + '">' + l.n + '. ' + e(l.t.slice(0, 70)) + ' (' + l.quiz.length + ')</option>').join(''); };
    if (grades.length) { fillLessons(); $('#ig').onchange = fillLessons; $('#iadd').onclick = () => { sync(); const L = KM.infLesson($('#ig').value + '-' + $('#il').value); qs = qs.filter(q => q.q.trim()); L.l.quiz.forEach(q => qs.push({ q: q[0], o: q[1].slice(0, 4), a: q[2], t: 20 })); if (!$('#qt').value) $('#qt').value = L.l.t.slice(0, 80); draw(); }; }
    const addFrom = v => {
      sync(); const k = v.slice(2); let src, name;
      if (v[0] === 'b') { const B = bank().find(b => b.id === k); if (!B) return; src = B.qs; name = B.t; }
      else { const L = KM.lesson(k); if (!L) return; src = L.l.quiz; name = L.g.t + ': ' + L.l.t; }
      qs = qs.filter(q => q.q.trim()).concat(toLive(src));
      if (!$('#qt').value) $('#qt').value = name.slice(0, 80);
      if (qs.length > 40) err($('#qm'), { message: 'Viktorinada ko\'pi bilan 40 ta savol bo\'ladi: hozir ' + qs.length + ' ta. Ortiqchasini o\'chiring.' }); else $('#qm').textContent = '';
      draw();
    };
    $('#badd').onclick = () => addFrom($('#bk').value);
    $$('[data-bank]').forEach(b => b.onclick = () => { addFrom('b:' + b.dataset.bank); b.classList.add('on'); const q = $$('.qe').pop(); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    const yes = (q, j) => q.m ? !!(q.m >> j & 1) : q.a === j;
    const draw = () => {
      $('#qs').innerHTML = qs.map((q, i) => '<div class="qe" data-i="' + i + '"><div class="qe-h"><b>' + (i + 1) + '-savol</b><label class="vh" for="t' + i + '">Vaqt</label><select class="inp sm2" id="t' + i + '" data-f="t">' + TIMES.map(t => '<option value="' + t + '"' + (t === (q.t || 20) ? ' selected' : '') + '>' + t + ' soniya</option>').join('') + '</select>' + (more ? '<label class="vh" for="x' + i + '">Ball</label><select class="inp sm2" id="x' + i + '" data-f="x">' + PTS.map(p => '<option value="' + p[0] + '"' + (p[0] === (q.x == null ? 1 : q.x) ? ' selected' : '') + '>' + p[1] + '</option>').join('') + '</select>' : '') + '<button type="button" class="ib" data-a="up" aria-label="Yuqoriga">↑</button><button type="button" class="ib" data-a="dup" aria-label="Nusxa">⧉</button><button type="button" class="ib del" data-a="rm" aria-label="O\'chirish">×</button></div>' +
        '<label class="vh" for="q' + i + '">Savol matni</label><textarea class="inp" id="q' + i + '" data-f="q" rows="2" maxlength="300" placeholder="Savolni yozing">' + e(q.q) + '</textarea>' + (more ? '<div class="qe-m">' + (q.img ? '<img src="' + e(q.img) + '" alt="Savol rasmi"><button type="button" class="btn sm" data-a="noimg">Rasmni olib tashlash</button>' : '<label class="btn sm qe-f">Rasm qo\'shish<input type="file" accept="image/*" data-f="img"></label>') + '<label class="qe-c"><input type="checkbox" data-f="multi"' + (q.m ? ' checked' : '') + '> Bir nechta to\'g\'ri javob</label></div>' : '') + '<div class="qe-o">' +
        [0, 1, 2, 3].map(j => '<label class="qo c' + j + (yes(q, j) ? ' ok' : '') + '"><input type="' + (q.m ? 'checkbox' : 'radio') + '" data-r name="a' + i + '" value="' + j + '"' + (yes(q, j) ? ' checked' : '') + ' aria-label="' + LET[j] + ' to\'g\'ri javob"><span class="qo-l">' + LET[j] + '</span><input class="qo-i" data-o="' + j + '" maxlength="120" placeholder="' + (j < 2 ? 'Javob (majburiy)' : 'Javob (ixtiyoriy)') + '" value="' + e(q.o[j] || '') + '"></label>').join('') + '</div><p class="muted qe-hint">' + (q.m ? 'Hamma to\'g\'ri javoblarni belgilang. O\'quvchi hammasini topsa ball oladi.' : 'To\'g\'ri javob yonidagi doirachani belgilang.') + '</p></div>').join('');
    };
    const sync = () => {
      $$('.qe').forEach(el => { const i = +el.dataset.i, q = qs[i]; q.q = $('[data-f=q]', el).value; q.t = +$('[data-f=t]', el).value; q.o = $$('[data-o]', el).map(x => x.value); const on = $$('[data-r]:checked', el).map(x => +x.value); q.a = on.length ? on[0] : 0; if (q.m) q.m = on.reduce((t, j) => t | 1 << j, 0) || 1; const x = $('[data-f=x]', el); if (x) q.x = +x.value; });
    };
    $('#qs').addEventListener('click', ev => {
      const b = ev.target.closest('[data-a]'); if (!b) return; sync(); const i = +b.closest('.qe').dataset.i;
      if (b.dataset.a === 'rm') { qs.splice(i, 1); if (!qs.length) qs.push({ q: '', o: ['', '', '', ''], a: 0, t: 20 }); }
      else if (b.dataset.a === 'noimg') delete qs[i].img;
      else if (b.dataset.a === 'dup') qs.splice(i + 1, 0, JSON.parse(JSON.stringify(qs[i])));
      else if (b.dataset.a === 'up' && i > 0) [qs[i - 1], qs[i]] = [qs[i], qs[i - 1]];
      draw();
    });
    $('#qs').addEventListener('change', async ev => {
      const t = ev.target, box = t.closest('.qe'); if (!box) return; const q = qs[+box.dataset.i];
      if (t.dataset.f === 'multi') { sync(); if (t.checked) q.m = 1 << q.a; else delete q.m; draw(); }
      else if ('r' in t.dataset) { sync(); draw(); }
      else if (t.dataset.f === 'img' && t.files[0]) {
        if (qs.filter(x => x.img).length >= MAXPIC) return err($('#qm'), { message: 'Bitta viktorinada ko\'pi bilan ' + MAXPIC + ' ta rasm bo\'ladi' });
        try { const d = await shrink(t.files[0]); sync(); q.img = d; $('#qm').textContent = ''; draw(); } catch (x) { t.value = ''; err($('#qm'), x); }
      }
    });
    $('#qtf').onclick = () => { sync(); if (qs.length === 1 && !qs[0].q.trim() && !qs[0].o.some(o => o.trim())) qs = []; qs.push({ q: '', o: ['To\'g\'ri', 'Noto\'g\'ri', '', ''], a: 0, t: qs.length ? qs[qs.length - 1].t : 20 }); draw(); $$('.qe').pop().querySelector('textarea').focus(); };
    $('#qadd').onclick = () => { sync(); qs.push({ q: '', o: ['', '', '', ''], a: 0, t: qs.length ? qs[qs.length - 1].t : 20 }); draw(); $$('.qe').pop().querySelector('textarea').focus(); };
    const save = async play => {
      sync();
      const clean = qs.map(q => { const opts = [], map = {}; q.o.forEach((o, j) => { if (String(o).trim()) { map[j] = opts.length; opts.push(String(o).trim()); } }); const n = { q: q.q.trim(), o: opts, a: map[q.a] == null ? -1 : map[q.a], t: q.t || 20 };
        if (q.m) { const on = [0, 1, 2, 3].filter(j => q.m >> j & 1); if (on.some(j => map[j] == null)) n.a = -1; else n.m = on.reduce((t, j) => t | 1 << map[j], 0); }
        if (q.x != null && q.x !== 1) n.x = q.x; if (q.img) n.img = q.img; return n; }).filter(q => q.q || q.o.length || q.img);
      const bad = clean.findIndex(q => !q.q || q.o.length < 2 || q.a < 0);
      if (bad >= 0) return err($('#qm'), { message: (bad + 1) + '-savolda: matn, kamida 2 ta javob va belgilangan to\'g\'ri javob bo\'lishi kerak' + (clean[bad].a < 0 && clean[bad].o.length >= 2 ? ' (to\'g\'ri deb belgilangan javob bo\'sh)' : '') });
      try { const r = await Q().save(id, $('#qt').value, clean); if (play) { const g = await Q().create(r.id); location.hash = 'oyin-' + g.id; } else location.hash = 'viktorina'; }
      catch (x) { err($('#qm'), x); }
    };
    $('#qsave').onclick = () => save(false); $('#qplay').onclick = () => save(true);
    draw();
    /* Rasm, bir nechta javob va ball turi bazada v16 bo'lsa ochiladi */
    Q().v16().then(ok => { if (ok && here() && $('#qs')) { sync(); more = true; draw(); } });
  }

  /* Sayt yangilangan bo'lsa-yu, sahifa eski holda ochiq tursa, viktorinaga kirishda bir marta o'zi yangilanadi */
  let fresh = false;
  async function refresh() {
    if (fresh) return; fresh = true;
    try {
      const v = t => (/arena\.js\?v=(\d+)/.exec(t) || [])[1], mine = v(($('script[src*="arena.js"]') || {}).src || ''), now = v(await (await fetch('index.html', { cache: 'no-store' })).text());
      if (!mine || !now || +now <= +mine || sessionStorage.getItem('km-fresh') === now) return;
      if (!/^#(viktorina(-pin-\d+)?$|oyin-)/.test(location.hash)) { fresh = false; return; }
      sessionStorage.setItem('km-fresh', now); location.reload();
    } catch (x) {}
  }

  KM.live = {
    guest,
    route(h, app) {
      if (isGuest() && !h.startsWith('oyin-')) return guest(app, /^viktorina-pin-\d{6}$/.test(h) ? h.slice(14) : '');
      if (h !== 'viktorina-yangi') refresh();
      if (h === 'viktorina') return hub(app);
      if (/^viktorina-pin-\d{6}$/.test(h)) return hub(app, h.slice(14));
      if (h === 'viktorina-yangi') return editor(app, null);
      if (h.startsWith('viktorina-yangi-')) return editor(app, null, h.slice(16));
      if (h.startsWith('viktorina-tahrir-')) return editor(app, h.slice(17));
      if (h.startsWith('oyin-')) return KM.arena.game(app, h.slice(5));
      KM.notFound();
    }
  };
})();
