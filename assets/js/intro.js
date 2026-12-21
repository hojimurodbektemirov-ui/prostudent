/* Kirish animatsiyasi (intro). <body> ning eng boshida yuklanadi, shuning uchun
   sayt yuklanayotganda oddiy matn o'rniga shu ekran ko'rinadi.
   Bir sessiyada bir marta chiqadi. ?intro=1|2|3 bilan istalgan variantni ko'rish mumkin. */
(function () {
  const KEY = 'ps-intro';
  const q = location.search.match(/[?&]intro=(\d)/);
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if (seen && !q) return;
  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}

  const V = q ? +q[1] : 1;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOGO = 'assets/img/zis-it-green.svg?v=1';
  const SUBJ = ['Informatika', 'Dasturlash', 'Office', 'Robototexnika', 'Savodxonlik', 'Tez yozish', 'Viktorina'];

  const el = document.createElement('div');
  el.className = 'intro iv' + V;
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
    const out = V === 3 ? 900 : 550;
    if (V === 3) el.classList.add('ix-split'); else el.classList.add('ix-done');
    html.style.overflow = '';
    setTimeout(() => el.remove(), out);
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

  /* ---------- 1: zarrachalar logotip va yozuvga yig'iladi ---------- */
  function v1() {
    const cv = document.createElement('canvas'), cx = cv.getContext('2d');
    const sub = document.createElement('div'); sub.className = 'intro-sub'; sub.textContent = 'Zafar International School · IT Department';
    el.append(cv, sub, skip);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.scale(dpr, dpr);
    const img = new Image();
    img.onload = build; img.onerror = build; img.src = LOGO;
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
      const step = 3;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4;
        if (d[i + 3] > 140) P.push({ tx: x, ty: y, c: 'rgb(' + d[i] + ',' + d[i + 1] + ',' + d[i + 2] + ')', sx: 0, sy: 0, dl: 0, vx: 0, vy: 0 });
      }
      if (P.length > 7000) { const k = P.length / 7000; P = P.filter((_, i) => i % Math.ceil(k) === 0); }
      const R = Math.hypot(W, H) * .6;
      P.forEach(p => {
        const a = Math.random() * Math.PI * 2, r = R * (.5 + Math.random() * .7);
        p.sx = W / 2 + Math.cos(a) * r; p.sy = H / 2 + Math.sin(a) * r;
        p.dl = Math.random() * .45;
        const ea = Math.atan2(p.ty - H / 2, p.tx - W / 2), sp = 300 + Math.random() * 900;
        p.vx = Math.cos(ea) * sp; p.vy = Math.sin(ea) * sp - 80;
        p.sz = Math.random() < .15 ? 2.8 : 2;
      });
      const t0 = performance.now();
      const ease = t => 1 - Math.pow(1 - t, 4);
      (function frame(now) {
        const t = (now - t0) / 1000;
        cx.clearRect(0, 0, W, H);
        const boom = t > 2.65 ? t - 2.65 : 0;
        cx.globalAlpha = boom ? Math.max(0, 1 - boom * 1.8) : 1;
        for (const p of P) {
          let k = Math.min(1, Math.max(0, (t - p.dl) / 1.35)); k = ease(k);
          let x = p.sx + (p.tx - p.sx) * k, y = p.sy + (p.ty - p.sy) * k;
          if (k === 1 && !boom) { x += Math.sin(now / 260 + p.tx) * .5; y += Math.cos(now / 300 + p.ty) * .5; }
          if (boom) { x += p.vx * boom * boom * .9; y += p.vy * boom * boom * .9 + 200 * boom * boom; }
          cx.fillStyle = p.c; cx.fillRect(x, y, p.sz, p.sz);
        }
        if (t > 1.75 && !sub.classList.contains('ix-on')) sub.classList.add('ix-on');
        if (t > 2.65) sub.classList.remove('ix-on');
        if (t > 3.1) { animEnd(); if (finished) return; }
        raf = requestAnimationFrame(frame);
      })(t0);
    }
  }

  /* ---------- 2: terminal buyruqni yozadi, so'ng logotip chiqadi ---------- */
  function v2() {
    el.innerHTML = '<div class="ix-term"><div class="ix-term-bar"><i></i><i></i><i></i><span>prostudent.uz</span></div><div class="ix-term-body"></div></div>' +
      '<div class="ix-brand"><img src="' + LOGO + '" alt="" width="120" height="120"><b>Pro<em>Student</em></b><small>Zafar International School</small></div>';
    el.append(skip);
    const body = el.querySelector('.ix-term-body'), term = el.querySelector('.ix-term'), brand = el.querySelector('.ix-brand');
    const cmd = 'prostudent --start';
    const mods = ['Informatika', 'Dasturlash', 'Office', 'Robototexnika', 'Savodxonlik', 'Tez yozish'];
    let out = '<span class="ix-p">~ $</span> ', typed = 0, line = 0;
    const cur = '<span class="ix-cur"></span>';
    const pad = s => s + ' ' + '.'.repeat(Math.max(2, 16 - s.length)) + ' ';
    function render(extra) { body.innerHTML = out + (extra || '') + cur; }
    render();
    const ti = setInterval(() => {
      typed++; render(cmd.slice(0, typed));
      if (typed >= cmd.length) {
        clearInterval(ti); out += cmd + '\n';
        const li = setInterval(() => {
          if (line < mods.length) { out += '<span class="ix-dim">→</span> ' + pad(mods[line]) + '<span class="ix-ok">✓</span>\n'; line++; render(); }
          else {
            clearInterval(li); out += '<span class="ix-hi">Xush kelibsiz!</span>'; render();
            setTimeout(() => { term.classList.add('ix-gone'); brand.classList.add('ix-on'); }, 350);
            setTimeout(animEnd, 1750);
          }
        }, 130);
      }
    }, 38);
  }

  /* ---------- 3: ulkan yozuv, logotip chiziladi, parda ochiladi ---------- */
  function v3() {
    const word = 'ProStudent'.split('').map((c, i) => '<span' + (i >= 3 ? ' class="ix-g"' : '') + ' style="animation-delay:' + (1.2 + i * .04).toFixed(2) + 's">' + c + '</span>').join('');
    el.innerHTML = '<div class="ix-half ix-t"></div><div class="ix-half ix-b"></div><div class="ix-stage"><div class="ix-giant">PROSTUDENT · ZIS · PROSTUDENT</div><div class="ix-core">' +
      '<svg class="ix-hex" viewBox="0 0 120 120" aria-hidden="true"><path class="ix-hf" d="M60 6 106 32V88L60 114 14 88V32Z"/><path class="ix-hx" d="M60 6 106 32V88L60 114 14 88V32Z"/><path class="ix-bl" d="M44 44 28 60l16 16"/><path class="ix-br" d="M76 44l16 16-16 16"/><path class="ix-sl" d="M66 38 54 82"/></svg>' +
      '<div class="ix-word">' + word + '</div><div class="ix-bar"><i></i></div><div class="ix-subj"></div></div></div>';
    el.append(skip);
    const sj = el.querySelector('.ix-subj');
    let i = 0;
    sj.textContent = SUBJ[0];
    const si = setInterval(() => { i++; if (i >= SUBJ.length) { clearInterval(si); sj.textContent = 'Tayyor'; return; } sj.textContent = SUBJ[i]; }, 290);
    setTimeout(animEnd, 2750);
  }

  (V === 2 ? v2 : V === 3 ? v3 : v1)();
})();
