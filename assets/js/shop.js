/* XP do'koni va jonlar: 4000 XP → 1 ta jon, bir vaqtda ko'pi bilan 15 ta. Hisob serverda (km_shop_buy), brauzerdan aldab bo'lmaydi.
   XP o'chirilmaydi: sarflangani alohida yuritiladi, daraja va reyting o'zgarmaydi.
   Admin jonni izoh bilan oladi (km_admin_remove_lives); o'quvchi keyingi kirishida sababni oynada ko'radi (km_life_notices). */
(function () {
  const e = KM.esc;
  const me = () => KM.session && KM.session.user;
  /* N: serverdan kelgan har qanday qiymat sahifaga faqat butun son bo'lib tushadi */
  const N = x => Math.max(0, Math.floor(Number(x) || 0));
  const fmt = n => String(N(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const when = t => { const d = new Date(t), z = x => String(x).padStart(2, '0'); return isNaN(d) ? '' : z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
  const cleanHist = h => (Array.isArray(h) ? h : []).map(x => ({ id: N(x.id), kind: x.kind === 'take' ? 'take' : 'buy', qty: N(x.qty), cost: N(x.cost), note: x.note ? String(x.note) : '', by: x.by ? String(x.by) : '', at: x.at }));

  function hearts(n, max) {
    let s = '';
    for (let i = 0; i < max; i++) s += '<i class="' + (i < n ? 'on' : '') + '">' + (i < n ? '❤️' : '🤍') + '</i>';
    return '<span class="sh-hearts" aria-label="' + n + ' / ' + max + ' jon">' + s + '</span>';
  }
  /* Tarix qatori: xarid yoki admin olgan jon (sababi bilan) */
  const histRow = h => h.kind === 'take'
    ? '<li class="take"><span>💔 −' + h.qty + ' jon olindi</span><b>' + (h.by ? e(h.by) : 'O\'qituvchi') + '</b><small>Sabab: ' + e(h.note) + ' · ' + when(h.at) + '</small></li>'
    : '<li><span>❤️ +' + h.qty + ' jon sotib olindi</span><b>−' + fmt(h.cost) + ' XP</b><small>' + when(h.at) + '</small></li>';

  /* ---------- O'quvchi: do'kon sahifasi ---------- */
  function page(app) {
    app.innerHTML = '<section class="band"><div class="wrap narrow empty"><p class="muted">Do\'kon ochilmoqda…</p></div></section>';
    const here = KM.here();
    KM.api.shop.state().then(s => { if (here()) draw(app, s, 1, null); }, x => {
      if (!here()) return;
      app.innerHTML = '<section class="band"><div class="wrap narrow empty"><h1>Do\'kon hozircha ochilmadi</h1><p>' + e(x.message) + '</p><button class="btn pri" onclick="location.reload()">Qayta urinish</button></div></section>';
    });
  }

  function draw(app, s, qty, flash) {
    s = Object.assign({}, s, { lives: N(s.lives), max_lives: N(s.max_lives) || 15, life_price: N(s.life_price) || 4000, balance: N(s.balance), xp_total: N(s.xp_total), xp_spent: N(s.xp_spent), history: cleanHist(s.history) });
    if (flash) flash = { bought: N(flash.bought), cost: N(flash.cost) };
    qty = N(qty);
    const price = s.life_price, room = Math.max(0, s.max_lives - s.lives), afford = Math.floor(s.balance / price), can = Math.min(room, afford);
    qty = Math.max(1, Math.min(qty, Math.max(1, can)));
    const toNext = price - (s.balance % price), pct = Math.round((s.balance % price) * 100 / price);
    const why = room <= 0 ? 'Sizda jonlar to\'la: ' + s.max_lives + ' ta. Bittasi ishlatilgach yana sotib olasiz.'
      : afford < 1 ? 'Jon uchun yana ' + fmt(price - s.balance) + ' XP yig\'ing.' : '';
    app.innerHTML =
      '<section class="phead grid-bg sh-head"><div class="wrap"><p class="pill-tag"><i></i>Do\'kon</p><h1>XP do\'koni</h1>' +
      '<p class="lead">Darslarda yig\'gan XP ingizni jonga almashtiring. Jon bir kun kirmay qolsangiz olovingizni (ketma-ketlikni) saqlab qoladi.</p>' +
      '<div class="sh-wallet"><div class="sh-w"><span>Mavjud XP</span><b id="sh-bal">' + fmt(s.balance) + '</b><small>jami ' + fmt(s.xp_total) + ' · sarflangan ' + fmt(s.xp_spent) + '</small></div>' +
      '<div class="sh-w"><span>Jonlaringiz</span><b>' + s.lives + ' <small>/ ' + s.max_lives + '</small></b>' + hearts(s.lives, s.max_lives) + '</div></div></div></section>' +
      '<section class="band"><div class="wrap narrow">' +
      (flash ? '<div class="sh-flash" role="status"><span class="sh-pop" aria-hidden="true">❤️</span><div><b>+' + flash.bought + ' jon!</b><span>' + fmt(flash.cost) + ' XP sarflandi. Endi sizda ' + s.lives + ' ta jon bor.</span></div></div>' : '') +
      '<div class="panel sh-item"><div class="sh-ic" aria-hidden="true">❤️</div><div class="sh-body"><h2>Jon</h2><p class="sh-price"><b>' + fmt(price) + ' XP</b> = 1 ta jon</p>' +
      '<p class="muted">Kunlik kirishni bir kun o\'tkazib yuborsangiz, jon olovni o\'chirmaydi. Bir vaqtda ko\'pi bilan ' + s.max_lives + ' ta jon saqlanadi.</p>' +
      (can >= 1
        ? '<div class="sh-buy"><div class="sh-qty" role="group" aria-label="Miqdor"><button class="btn sm" id="sh-m" aria-label="Kamaytirish"' + (qty <= 1 ? ' disabled' : '') + '>−</button><b id="sh-q">' + qty + '</b><button class="btn sm" id="sh-p" aria-label="Ko\'paytirish"' + (qty >= can ? ' disabled' : '') + '>+</button></div>' +
          '<div class="sh-sum">Jami: <b>' + fmt(price * qty) + ' XP</b><small>qoladi: ' + fmt(s.balance - price * qty) + ' XP</small></div>' +
          '<button class="btn pri" id="sh-go">' + qty + ' ta jon sotib olish</button></div><p class="sh-msg bad-t" id="sh-msg" role="alert"></p>'
        : '<p class="sh-why">' + e(why) + '</p>') +
      '</div></div>' +
      (room > 0 ? '<div class="panel sh-next"><div class="sh-nx-h"><b>Keyingi jongacha</b><span>' + (afford >= 1 ? 'Hozir ' + Math.min(afford, room) + ' ta jon olish mumkin' : fmt(toNext) + ' XP qoldi') + '</span></div><div class="lvbar"><i style="width:' + (afford >= 1 ? 100 : pct) + '%"></i></div></div>' : '') +
      '<div class="panel"><h2>Jonlar tarixi</h2>' + (s.history.length
        ? '<ul class="sh-hist">' + s.history.map(h => histRow(h)).join('') + '</ul>'
        : '<p class="muted">Hali xarid qilmagansiz.</p>') +
      '<p class="muted sh-note">XP sarflaganingiz darajangiz va reytingdagi o\'rningizga ta\'sir qilmaydi.</p></div>' +
      '</div></section>';

    if (can < 1) return;
    const m = app.querySelector('#sh-m'), p = app.querySelector('#sh-p'), go = app.querySelector('#sh-go');
    m.onclick = () => draw(app, s, qty - 1, null);
    p.onclick = () => draw(app, s, qty + 1, null);
    KM.ui.confirmBtn(go, 'Tasdiqlang: ' + fmt(price * qty) + ' XP sarflanadi', async () => {
      const here = KM.here();
      go.disabled = true; go.textContent = 'Sotib olinmoqda…';
      try {
        const r = await KM.api.shop.buy('life', qty);
        const u = me(); if (u) { u.lives = N(r.lives); u.xp_spent = N(r.xp_spent); if (KM.saveMe) KM.saveMe(u); }
        if (KM.header) KM.header();
        if (KM.games && KM.games.SND) KM.games.SND.win();
        if (here()) draw(app, r, 1, r);
      } catch (x) {
        go.disabled = false; go.textContent = qty + ' ta jon sotib olish';
        app.querySelector('#sh-msg').textContent = x.message;
      }
    });
  }

  /* ---------- Admin: o'quvchi sahifasidagi "Jonlar" paneli ---------- */
  function adminPanel(el, uid, onChange) {
    el.innerHTML = '<h2>❤️ Jonlar</h2><p class="muted">Yuklanmoqda…</p>';
    KM.api.admin.lives(uid).then(L => adminDraw(el, uid, L, null, onChange), x => { el.innerHTML = '<h2>❤️ Jonlar</h2><p class="bad-t">' + e(x.message) + '</p>'; });
  }
  function adminDraw(el, uid, L, okMsg, onChange) {
    const lives = N(L.lives), max = N(L.max_lives) || 15, hist = cleanHist(L.history);
    const bought = hist.filter(h => h.kind === 'buy').reduce((t, h) => t + h.qty, 0), taken = hist.filter(h => h.kind === 'take').reduce((t, h) => t + h.qty, 0);
    el.innerHTML = '<h2>❤️ Jonlar</h2>' +
      '<div class="sh-adm"><div><b class="sh-adm-n">' + lives + ' <small>/ ' + max + '</small></b>' + hearts(lives, max) + '</div>' +
      '<div class="sh-adm-k"><span>Sotib olgan: <b>' + bought + '</b></span><span>Olib qo\'yilgan: <b>' + taken + '</b></span><span>Sarflagan XP: <b>' + fmt(L.xp_spent) + '</b></span></div></div>' +
      (lives > 0
        ? '<div class="row-f sh-take"><div><label class="lab" for="lv-q">Nechta jon</label><select class="inp" id="lv-q">' + Array.from({ length: lives }, (_, i) => '<option>' + (i + 1) + '</option>').join('') + '</select></div>' +
          '<div style="flex:3 1 220px"><label class="lab" for="lv-n">Sabab (o\'quvchiga ko\'rsatiladi)</label><input class="inp" id="lv-n" maxlength="300" placeholder="Masalan: Darsda telefon o\'ynadi"></div></div>' +
          '<div class="acts"><button class="btn" id="lv-go">Jonni olish</button><span class="msg ' + (okMsg ? 'ok-t' : '') + '" id="lv-m" role="status">' + (okMsg ? e(okMsg) : '') + '</span></div>'
        : '<p class="muted">O\'quvchida hozir jon yo\'q.' + (okMsg ? ' <span class="ok-t">' + e(okMsg) + '</span>' : '') + '</p>') +
      '<h3 class="sh-adm-h">Tarix</h3>' + (hist.length ? '<ul class="sh-hist">' + hist.map(h => histRow(h)).join('') + '</ul>' : '<p class="muted">Hali jon sotib olinmagan va olinmagan.</p>');
    const go = el.querySelector('#lv-go'); if (!go) return;
    const m = el.querySelector('#lv-m');
    KM.ui.confirmBtn(go, 'Tasdiqlang: jon olinadi', async () => {
      const q = +el.querySelector('#lv-q').value, n = el.querySelector('#lv-n').value.trim();
      if (n.length < 3) { m.className = 'msg bad-t'; m.textContent = 'Sababni yozing (kamida 3 ta harf)'; el.querySelector('#lv-n').focus(); return; }
      go.disabled = true;
      try {
        const r = await KM.api.admin.removeLives(uid, q, n);
        adminDraw(el, uid, r, q + ' ta jon olindi. O\'quvchi keyingi kirishida sababini ko\'radi.', onChange);
        if (onChange) onChange(N(r.lives));
      } catch (x) { go.disabled = false; m.className = 'msg bad-t'; m.textContent = x.message; }
    });
  }

  /* ---------- O'quvchi: "joningiz olindi" xabari (kirishda bir marta) ---------- */
  let noticeBusy = false;
  async function notices() {
    const u = me(); if (!u || u.role !== 'student' || noticeBusy || !KM.api.shop.notices) return;
    noticeBusy = true;
    try {
      const list = (await KM.api.shop.notices() || []).map(x => ({ id: N(x.id), qty: N(x.qty), note: String(x.note || ''), by: x.by ? String(x.by) : '', at: x.at }));
      if (!list.length) return;
      /* Kunlik mukofot oynasi ochiq bo'lsa, u yopilishini kutamiz */
      while (document.getElementById('dl-modal')) await new Promise(r => setTimeout(r, 400));
      try { const s = await KM.api.shop.state(); u.lives = N(s.lives); if (KM.saveMe) KM.saveMe(u); if (KM.header) KM.header(); } catch (x) {}
      const total = list.reduce((t, x) => t + x.qty, 0);
      const d = document.createElement('div'); d.id = 'lv-modal'; d.className = 'dl-modal'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'lv-t');
      d.innerHTML = '<div class="dl-box sh-nt"><div class="dl-flame" aria-hidden="true">💔</div><h2 id="lv-t">' + (total === 1 ? 'Joningiz olindi' : total + ' ta joningiz olindi') + '</h2>' +
        '<ul class="sh-nt-l">' + list.map(x => '<li><b>−' + x.qty + ' jon</b><span>Sabab: ' + e(x.note) + '</span><small>' + (x.by ? e(x.by) + ' · ' : '') + when(x.at) + '</small></li>').join('') + '</ul>' +
        '<p class="dl-sub">Hozir sizda ' + N(u.lives) + ' ta jon bor. Yangi jonni do\'kondan XP evaziga olishingiz mumkin.</p>' +
        '<div class="dl-foot"><a class="btn" href="#dokon" id="lv-shop">Do\'konga</a><button class="btn pri" id="lv-ok">Tushundim</button></div></div>';
      document.body.appendChild(d);
      const ack = () => { KM.api.shop.noticesSeen(list.map(x => x.id)).catch(() => {}); d.classList.add('out'); setTimeout(() => d.remove(), 200); };
      d.querySelector('#lv-ok').onclick = ack; d.querySelector('#lv-shop').onclick = ack;
      d.querySelector('#lv-ok').focus();
    } catch (x) { /* server yangilanmagan yoki internet yo'q: jim o'tamiz, keyingi kirishda yana tekshiriladi */ }
    finally { noticeBusy = false; }
  }

  KM.shop = { page, adminPanel, notices };
})();
