/* Javoblar jurnali: har bir test javobi va kod tekshiruvi serverga yoziladi (o'quv tahlili uchun).
   Navbat brauzerda turadi, internet bo'lmasa keyinroq yuboriladi. Xato bo'lsa darsga xalaqit bermaydi.
   Faqat o'quvchilar uchun. Maydonlar izohi: docs/JURNAL.md */
(function () {
  const MAX = 1000, BATCH = 50;
  let key = '', timer = null, busy = null, off = false, fails = 0;
  const load = () => { try { const q = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; } };
  const keep = q => { try { localStorage.setItem(key, JSON.stringify(q.slice(-MAX))); } catch (e) {} };
  const id = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
  const later = ms => { clearTimeout(timer); timer = off || !key ? null : setTimeout(() => send(), ms); };

  /* Sahifa yashirilganini eslab qoladi: o'quvchi boshqa oynaga o'tgan bo'lsa, javob vaqti ishonchsiz */
  let hid = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    hid++; if (key && !busy && load().length) send(true);
  });
  window.addEventListener('online', () => { if (key && load().length) later(1000); });

  function send(leaving) {
    clearTimeout(timer); timer = null;
    if (busy) return busy;
    const k = key, rows = k && !off ? load().slice(0, BATCH) : [];
    if (!rows.length) return Promise.resolve();
    const now = Date.now();
    busy = KM.api.logResponses(rows.map(x => { const y = Object.assign({}, x, { ago: Math.max(0, now - x.t) }); delete y.t; return y; }), !!leaving)
      .then(() => {
        fails = 0; if (key !== k) return;
        const sent = new Set(rows.map(x => x.e)), rest = load().filter(x => !sent.has(x.e)); keep(rest);
        if (rest.length) later(500);
      })
      .catch(e => {
        /* 404: bazaga v14_jurnal.sql hali qo'yilmagan. SESSION: qayta kirgach yuboriladi */
        if (e && (e.status === 404 || e.code === 'SESSION')) off = true;
        else if (key === k) later(Math.min(300000, 15000 * Math.pow(2, fails++)));
      })
      .then(() => { busy = null; });
    return busy;
  }

  KM.jurnal = {
    bind(user) { clearTimeout(timer); key = user && user.role === 'student' ? 'km-jurnal-' + user.id : ''; off = false; fails = 0; if (key && load().length) later(3000); },
    unbind() { clearTimeout(timer); timer = null; key = ''; },
    run: id,
    /* Vaqt o'lchagich. el berilsa, u ekranda ko'ringan paytdan boshlanadi (test nazariya ostida turadi: o'qish vaqti qo'shilmasin).
       Ko'ringani aniqlanmasa, ms bo'sh qoladi */
    clock(el) {
      let t0 = performance.now(), h0 = hid, seen = true;
      if (el && 'IntersectionObserver' in window) {
        seen = false;
        const io = new IntersectionObserver(en => { if (en.some(x => x.isIntersecting)) { io.disconnect(); seen = true; t0 = performance.now(); h0 = hid; } }, { threshold: .3 });
        io.observe(el);
      }
      return () => ({ ms: seen ? Math.round(performance.now() - t0) : null, w: hid !== h0 });
    },
    add(row) { if (!key) return; const q = load(); q.push(Object.assign({ e: id(), t: Date.now() }, row)); keep(q); if (!timer) later(4000); },
    /* Chiqishdan oldin: ko'pi bilan 4 soniya kutamiz, qolgani navbatda turadi */
    flush: () => Promise.race([send(), new Promise(r => setTimeout(r, 4000))])
  };
})();
