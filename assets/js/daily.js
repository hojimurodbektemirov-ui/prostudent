/* Har kunlik kirish mukofoti: n-kun → n×10 XP (1-kun 10, 2-kun 20, … 30-kun 300), 30-kunda +1 jon.
   Jon: bir kun kirilmay qolsa, ketma-ketlikni (olovni) saqlab qoladi. Hisob serverda (km_daily_claim), sana Toshkent vaqti bo'yicha. */
(function () {
  const e = KM.esc;
  const cyc = n => n > 0 ? ((n - 1) % 30) + 1 : 0;
  const me = () => KM.session && KM.session.user;
  const isStudent = () => !!me() && me().role === 'student';
  let busy = false;

  function track(day, claimedToday) {
    let s = '<ol class="dl-track" aria-label="30 kunlik yo\'l">';
    for (let k = 1; k <= 30; k++) {
      const st = k < day || (k === day && claimedToday) ? 'done' : k === day ? 'now' : '';
      s += '<li class="' + st + (k === 30 ? ' life' : '') + (k % 10 === 0 ? ' ten' : '') + '" title="' + k + '-kun: +' + k * 10 + ' XP' + (k === 30 ? ' va +1 jon' : '') + '"><span>' + (k === 30 ? '❤️' : k) + '</span></li>';
    }
    return s + '</ol>';
  }
  const hearts = n => n > 0 ? '<span class="dl-hearts" aria-label="' + n + ' ta jon">' + '❤️'.repeat(Math.min(n, 5)) + (n > 5 ? '<small>×' + n + '</small>' : '') + '</span>' : '<span class="dl-hearts empty" aria-label="Jon yo\'q">🤍</span>';

  function chip() {
    const el = document.getElementById('day'); if (!el) return;
    if (!isStudent() || me().login_streak == null) { el.hidden = true; return; }
    const u = me(); el.hidden = false;
    el.innerHTML = '<span class="dl-fire' + (u.login_streak ? '' : ' off') + '">🔥</span><b>' + (u.login_streak || 0) + '</b><span class="dl-sep"></span><span>❤️</span><b>' + (u.lives || 0) + '</b>';
    el.title = (u.login_streak || 0) + ' kun ketma-ket · ' + (u.lives || 0) + ' ta jon';
    el.onclick = () => modal(null);
  }

  /* Uydagi kartochka (bosh sahifa) */
  function card() {
    if (!isStudent() || me().login_streak == null) return '';
    const u = me(), today = KM.daily.todayKey(), claimed = String(u.login_last || '').slice(0, 10) === today, n = u.login_streak || 0;
    const day = claimed ? cyc(n) : cyc(n + 1) || 1, next = claimed ? cyc(n) % 30 + 1 : day;
    return '<div class="dl-card"><div class="dl-card-h"><div class="dl-big"><span class="dl-fire' + (n ? '' : ' off') + '">🔥</span><div><b>' + n + ' kun</b><small>ketma-ket kirish</small></div></div><div class="dl-lives">' + hearts(u.lives || 0) + '<small>' + (u.lives || 0) + ' ta jon</small></div></div>' +
      track(day, claimed) + '<p class="dl-note">' + (claimed ? 'Bugungi <b>+' + cyc(n) * 10 + ' XP</b> olindi. Ertaga: <b>+' + next * 10 + ' XP</b>' + (next === 30 ? ' va <b>❤️ jon</b>' : '') + '.' : 'Bugun kiring va <b>+' + day * 10 + ' XP</b> oling!') + ' 30-kunda +1 jon beriladi.</p></div>';
  }

  function modal(r) {
    const u = me(); if (!u) return;
    const old = document.getElementById('dl-modal'); if (old) old.remove();
    const n = r ? r.streak : u.login_streak || 0, day = r && r.claimed ? r.day : cyc(n), claimedToday = !r || r.claimed || !!r.day;
    const head = r && r.claimed
      ? (r.life ? '<h2>30-kun! Sizga +1 jon ❤️</h2>' : '<h2>' + r.day + '-kun ketma-ket!</h2>')
      : '<h2>Kunlik mukofot</h2>';
    const msgs = [];
    if (r && r.used) msgs.push('<p class="dl-save">❤️ ' + (r.used === 1 ? 'Kecha' : r.used + ' kun') + ' kirmadingiz, lekin <b>jon</b> olovingizni saqlab qoldi!</p>');
    if (r && r.reset) msgs.push('<p class="dl-reset">Ketma-ketlik uzilgan edi, yo\'l yana 1-kundan boshlandi. Har kuni kirib, olovni o\'chirmang!</p>');
    const d = document.createElement('div'); d.id = 'dl-modal'; d.className = 'dl-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'dl-t');
    d.innerHTML = '<div class="dl-box">' + (r && r.claimed ? '<div class="dl-burst" aria-hidden="true">' + Array.from({ length: 14 }, (_, i) => '<i style="--a:' + (i * 360 / 14) + 'deg"></i>').join('') + '</div>' : '') +
      '<div class="dl-flame" aria-hidden="true">' + (r && r.life ? '❤️' : '🔥') + '</div><div id="dl-t">' + head + '</div>' +
      (r && r.claimed ? '<div class="dl-xp">+<span id="dl-n">0</span> XP</div>' : '<p class="dl-sub">' + n + ' kun ketma-ket · eng yaxshi natija: ' + (u.login_best || n) + ' kun</p>') +
      msgs.join('') + track(day || 1, claimedToday) +
      '<div class="dl-foot"><div>' + hearts(r ? r.lives : u.lives || 0) + '<small>Jon bir kun o\'tkazib yuborilganda olovni saqlaydi</small></div><button class="btn pri" id="dl-ok">' + (r && r.claimed ? 'Ajoyib!' : 'Yopish') + '</button></div></div>';
    document.body.appendChild(d);
    const close = () => { d.classList.add('out'); setTimeout(() => d.remove(), 200); document.removeEventListener('keydown', esc); };
    const esc = ev => { if (ev.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    d.onclick = ev => { if (ev.target === d) close(); };
    d.querySelector('#dl-ok').onclick = close; d.querySelector('#dl-ok').focus();
    if (r && r.claimed) {
      const el = d.querySelector('#dl-n'), to = r.xp, t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      if (KM.games && KM.games.SND) KM.games.SND.win();
    }
  }

  async function claim() {
    if (!isStudent() || busy) return; busy = true;
    try {
      const r = await KM.api.daily();
      const u = me(); if (!u || !r) return;
      u.login_streak = r.streak; u.lives = r.lives; if (r.best != null) u.login_best = r.best;
      if (r.claimed) { u.login_last = KM.daily.todayKey(); u.bonus_xp = r.bonus_xp != null ? r.bonus_xp : (u.bonus_xp || 0) + r.xp; }
      if (KM.saveMe) KM.saveMe(u);
      if (KM.header) KM.header();
      if (r.claimed) { if (/^#?(bosh)?$/.test(location.hash) && KM.route) KM.route(); modal(r); }
    } catch (x) { /* server yangilanmagan yoki internet yo'q: jim o'tamiz */ }
    finally { busy = false; if (KM.shop && KM.shop.notices) KM.shop.notices(); }
  }

  KM.daily = {
    claim, chip, card, modal,
    todayKey() { const d = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 6e4); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  };
})();
