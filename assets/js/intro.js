/* Kirish animatsiyasi (intro). <body> ning eng boshida yuklanadi, shuning uchun
   sayt yuklanayotganda oddiy matn o'rniga shu ekran ko'rinadi.
   Bir sessiyada bir marta chiqadi. Qayta ko'rish uchun manzilga ?intro qo'shing. */
(function () {
  const KEY = 'ps-intro';
  const q = /[?&]intro\b/.test(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (seen && !q) return;
  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOGO = 'assets/img/zis-it-green.svg?v=1';

  const el = document.createElement('div');
  el.className = 'intro iv1';
  el.setAttribute('aria-hidden', 'true');
  document.body.prepend(el);
  const skip = document.createElement('button');
  skip.type = 'button'; skip.className = 'intro-skip'; skip.textContent = "o'tkazib yuborish →";
  skip.setAttribute('aria-label', "Kirish animatsiyasini o'tkazib yuborish");

  let finished = false, animDone = false, pageReady = document.readyState !== 'loading', raf = 0;
  const html = document.documentElement;
  html.style.overflow = 'hidden';
  function close() {
    if (finished) return; finished = true;
    cancelAnimationFrame(raf);
    el.classList.add('ix-done');
    html.style.overflow = '';
    setTimeout(() => el.remove(), 550);
  }
  function tryClose() { if (animDone && pageReady) close(); }
  function animEnd() { animDone = true; tryClose(); }
  document.addEventListener('DOMContentLoaded', () => { pageReady = true; tryClose(); });
  skip.addEventListener('click', close);
  addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); removeEventListener('keydown', k); } });
  setTimeout(close, 9000); // nimadir qotib qolsa ham sayt ochilsin

  if (reduce) {
    el.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center"><img src="' + LOGO + '" alt="" width="110" height="110"></div>';
    setTimeout(animEnd, 700);
    return;
  }

  /* Zarrachalar uchib kelib logotip va yozuvga yig'iladi, keyin sochilib ketadi */
  function v1() {
    const cv = document.createElement('canvas'), cx = cv.getContext('2d');
    const sub = document.createElement('div'); sub.className = 'intro-sub'; sub.textContent = 'Zafar International School · IT Department';
    el.append(cv, sub, skip);
    const dpr = 1; // zarrachalar uchun yetarli, sayt yuklanishini sekinlashtirmaydi
    let W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.scale(dpr, dpr);
    const img = new Image();
    // Logotip va Unbounded shrifti tayyor bo'lsin (ko'pi bilan 0,5 soniya kutamiz)
    const fontReady = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('800 40px Unbounded'), new Promise(r => setTimeout(r, 500))]).catch(() => {}) : Promise.resolve();
    const go = () => fontReady.then(build);
    img.onload = go; img.onerror = go; img.src = LOGO;
    let P = [];
    function build() {
      const o = document.createElement('canvas'); o.width = W; o.height = H;
      const g = o.getContext('2d');
      const S = Math.min(W * .4, H * .34, 260), mx = W / 2, my = H / 2 - S * .32;
      if (img.naturalWidth || img.width) g.drawImage(img, mx - S / 2, my - S / 2, S, S);
      const fs = Math.min(W * .1, 64);
      g.font = '800 ' + fs + 'px Unbounded, "Arial Black", system-ui, sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const ty = my + S / 2 + fs * .95;
      const w1 = g.measureText('Pro').width, w2 = g.measureText('Student').width, x0 = mx - (w1 + w2) / 2;
      g.textAlign = 'left';
      g.fillStyle = '#ffffff'; g.fillText('Pro', x0, ty);
      g.fillStyle = '#34d399'; g.fillText('Student', x0 + w1, ty);
      sub.style.top = (ty + fs * .9) + 'px';
      const d = g.getImageData(0, 0, W, H).data;
      const step = W < 600 ? 3 : 4, MAX = 2600;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4;
        if (d[i + 3] > 140) P.push({ tx: x, ty: y, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', sx: 0, sy: 0, dl: 0, vx: 0, vy: 0 });
      }
      if (P.length > MAX) { const k = P.length / MAX; P = P.filter((_, i) => i % k < 1); }
      P.sort((a, b) => a.c < b.c ? -1 : a.c > b.c ? 1 : 0); // bir xil ranglar ketma-ket: rang kamroq almashadi
      const R = Math.hypot(W, H) * .6;
      P.forEach(p => {
        const a = Math.random() * Math.PI * 2, r = R * (.5 + Math.random() * .7);
        p.sx = W / 2 + Math.cos(a) * r; p.sy = H / 2 + Math.sin(a) * r;
        p.dl = Math.random() * .45;
        const ea = Math.atan2(p.ty - H / 2, p.tx - W / 2), sp = 300 + Math.random() * 900;
        p.vx = Math.cos(ea) * sp; p.vy = Math.sin(ea) * sp - 80;
        p.sz = W < 600 ? 2.2 : 3.2;
      });
      const t0 = performance.now();
      const ease = t => 1 - Math.pow(1 - t, 4);
      let prev = 0;
      (function frame(now) {
        if (prev && now - prev < 30) { raf = requestAnimationFrame(frame); return; } // 30 kadr yetarli: qolgan vaqt sayt fayllariga
        prev = now;
        const t = (now - t0) / 1000;
        cx.clearRect(0, 0, W, H);
        const boom = t > 2.65 ? t - 2.65 : 0;
        cx.globalAlpha = boom ? Math.max(0, 1 - boom * 1.8) : 1;
        let col = '';
        for (const p of P) {
          let k = Math.min(1, Math.max(0, (t - p.dl) / 1.35)); k = ease(k);
          let x = p.sx + (p.tx - p.sx) * k, y = p.sy + (p.ty - p.sy) * k;
          if (k === 1 && !boom) { x += Math.sin(now / 260 + p.tx) * .5; y += Math.cos(now / 300 + p.ty) * .5; }
          if (boom) { x += p.vx * boom * boom * .9; y += p.vy * boom * boom * .9 + 200 * boom * boom; }
          if (p.c !== col) cx.fillStyle = col = p.c;
          cx.fillRect(x, y, p.sz, p.sz);
        }
        if (t > 1.75 && !sub.classList.contains('ix-on')) sub.classList.add('ix-on');
        if (t > 2.65) sub.classList.remove('ix-on');
        if (t > 3.1) { animEnd(); if (finished) return; }
        raf = requestAnimationFrame(frame);
      })(t0);
    }
  }

  v1();
})();
