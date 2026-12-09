/* Ko'rinish rejimlari: Yorug' (asosiy), Tungi, Ko'zni asrash.
   Tanlov shu qurilmada saqlanadi (km-theme). Tanlanmagan bo'lsa, qurilma sozlamasiga moslashadi.
   Sahifa yuklanishidan oldin <head> dagi kichik skript rejimni qo'yadi (miltillamasin). */
(function () {
  const K = 'km-theme', root = document.documentElement;
  const SVG = {
    light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>'
  };
  const MODES = [
    ['light', 'Yorug\'', 'Asosiy ko\'rinish, kunduzi uchun'],
    ['dark', 'Tungi', 'Qorong\'i fon: kechqurun va qorong\'i xonada'],
    ['eye', 'Ko\'zni asrash', 'Iliq ranglar, kam ko\'k nur, yumshoq kontrast va harakatsiz']
  ];
  const COLOR = { light: '#0a241d', dark: '#070f24', eye: '#322d26' };
  const saved = () => { try { const t = localStorage.getItem(K); return MODES.some(m => m[0] === t) ? t : ''; } catch (x) { return ''; } };
  const sys = () => (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const cur = () => saved() || sys();

  function paintFrames(t) {
    document.querySelectorAll('iframe').forEach(f => { try { const d = f.contentDocument; if (d && d.documentElement) { if (t) d.documentElement.dataset.theme = t; else delete d.documentElement.dataset.theme; } } catch (x) { /* boshqa domen yoki sandbox: tegmaymiz */ } });
  }
  function apply() {
    const s = saved();
    if (s) root.dataset.theme = s; else delete root.dataset.theme;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = COLOR[cur()];
    paintFrames(s);
    document.querySelectorAll('[data-thm]').forEach(b => { const on = b.dataset.thm === cur(); b.setAttribute('aria-checked', String(on)); b.classList.toggle('on', on); });
    const ib = document.getElementById('thm'); if (ib) { ib.innerHTML = SVG[cur()]; ib.setAttribute('aria-label', 'Ko\'rinish: ' + MODES.find(x => x[0] === cur())[1] + '. Rejimni almashtirish'); }
  }
  function set(t) { try { localStorage.setItem(K, t); } catch (x) {} apply(); }

  /* Ixcham variant (sarlavha menyusi) va to'liq variant (profil, kirish sahifasi) */
  const item = (m, full) => '<button type="button" role="' + (full ? 'radio' : 'menuitemradio') + '" class="thm-o" data-thm="' + m[0] + '" aria-checked="false">' +
    '<span class="thm-i">' + SVG[m[0]] + '</span><span class="thm-t"><b>' + m[1] + '</b>' + (full !== 'mini' ? '<small>' + m[2] + '</small>' : '') + '</span></button>';
  const seg = mini => '<div class="thm-seg' + (mini ? ' mini' : '') + '" role="radiogroup" aria-label="Ko\'rinish rejimi">' + MODES.map(m => item(m, mini ? 'mini' : true)).join('') + '</div>';

  let pop = null;
  function close(focus) { if (!pop) return; pop.remove(); pop = null; const b = document.getElementById('thm'); if (b) { b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); } }
  function open() {
    const b = document.getElementById('thm'); if (!b) return;
    pop = document.createElement('div'); pop.className = 'thm-pop'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', 'Ko\'rinish rejimi');
    pop.innerHTML = '<p class="thm-h">Ko\'rinish rejimi</p>' + MODES.map(m => item(m, false)).join('');
    document.body.appendChild(pop);
    const r = b.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.top = (r.bottom + 8 + window.scrollY) + 'px';
    pop.style.left = Math.max(12, Math.min(r.right - w, innerWidth - w - 12)) + window.scrollX + 'px';
    b.setAttribute('aria-expanded', 'true'); apply();
    (pop.querySelector('.on') || pop.querySelector('.thm-o')).focus();
  }

  document.addEventListener('click', e => {
    const o = e.target.closest('[data-thm]');
    if (o) { set(o.dataset.thm); if (pop && pop.contains(o)) close(true); return; }
    if (e.target.closest('#thm')) { pop ? close(true) : open(); return; }
    if (pop && !pop.contains(e.target)) close(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && pop) { close(true); return; }
    const o = e.target.closest && e.target.closest('.thm-pop .thm-o, .thm-seg .thm-o'); if (!o) return;
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const xs = [...o.parentElement.querySelectorAll('.thm-o')], i = xs.indexOf(o);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? xs.length - 1 : (i + (/Down|Right/.test(e.key) ? 1 : -1) + xs.length) % xs.length;
    e.preventDefault(); xs[n].focus(); if (o.closest('.thm-seg')) set(xs[n].dataset.thm);
  });
  window.addEventListener('resize', () => close(false));
  window.addEventListener('storage', e => { if (e.key === K) apply(); });
  if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(apply); }
  /* Yangi ochilgan ichki oynalar (olimpiada) ham shu rejimni olsin */
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches('[data-thm]') || n.querySelector('[data-thm]')) apply(); (n.tagName === 'IFRAME' ? [n] : [...n.querySelectorAll('iframe')]).forEach(f => f.addEventListener('load', () => paintFrames(saved()))); } })
    .observe(document.documentElement, { childList: true, subtree: true });

  window.KM = window.KM || {};
  KM.theme = { get: cur, set, seg, apply, MODES };
  apply();
})();
