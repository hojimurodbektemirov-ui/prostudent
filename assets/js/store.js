/* O'quvchi progressi: brauzerda (har bir foydalanuvchi uchun alohida) va serverda saqlanadi. */
(function () {
  const def = () => ({ name: '', xp: 0, done: {}, inf: {}, quiz: {}, code: {}, projects: [], streak: { last: '', n: 0 }, fails: {}, last: '', lock: true });
  let s = def(), key = 'kodmaktab-v2-guest', sync = false, learner = false, timer = null, status = '';
  /* ready: serverdagi natija olindi va birlashtirildi. Undan oldin hech narsa yuborilmaydi —
     aks holda bo'sh brauzerdagi natija serverdagi to'la natijaning ustiga yozilib ketardi. */
  let ready = false;
  /* Ikki nusxani birlashtirish: hech bir tugatilgan dars, test yoki yulduz yo'qolmaydi.
     a — asosiy nusxa (XP ko'prog'i), b — ikkinchisi. supabase/v20_himoya.sql dagi km.merge_progress bilan bir xil qoida. */
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const deep = (a, b) => { const r = Object.assign({}, b, a); for (const k in b) if (k in a) r[k] = isObj(a[k]) && isObj(b[k]) ? deep(a[k], b[k]) : typeof a[k] === 'number' && typeof b[k] === 'number' ? Math.max(a[k], b[k]) : a[k]; return r; };
  function merge(a, b) {
    const r = Object.assign({}, b, a);
    ['done', 'inf', 'code', 'sol'].forEach(k => { if (isObj(a[k]) && isObj(b[k])) r[k] = Object.assign({}, b[k], a[k]); });
    ['quiz', 'games', 'typing', 'qx', 'gx', 'cyber'].forEach(k => { if (isObj(a[k]) && isObj(b[k])) r[k] = deep(a[k], b[k]); });
    if (Array.isArray(b.projects) && b.projects.length && !(a.projects || []).length) r.projects = b.projects;
    r.xp = Math.max(a.xp || 0, b.xp || 0);
    return r;
  }
  const norm = x => Array.isArray(x) ? x.map(norm) : isObj(x) ? Object.keys(x).sort().reduce((r, k) => { r[k] = norm(x[k]); return r; }, {}) : x;
  const same = (a, b) => { const f = x => JSON.stringify(norm(Object.assign({}, x, { name: 0, lock: 0 }))); return f(a) === f(b); };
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
    if (!sync || !ready) return;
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
    /* Kirgandan keyin: shu foydalanuvchi progressini ulaydi. Server va brauzerdagi nusxalar birlashtiriladi, farq bo'lsa serverga yuboriladi.
       pending — server javobi hali kelmagan (keshdan ochilgan sahifa): shu paytda serverga yozilmaydi.
       Qaytaradi: ekrandagi natija o'zgardimi (sahifani qayta chizish kerakmi). */
    bind(user, server, pending) {
      const again1 = key === 'kodmaktab-v2-' + user.id && !ready, shown = again1 ? s : null;
      key = 'kodmaktab-v2-' + user.id; sync = user.role !== 'guest'; learner = user.role === 'student' || user.role === 'teacher'; ready = !pending;
      let loc = shown; if (!loc) try { loc = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}
      const srv = server && Object.keys(server).length ? server : null;
      const next = Object.assign(def(), loc && srv ? ((loc.xp || 0) > (srv.xp || 0) ? merge(loc, srv) : merge(srv, loc)) : (srv || loc || {}));
      const changed = !shown || !same(next, shown);
      if (changed) s = next;
      s.name = user.full_name; s.lock = user.role === 'student';
      if (!s.last && user.grade) s.last = user.grade + '-1';
      local();
      setStatus(sync && ready ? 'Saqlandi' : '');
      if (sync && ready && loc && !same(s, Object.assign(def(), srv || {}))) push();
      if (KM.jurnal) KM.jurnal.bind(user);
      return changed;
    },
    /* Shu brauzerda turgan natija nusxalari (boshqa yoki eski hisoblar bilan ishlangan). #tiklash sahifasi uchun */
    copies() {
      const r = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i); if (!k.startsWith('kodmaktab-v2-') || k === key) continue;
          let d = null; try { d = JSON.parse(localStorage.getItem(k)); } catch (e) {}
          if (isObj(d) && (Object.keys(d.done || {}).length || Object.keys(d.inf || {}).length || d.xp > 0)) r.push({ k, d });
        }
      } catch (e) {}
      return r;
    },
    /* Tanlangan nusxani joriy hisobga qo'shadi: hozirgi natija o'chmaydi, nusxa ham joyida qoladi */
    absorb(k) {
      const c = this.copies().find(x => x.k === k); if (!c) return false;
      const { name, lock } = s;
      s = Object.assign(def(), (c.d.xp || 0) > (s.xp || 0) ? merge(c.d, s) : merge(s, c.d), { name, lock });
      save(); return true;
    },
    unbind() { if (KM.jurnal) KM.jurnal.unbind(); s = def(); key = 'kodmaktab-v2-guest'; sync = learner = ready = false; clearTimeout(timer); timer = null; lastSent = ''; again = false; },
    touch() {
      const t = day(new Date()), y = day(new Date(Date.now() - 864e5));
      if (s.streak.last === t) return;
      s.streak.n = s.streak.last === y ? s.streak.n + 1 : 1;
      s.streak.last = t;
    },
    addXP(n) { s.xp += n; const d = new Date().toDateString(); if (!s.day || s.day.d !== d) s.day = { d, xp: 0 }; s.day.xp += n; this.touch(); save(); },
    level() { return KM.quiz ? KM.quiz.level(s.xp).lv : 1; },
    /* Faollik tarixi (o'quvchinikini o'qituvchi «So'nggi faollik»da, ustoznikini faqat admin «Ustozlar natijasi»da ko'radi): nima ochildi va qachon. Oxirgi 30 tasi saqlanadi */
    act(k, id, st) {
      if (!learner) return;
      const now = Date.now(); s.acts = Array.isArray(s.acts) ? s.acts : [];
      const a = s.acts[0], sv = String(st || '');
      if (a && a.k === k && a.id === String(id) && a.s === sv && now - a.at < 15 * 60e3) a.at = now;
      else s.acts.unshift({ k, id: String(id), s: sv, at: now });
      if (s.acts.length > 30) s.acts.length = 30;
      save();
    }
  };
})();
