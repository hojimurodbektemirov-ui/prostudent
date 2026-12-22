/* O'quvchi progressi: brauzerda (har bir foydalanuvchi uchun alohida) va serverda saqlanadi. */
(function () {
  const def = () => ({ name: '', xp: 0, done: {}, inf: {}, quiz: {}, code: {}, projects: [], streak: { last: '', n: 0 }, fails: {}, last: '', lock: true });
  let s = def(), key = 'kodmaktab-v2-guest', sync = false, timer = null, status = '';
  const day = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const local = () => { try { localStorage.setItem(key, JSON.stringify(s)); } catch (e) {} };
  const setStatus = t => { status = t; const el = document.getElementById('sync'); if (el) { el.textContent = t; el.className = 'sync ' + (t === 'Saqlanmadi' ? 'bad' : ''); } };
  /* Sessiya tugasa: sahifani qayta yuklamaymiz (test yo'qolmasin), progress brauzerda qoladi; qayta kirgach serverga yuboriladi */
  function expired() {
    if (document.getElementById('sess-exp')) return;
    const d = document.createElement('div'); d.id = 'sess-exp';
    d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:9999;background:#7f1d1d;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;max-width:calc(100% - 32px);font-size:15px';
    d.innerHTML = '<span>Sessiya tugadi. Natijangiz shu qurilmada saqlandi — qayta kiring.</span><button type="button" style="background:#fff;color:#7f1d1d;border:0;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer">Qayta kirish</button>';
    d.querySelector('button').onclick = () => { try { KM.api.clearToken(); } catch (x) {} location.reload(); };
    document.body.appendChild(d);
  }
  /* Serverga yuborish: bir vaqtda faqat bitta so'rov, o'zgarmagan bo'lsa yubormaymiz, xatoda tobora kechroq qayta urinamiz */
  let inflight = null, again = false, lastSent = '', fails = 0;
  async function push(keepalive) {
    clearTimeout(timer); timer = null;
    if (!sync) return;
    if (inflight) { again = true; return inflight; }
    const body = JSON.stringify(s);
    if (body === lastSent) { setStatus('Saqlandi'); return; }
    setStatus('Saqlanmoqda…');
    inflight = (async () => {
      try {
        await KM.api.saveProgress(s, s.xp, Object.keys(s.done).length + Object.keys(s.inf || {}).length, keepalive && body.length < 60000);
        lastSent = body; fails = 0; setStatus('Saqlandi');
      } catch (e) {
        setStatus('Saqlanmadi');
        if (e.code === 'SESSION') { sync = false; expired(); }
        else { fails++; timer = setTimeout(push, Math.min(120000, 10000 * Math.pow(2, fails - 1))); }
      } finally {
        inflight = null;
        if (again && sync) { again = false; clearTimeout(timer); timer = setTimeout(push, 800); }
      }
    })();
    return inflight;
  }
  const save = () => { local(); if (sync) { clearTimeout(timer); timer = setTimeout(push, 2500); } };
  window.addEventListener('online', () => { if (sync && status === 'Saqlanmadi') push(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) push(true); });
  KM.store = {
    get s() { return s; },
    get status() { return status; },
    save,
    flush: () => timer || inflight ? Promise.resolve(inflight).then(() => push()) : Promise.resolve(),
    /* Kirgandan keyin: shu foydalanuvchi progressini ulaydi. Serverdagisi asosiy; brauzerda ko'proq bo'lsa, o'shani yuboradi */
    bind(user, server) {
      key = 'kodmaktab-v2-' + user.id; sync = user.role === 'student';
      let loc = null; try { loc = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
      const srv = server && Object.keys(server).length ? server : null;
      s = Object.assign(def(), (loc && (!srv || (loc.xp || 0) > (srv.xp || 0))) ? loc : (srv || loc || {}));
      s.name = user.full_name; s.lock = user.role === 'student';
      if (!s.last && user.grade) s.last = user.grade + '-1';
      local();
      if (sync && loc && srv && (loc.xp || 0) > (srv.xp || 0)) push();
      setStatus(sync ? 'Saqlandi' : '');
      if (KM.jurnal) KM.jurnal.bind(user);
    },
    unbind() { if (KM.jurnal) KM.jurnal.unbind(); s = def(); key = 'kodmaktab-v2-guest'; sync = false; clearTimeout(timer); timer = null; lastSent = ''; again = false; },
    touch() {
      const t = day(new Date()), y = day(new Date(Date.now() - 864e5));
      if (s.streak.last === t) return;
      s.streak.n = s.streak.last === y ? s.streak.n + 1 : 1;
      s.streak.last = t;
    },
    addXP(n) { s.xp += n; const d = new Date().toDateString(); if (!s.day || s.day.d !== d) s.day = { d, xp: 0 }; s.day.xp += n; this.touch(); save(); },
    level() { return KM.quiz ? KM.quiz.level(s.xp).lv : 1; },
    /* Faollik tarixi (o'qituvchi «So'nggi faollik»da ko'radi): nima ochildi va qachon. Oxirgi 30 tasi saqlanadi */
    act(k, id, st) {
      if (!sync) return;
      const now = Date.now(); s.acts = Array.isArray(s.acts) ? s.acts : [];
      const a = s.acts[0], sv = String(st || '');
      if (a && a.k === k && a.id === String(id) && a.s === sv && now - a.at < 15 * 60e3) a.at = now;
      else s.acts.unshift({ k, id: String(id), s: sv, at: now });
      if (s.acts.length > 30) s.acts.length = 30;
      save();
    }
  };
})();
