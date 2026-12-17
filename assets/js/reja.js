/* Kundalik: yirtma taqvim, haftalik kundalik, probka doska va fokus soati.
   Bitta qog'oz (eslatma) hamma ko'rinishda bir xil: taqvimga yopishtirilsa, haftada ham, doskada ham chiqadi.
   Ma'lumot: KM.store.s.reja = { n: [eslatmalar], f: { min, sum: { 'YYYY-MM-DD': daqiqa } }, run: taymer }.
   O'quvchida server bilan sinxronlanadi (boshqa qurilmada ham ko'rinadi). */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const S = () => KM.store.s, save = () => KM.store.save();
  const OY = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentyabr', 'Oktyabr', 'Noyabr', 'Dekabr'];
  const OYQ = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
  const HK = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  const HAF = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
  const BAYRAM = { '01-01': 'Yangi yil', '01-14': 'Vatan himoyachilari', '03-08': 'Xotin-qizlar kuni', '03-21': 'Navro\'z', '05-09': 'Xotira kuni', '09-01': 'Mustaqillik · Bilim kuni', '10-01': 'O\'qituvchilar kuni', '10-21': 'O\'zbek tili kuni', '12-08': 'Konstitutsiya kuni' };
  const RANG = [['sariq', '#ffe27a'], ['pushti', '#ffb3c7'], ['yashil', '#b6eba6'], ['moviy', '#a9d6ff'], ['zarg\'aldoq', '#ffc58f']];
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const pd = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const today = () => dk(new Date());
  const wd = d => (d.getDay() + 6) % 7;
  const uid = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const calm = () => document.documentElement.dataset.theme === 'eye' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const muted = () => { try { return localStorage.getItem('km-g-mute') === '1'; } catch (x) { return false; } };

  /* ---------- ma'lumot ---------- */
  function R() {
    const s = S(); if (!s.reja || typeof s.reja !== 'object') s.reja = {};
    const r = s.reja; if (!Array.isArray(r.n)) r.n = [];
    if (!r.f || typeof r.f !== 'object') r.f = { min: 25, sum: {} };
    if (!r.f.sum) r.f.sum = {};
    if (!r.seeded) {
      r.seeded = 1; const t = new Date(), t1 = new Date(Date.now() + 864e5);
      r.n.push(
        { id: uid(), t: 'Qog\'ozni pastga torting: oy yirtilib tushadi!', c: 0, d: dk(t), done: false, x: .06, y: .08, r: -3 },
        { id: uid(), t: 'Uyga vazifani bajarish', c: 3, d: dk(t1), done: false, x: .4, y: .18, r: 2 },
        { id: uid(), t: '25 daqiqa fokus: telefonsiz o\'qish', c: 2, d: '', done: false, x: .7, y: .1, r: -1.5 }
      );
      save();
    }
    return r;
  }
  const notes = () => R().n;
  const byDay = k => notes().filter(n => n.d === k);
  function upsert(n) { const a = notes(), i = a.findIndex(x => x.id === n.id); if (i < 0) { if (a.length >= 400) return; a.push(n); } else a[i] = n; save(); }
  function del(id) { const a = notes(), i = a.findIndex(x => x.id === id); if (i >= 0) { const [x] = a.splice(i, 1); save(); return x; } }

  /* ---------- tovush ---------- */
  let AC = null;
  const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (x) { return null; } };
  function rip() {
    if (muted()) return; const c = ac(); if (!c) return;
    const len = c.sampleRate * .42, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) { const p = i / len, crack = Math.random() < .02 ? 3 : 1; d[i] = (Math.random() * 2 - 1) * crack * Math.pow(1 - p, 1.6) * (p < .04 ? p / .04 : 1); }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.frequency.setValueAtTime(2400, c.currentTime); f.frequency.exponentialRampToValueAtTime(900, c.currentTime + .4); f.Q.value = .8;
    g.gain.value = .32; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start();
  }
  function chime() {
    if (muted()) return; const c = ac(); if (!c) return; const t = c.currentTime;
    [[784, 0], [988, .14], [1319, .28]].forEach(([fq, at]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = fq; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.18, t + at + .02); g.gain.exponentialRampToValueAtTime(.0001, t + at + 1.1); o.connect(g).connect(c.destination); o.start(t + at); o.stop(t + at + 1.2); });
  }
  const pop = () => { if (muted()) return; const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + .08); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.0001, t + .1); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .12); };

  function toast(t, act, fn) {
    $$('.pl-toast').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'pl-toast'; d.setAttribute('role', 'status');
    d.innerHTML = '<span>' + e(t) + '</span>' + (act ? '<button type="button">' + e(act) + '</button>' : '');
    if (act) d.querySelector('button').onclick = () => { fn(); d.remove(); };
    document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
  }

  /* ---------- 12 ta manzara (SVG, o'zimiz chizamiz) ---------- */
  function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const W = 1000, H = 380;
  function ridge(r, base, amp, peaky, step) {
    const ph = [r() * 6, r() * 6, r() * 6, r() * 6], f = [.004 + r() * .003, .011 + r() * .006, .03 + r() * .01, .07];
    const y = x => { let n = .5 + .28 * Math.sin(x * f[0] + ph[0]) + .14 * Math.sin(x * f[1] + ph[1]) + .06 * Math.sin(x * f[2] + ph[2]) + .02 * Math.sin(x * f[3] + ph[3]); n = Math.max(0, Math.min(1, n)); return base - amp * Math.pow(n, peaky); };
    const pts = []; for (let x = -20; x <= W + 20; x += step) pts.push(x + ',' + y(x).toFixed(1));
    return { d: 'M-20,' + H + ' L' + pts.join(' L') + ' L' + (W + 20) + ',' + H + 'Z', y };
  }
  const pine = (x, y, h, c, snow) => { const w = h * .34; return '<path fill="' + c + '" d="M' + x + ',' + (y - h) + ' L' + (x + w * .7) + ',' + (y - h * .45) + ' L' + (x + w * .4) + ',' + (y - h * .45) + ' L' + (x + w) + ',' + y + ' L' + (x - w) + ',' + y + ' L' + (x - w * .4) + ',' + (y - h * .45) + ' L' + (x - w * .7) + ',' + (y - h * .45) + 'Z"/>' + (snow ? '<path fill="#fff" opacity=".9" d="M' + x + ',' + (y - h) + ' L' + (x + w * .32) + ',' + (y - h * .74) + ' L' + (x - w * .32) + ',' + (y - h * .74) + 'Z"/>' : ''); };
  const roundTree = (x, y, h, c, c2) => '<rect x="' + (x - 2) + '" y="' + (y - h * .45) + '" width="4" height="' + h * .45 + '" fill="#5b3a29"/><circle cx="' + x + '" cy="' + (y - h * .62) + '" r="' + h * .34 + '" fill="' + c + '"/><circle cx="' + (x - h * .14) + '" cy="' + (y - h * .7) + '" r="' + h * .16 + '" fill="' + c2 + '" opacity=".7"/>';
  const birds = (r, n, x0, y0) => { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + r() * 220, y = y0 + r() * 70, w = 6 + r() * 6; s += '<path d="M' + (x - w) + ',' + (y - w * .4) + ' Q' + (x - w * .4) + ',' + (y - w * .5) + ' ' + x + ',' + y + ' Q' + (x + w * .4) + ',' + (y - w * .5) + ' ' + (x + w) + ',' + (y - w * .4) + '" fill="none" stroke="#2a2a3a" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>'; } return '<g class="pl-birds">' + s + '</g>'; };
  const dots = (r, n, col, rmax, ymax, cls) => { let s = ''; for (let i = 0; i < n; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * ymax).toFixed(0) + '" r="' + (.6 + r() * rmax).toFixed(1) + '" fill="' + col + '" opacity="' + (.4 + r() * .6).toFixed(2) + '"/>'; return '<g class="' + (cls || '') + '">' + s + '</g>'; };
  function madrasa(x, y, w, h, c, gold) {
    const pw = w * .5, px = x + (w - pw) / 2, ah = h * .62;
    let s = '<rect x="' + x + '" y="' + (y - h * .55) + '" width="' + w + '" height="' + h * .55 + '" fill="' + c + '"/>';
    s += '<rect x="' + px + '" y="' + (y - h) + '" width="' + pw + '" height="' + h + '" fill="' + c + '"/>';
    s += '<path fill="' + gold + '" opacity=".55" d="M' + (px + pw * .2) + ',' + y + ' V' + (y - ah * .7) + ' Q' + (px + pw * .2) + ',' + (y - ah) + ' ' + (px + pw / 2) + ',' + (y - ah * 1.08) + ' Q' + (px + pw * .8) + ',' + (y - ah) + ' ' + (px + pw * .8) + ',' + (y - ah * .7) + ' V' + y + 'Z"/>';
    [x - 6, x + w - 6].forEach(mx => { s += '<rect x="' + mx + '" y="' + (y - h * 1.25) + '" width="12" height="' + h * 1.25 + '" fill="' + c + '"/><path fill="' + c + '" d="M' + (mx - 3) + ',' + (y - h * 1.25) + ' h18 l-4,-8 h-10z"/>'; });
    for (let i = 0; i < 4; i++) s += '<rect x="' + (x + 8 + i * (w - 16) / 4) + '" y="' + (y - h * .4) + '" width="' + ((w - 16) / 4 - 8) + '" height="' + h * .14 + '" rx="3" fill="' + gold + '" opacity=".45"/>';
    return s;
  }
  const dome = (cx, y, rx, c, rib) => '<path fill="' + c + '" d="M' + (cx - rx) + ',' + y + ' C' + (cx - rx) + ',' + (y - rx * 1.4) + ' ' + (cx + rx) + ',' + (y - rx * 1.4) + ' ' + (cx + rx) + ',' + y + 'Z"/><path d="M' + cx + ',' + (y - rx * 1.06) + ' v-14" stroke="' + c + '" stroke-width="3"/>' + (rib ? '<path fill="none" stroke="' + rib + '" stroke-width="2" opacity=".5" d="M' + (cx - rx * .5) + ',' + y + ' Q' + (cx - rx * .4) + ',' + (y - rx) + ' ' + cx + ',' + (y - rx * 1.05) + ' M' + (cx + rx * .5) + ',' + y + ' Q' + (cx + rx * .4) + ',' + (y - rx) + ' ' + cx + ',' + (y - rx * 1.05) + '"/>' : '');

  const SC = [
    { n: 'Chimyon tongi', sky: ['#22325c', '#f4b6a0'], sun: [770, 150, 40, '#ffd9c4'], L: [[200, 150, 1.6, '#6c7fb4'], [260, 110, 1.4, '#4f6297'], [330, 60, 1, '#e9eefb']], snow: [1], x: 'pinesS', fall: 1 },
    { n: 'Archazor', sky: ['#8db8dd', '#eef4f8'], sun: [230, 110, 34, '#fffbe8'], L: [[190, 140, 1.5, '#9fb3cf'], [250, 100, 1.3, '#7f95b5'], [330, 40, 1, '#f5f8fc']], snow: [0, 1], x: 'forest' },
    { n: 'Navro\'z', sky: ['#7cc6ee', '#fff4d8'], sun: [820, 100, 40, '#ffe27a'], L: [[220, 90, 1.2, '#b7d7a8'], [270, 80, 1, '#86c27a'], [330, 50, 1, '#5fa85a']], x: 'blossom', birds: 1 },
    { n: 'Lolazor', sky: ['#9cd8f6', '#fff2e2'], sun: [180, 90, 36, '#fff3b0'], L: [[200, 120, 1.5, '#b6a6d6'], [270, 60, 1, '#9fd38a'], [320, 30, 1, '#6db35e']], x: 'tulips' },
    { n: 'Zomin', sky: ['#5db8ee', '#dff3ff'], sun: [700, 90, 38, '#fff6c8'], L: [[190, 150, 1.5, '#7db6a6'], [250, 110, 1.3, '#4f9a7e'], [320, 50, 1, '#3d8a5c']], x: 'river', birds: 1 },
    { n: 'Chorvoq oqshomi', sky: ['#ff9f62', '#ffe2b8'], sun: [520, 230, 54, '#fff1c9'], L: [[210, 120, 1.5, '#a46a8f'], [240, 80, 1.2, '#7b4d74']], x: 'lake' },
    { n: 'Saraton', sky: ['#2f9ff0', '#c4e8ff'], sun: [800, 80, 52, '#fff3a6'], L: [[230, 70, 1, '#d8c36a'], [280, 60, 1, '#c9a948'], [340, 40, 1, '#a88a32']], x: 'summer' },
    { n: 'Qizilqum', sky: ['#f69a52', '#ffe3a6'], sun: [300, 160, 60, '#fff0c0'], L: [[250, 60, 1, '#e9a35b'], [300, 70, 1, '#d98a43'], [350, 50, 1, '#c4742f']], smooth: 1, x: 'desert' },
    { n: 'Registon', sky: ['#ff8f62', '#ffd6a2'], sun: [820, 170, 50, '#fff0c6'], L: [[290, 40, 1, '#d77a52']], x: 'registon', birds: 1 },
    { n: 'Oltin kuz', sky: ['#f2bd72', '#fff1d8'], sun: [200, 120, 40, '#fff3c4'], L: [[220, 100, 1.3, '#c99a7a'], [280, 70, 1, '#b8814a'], [335, 40, 1, '#94612e']], x: 'autumn' },
    { n: 'Tumanli tog\'lar', sky: ['#aab8c6', '#eaeef2'], sun: [760, 130, 36, '#f6f3ea'], L: [[180, 140, 1.4, '#9aa9b8'], [230, 120, 1.3, '#7f90a2'], [280, 90, 1.2, '#64788c'], [330, 50, 1, '#4c5f72']], x: 'mist' },
    { n: 'Qishki kecha', sky: ['#0d1b3d', '#3e5594'], sun: [800, 90, 30, '#f8f4dc'], moon: 1, L: [[200, 150, 1.6, '#3a4d86'], [260, 110, 1.4, '#2c3d70'], [335, 45, 1, '#e6ecfa']], snow: [0, 1], x: 'school', stars: 1, fall: 1 }
  ];
  function scene(m, id) {
    const c = SC[m], r = rng(m * 977 + 13); let s = '';
    s += '<defs><linearGradient id="' + id + 'k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.sky[0] + '"/><stop offset="1" stop-color="' + c.sky[1] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + c.sun[3] + '" stop-opacity=".9"/><stop offset="1" stop-color="' + c.sun[3] + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf86"/><stop offset="1" stop-color="#6d4f86"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + 'k)"/>';
    if (c.stars) s += dots(r, 90, '#fff', 1.3, 220, 'pl-tw');
    const [sx, sy, sr, sc] = c.sun;
    s += '<g class="pl-z" style="--z:.2"><circle cx="' + sx + '" cy="' + sy + '" r="' + sr * 3.2 + '" fill="url(#' + id + 'g)" class="pl-glow"/><circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="' + sc + '"/>' + (c.moon ? '<circle cx="' + (sx + sr * .45) + '" cy="' + (sy - sr * .25) + '" r="' + sr * .9 + '" fill="' + c.sky[0] + '"/>' : '') + '</g>';
    if (c.birds) s += '<g class="pl-z" style="--z:.35">' + birds(r, 5, sx > 500 ? 140 : 560, 60) + '</g>';
    let last = null;
    c.L.forEach((l, i) => {
      const g = ridge(r, l[0], l[1], l[2], c.smooth ? 24 : (i === c.L.length - 1 ? 16 : 9)); last = g;
      let layer = '<path d="' + g.d + '" fill="' + l[3] + '"/>';
      if (c.snow && c.snow.includes(i)) { const cid = id + 'c' + i; layer += '<clipPath id="' + cid + '"><path d="' + g.d + '"/></clipPath><rect clip-path="url(#' + cid + ')" width="' + W + '" height="' + (l[0] - l[1] * .5) + '" fill="#fff" opacity=".92"/>'; }
      if (i === c.L.length - 2 && c.x === 'forest') for (let k = 0; k < 40; k++) { const x = r() * W; layer += pine(x, g.y(x) + 8, 22 + r() * 18, '#5d7f8f', 1); }
      if (i === c.L.length - 2 && c.x === 'mist') layer += '<rect y="' + (l[0] - 30) + '" width="' + W + '" height="60" fill="#fff" opacity=".35"/>';
      if (i === 0 && c.x === 'mist') layer += '<rect y="' + (l[0] - 20) + '" width="' + W + '" height="50" fill="#fff" opacity=".4"/>';
      s += '<g class="pl-z" style="--z:' + (.45 + i * .3).toFixed(2) + '">' + layer + '</g>';
    });
    const fy = x => last.y(x);
    let fg = '';
    if (c.x === 'pinesS' || c.x === 'school') for (let k = 0; k < 16; k++) { const x = r() * W; fg += pine(x, fy(x) + 14, 34 + r() * 30, c.x === 'school' ? '#1d2c55' : '#2f4a6b', 1); }
    if (c.x === 'forest') for (let k = 0; k < 22; k++) { const x = r() * W; fg += pine(x, fy(x) + 16, 40 + r() * 40, '#2e5b4a', 1); }
    if (c.x === 'school') { const x = 610, y = fy(640) + 6; fg += '<rect x="' + x + '" y="' + (y - 52) + '" width="96" height="52" fill="#a8463c"/><path d="M' + (x - 8) + ',' + (y - 52) + ' L' + (x + 48) + ',' + (y - 84) + ' L' + (x + 104) + ',' + (y - 52) + 'Z" fill="#f2f5fc"/><rect x="' + (x + 40) + '" y="' + (y - 26) + '" width="16" height="26" fill="#5b2a25"/>' + [8, 26, 62, 80].map(dx => '<rect x="' + (x + dx) + '" y="' + (y - 40) + '" width="10" height="12" fill="#ffd66b" class="pl-win"/>').join('') + '<path d="M' + (x + 76) + ',' + (y - 72) + ' v-14 h10 v8" fill="#7c3a33"/>'; }
    if (c.x === 'blossom') for (let k = 0; k < 9; k++) { const x = 40 + k * 112 + r() * 40; fg += roundTree(x, fy(x) + 10, 60 + r() * 30, k % 2 ? '#f7b6cf' : '#fbd0de', '#fff'); }
    if (c.x === 'tulips') for (let k = 0; k < 140; k++) { const x = r() * W, y = fy(x) + 10 + r() * (H - fy(x) - 10), h = 8 + (y / H) * 14, col = r() < .8 ? '#e2343f' : '#ffcf3d'; fg += '<path d="M' + x + ',' + y + ' v-' + h + '" stroke="#3f8a3a" stroke-width="1.6"/><path d="M' + (x - h * .28) + ',' + (y - h) + ' q0,-' + h * .5 + ' ' + h * .28 + ',-' + h * .45 + ' q' + h * .28 + ',-.05 ' + h * .28 + ',' + h * .45 + ' q-' + h * .28 + ',' + h * .3 + ' -' + h * .56 + ',0z" fill="' + col + '"/>'; }
    if (c.x === 'river') { fg += '<path d="M430,' + H + ' C470,330 560,320 520,300 C480,280 600,262 640,250" fill="none" stroke="#bfe9ff" stroke-width="26" stroke-linecap="round" opacity=".9"/>'; for (let k = 0; k < 14; k++) { const x = r() * W; if (Math.abs(x - 520) > 90) fg += pine(x, fy(x) + 14, 34 + r() * 34, '#2a6b45'); } }
    if (c.x === 'lake') { const ly = 250; fg += '<rect y="' + ly + '" width="' + W + '" height="' + (H - ly) + '" fill="url(#' + id + 'w)"/>'; for (let k = 0; k < 14; k++) { const w = 140 - k * 8 + r() * 30; fg += '<rect x="' + (sx - w / 2 + (r() - .5) * 30) + '" y="' + (ly + 8 + k * 9) + '" width="' + w + '" height="3" rx="1.5" fill="#fff1c9" opacity="' + (.75 - k * .04) + '"/>'; } fg += '<path d="M120,' + (ly + 40) + ' l40,0 l-6,8 l-28,0z" fill="#3d2a44"/><path d="M140,' + (ly + 40) + ' v-26 l14,22z" fill="#3d2a44"/>'; }
    if (c.x === 'summer') for (let k = 0; k < 7; k++) { const x = 80 + k * 140 + r() * 40; fg += roundTree(x, fy(x) + 10, 50 + r() * 26, '#4f9a3c', '#8bcf62'); }
    if (c.x === 'desert') { const x = 720, y = fy(720) + 4; fg += '<path d="M' + x + ',' + y + ' v-30 M' + x + ',' + (y - 18) + ' l-16,-14 M' + x + ',' + (y - 22) + ' l14,-16 M' + (x - 10) + ',' + (y - 28) + ' l-6,-10" stroke="#5a3a22" stroke-width="3" fill="none" stroke-linecap="round"/>'; const cx = 470, cy = fy(470) + 2; fg += '<path fill="#6b4226" d="M' + cx + ',' + cy + ' l2,-16 q2,-14 14,-14 q6,-10 14,0 q10,-10 16,2 l6,6 q2,-14 10,-16 l6,2 -2,6 -4,0 q-2,10 -8,14 l0,16 -3,0 0,-14 -8,0 0,14 -3,0 0,-14 -14,0 0,14 -3,0 0,-14 -8,0 0,14z"/>'; }
    if (c.x === 'registon') { const y = fy(500) + 30, col = '#3c2350', gold = '#ffd27a'; fg += dome(500, y - 118, 44, col, gold) + madrasa(150, y, 190, 150, col, gold) + madrasa(405, y, 190, 170, col, gold) + madrasa(660, y, 190, 150, col, gold) + '<rect y="' + y + '" width="' + W + '" height="' + (H - y) + '" fill="' + col + '"/>'; }
    if (c.x === 'autumn') { for (let k = 0; k < 9; k++) { const x = 30 + k * 115 + r() * 40; fg += roundTree(x, fy(x) + 10, 56 + r() * 30, ['#e0782d', '#c9452b', '#f0a73a'][k % 3], '#ffd27a'); } for (let k = 0; k < 26; k++) fg += '<ellipse class="pl-leaf" cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * 260).toFixed(0) + '" rx="5" ry="2.6" transform="rotate(' + (r() * 180).toFixed(0) + ')" fill="' + ['#e0782d', '#c9452b', '#f0a73a'][k % 3] + '" style="transform-box:fill-box;transform-origin:center"/>'; }
    if (c.x === 'mist') for (let k = 0; k < 8; k++) { const x = r() * W, y = fy(x) + 12; fg += '<path d="M' + x + ',' + y + ' v-34 M' + x + ',' + (y - 20) + ' l-10,-10 M' + x + ',' + (y - 26) + ' l9,-9" stroke="#2f3d4a" stroke-width="2.2" fill="none"/>'; }
    s += '<g class="pl-z" style="--z:1.6">' + fg + '</g>';
    if (c.fall) s += dots(r, 70, '#fff', 2.2, H, 'pl-snow');
    return '<svg class="pl-scene" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + s + '</svg>';
  }

  /* ---------- holat ---------- */
  let view = { y: new Date().getFullYear(), m: new Date().getMonth() }, weekStart = null, tab = 'taqvim', host = null, tasks = [], ticker = null, busy = false;
  const ym = (y, m) => { const d = new Date(y, m, 1); return { y: d.getFullYear(), m: d.getMonth() }; };

  /* ---------- tahrirlash oynasi ---------- */
  function editor(n, preset) {
    const isNew = !n; n = n ? Object.assign({}, n) : Object.assign({ id: uid(), t: '', c: Math.floor(Math.random() * 5), d: '', done: false, x: .1 + Math.random() * .7, y: .1 + Math.random() * .6, r: +(Math.random() * 6 - 3).toFixed(1) }, preset || {});
    const back = document.createElement('div'); back.className = 'pl-modal';
    back.innerHTML = '<form class="pl-ed" style="--nc:' + RANG[n.c][1] + '" role="dialog" aria-modal="true" aria-label="' + (isNew ? 'Yangi eslatma' : 'Eslatmani tahrirlash') + '"><span class="pl-tape" aria-hidden="true"></span>' +
      '<label class="pl-lab" for="pl-t">' + (isNew ? 'Yangi eslatma' : 'Eslatma') + '</label><textarea id="pl-t" maxlength="140" rows="3" placeholder="Masalan: Excel testiga tayyorlanish">' + e(n.t) + '</textarea>' +
      '<div class="pl-row"><span class="pl-lab">Rang</span><div class="pl-cols" role="radiogroup" aria-label="Rang">' + RANG.map((c, i) => '<button type="button" role="radio" aria-checked="' + (i === n.c) + '" aria-label="' + c[0] + '" data-c="' + i + '" style="--c:' + c[1] + '"></button>').join('') + '</div></div>' +
      '<div class="pl-row"><label class="pl-lab" for="pl-d">Sana</label><input type="date" id="pl-d" value="' + e(n.d || '') + '"><button type="button" class="pl-lnk" id="pl-nod">Sanasiz</button></div>' +
      '<div class="pl-acts">' + (isNew ? '' : '<button type="button" class="btn sm warn" id="pl-del">O\'chirish</button>') + '<span></span><button type="button" class="btn sm" id="pl-x">Bekor qilish</button><button class="btn sm pri" type="submit">Saqlash</button></div></form>';
    document.body.appendChild(back);
    const f = $('form', back), ta = $('#pl-t', back), prev = document.activeElement;
    const close = () => { back.classList.add('out'); setTimeout(() => back.remove(), 160); document.removeEventListener('keydown', key); if (prev && prev.focus) prev.focus(); };
    const key = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) f.requestSubmit(); };
    document.addEventListener('keydown', key);
    back.onclick = ev => { if (ev.target === back) close(); };
    $$('.pl-cols button', back).forEach(b => b.onclick = () => { n.c = +b.dataset.c; f.style.setProperty('--nc', RANG[n.c][1]); $$('.pl-cols button', back).forEach(x => x.setAttribute('aria-checked', String(x === b))); });
    $('#pl-nod', back).onclick = () => { $('#pl-d', back).value = ''; };
    $('#pl-x', back).onclick = close;
    if (!isNew) $('#pl-del', back).onclick = () => { const x = del(n.id); close(); render(); toast('Eslatma o\'chirildi', 'Qaytarish', () => { upsert(x); render(); }); };
    f.onsubmit = ev => { ev.preventDefault(); const t = ta.value.trim(); if (!t) { ta.focus(); return; } n.t = t; n.d = $('#pl-d', back).value || ''; upsert(n); pop(); close(); render(); };
    setTimeout(() => { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 30);
  }
  const find = id => notes().find(n => n.id === id);

  /* ---------- taqvim varag'i ---------- */
  let sid = 0;
  function sheet(y, m) {
    const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = wd(first), t = today();
    const cells = []; for (let i = 0; i < lead; i++) cells.push(null); for (let d = 1; d <= days; d++) cells.push(d); while (cells.length % 7) cells.push(null);
    const id = 'pls' + (++sid);
    return '<div class="pl-sheet" data-ym="' + y + '-' + m + '"><div class="pl-ban">' + scene(m, id) + '<div class="pl-ttl"><small>' + y + '</small><b>' + OY[m] + '</b><i>' + e(SC[m].n) + '</i></div><span class="pl-hint" aria-hidden="true">Pastga torting ↓</span></div>' +
      '<div class="pl-grid" role="grid" aria-label="' + OY[m] + ' ' + y + '"><div class="pl-wk" role="row">' + HK.map((h, i) => '<span role="columnheader"' + (i > 4 ? ' class="we"' : '') + '>' + h + '</span>').join('') + '</div>' +
      cells.map((d, i) => {
        if (!d) return '<div class="pl-c off" aria-hidden="true"></div>';
        const k = y + '-' + pad(m + 1) + '-' + pad(d), ns = byDay(k), tk = tasks.filter(a => a.k === k), bay = BAYRAM[pad(m + 1) + '-' + pad(d)];
        const items = tk.map(a => '<a class="pl-task" href="#topshiriq-' + e(a.id) + '" title="Topshiriq: ' + e(a.t) + '"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2h6l-1 4 3 3H9v5l-1 1-1-1V9H3l3-3z"/></svg>' + e(a.t) + '</a>').join('') +
          ns.slice(0, 3).map((n, j) => '<button type="button" class="pl-chip' + (n.done ? ' done' : '') + '" data-id="' + e(n.id) + '" style="--nc:' + RANG[n.c][1] + ';--r:' + ((j % 2 ? 1 : -1) * (1 + (n.t.length % 3) * .6)).toFixed(1) + 'deg">' + e(n.t) + '</button>').join('') +
          (ns.length > 3 ? '<span class="pl-more">+' + (ns.length - 3) + '</span>' : '');
        return '<div class="pl-c' + (k === t ? ' now' : '') + (i % 7 > 4 ? ' we' : '') + (k < t ? ' past' : '') + '" data-d="' + k + '" role="gridcell" tabindex="0" aria-label="' + d + ' ' + OYQ[m] + (ns.length ? ', ' + ns.length + ' ta eslatma' : '') + (bay ? ', ' + bay : '') + '"><span class="pl-dn">' + d + '</span>' + (bay ? '<span class="pl-bay">' + e(bay) + '</span>' : '') + '<div class="pl-its">' + items + '</div></div>';
      }).join('') + '</div></div>';
  }

  function todayPanel() {
    const t = new Date(), k = today(), ns = byDay(k), soon = tasks.filter(a => a.k >= k && a.k <= dk(new Date(Date.now() + 7 * 864e5)));
    return '<div class="pl-today"><div class="pl-th"><b>' + t.getDate() + '</b><div><strong>Bugun</strong><small>' + HAF[wd(t)] + ', ' + t.getDate() + ' ' + OYQ[t.getMonth()] + '</small></div></div>' +
      '<ul class="pl-tl">' + (ns.length ? ns.map(n => '<li class="' + (n.done ? 'done' : '') + '"><button type="button" class="pl-ck" data-ck="' + e(n.id) + '" aria-pressed="' + n.done + '" aria-label="Bajarildi"></button><button type="button" class="pl-tt" data-id="' + e(n.id) + '"><i style="background:' + RANG[n.c][1] + '"></i>' + e(n.t) + '</button></li>').join('') : '<li class="pl-emp">Bugunga eslatma yo\'q. Pastdan qo\'shing.</li>') + '</ul>' +
      '<form class="pl-add" data-add="' + k + '"><input maxlength="140" placeholder="+ Bugunga eslatma" aria-label="Bugunga eslatma"><button class="pl-addb" aria-label="Qo\'shish">↵</button></form>' +
      (soon.length ? '<div class="pl-soon"><b>Yaqin topshiriqlar</b>' + soon.map(a => '<a href="#topshiriq-' + e(a.id) + '"><span>' + e(a.t) + '</span><small>' + pd(a.k).getDate() + ' ' + OYQ[pd(a.k).getMonth()] + '</small></a>').join('') + '</div>' : '') +
      '</div>' + miniFocus();
  }
  function miniFocus() {
    const st = timer();
    return '<a class="pl-mini" href="#kundalik-fokus"><span class="pl-mdot' + (st.on ? ' on' : '') + '"></span><span><small>' + (st.on ? 'Fokus ketmoqda' : 'Fokus soati') + '</small><b data-mini>' + mmss(st.left) + '</b></span><span class="pl-play" aria-hidden="true">' + (st.on ? '❚❚' : '▶') + '</span></a>';
  }

  function calView(el) {
    const nx = ym(view.y, view.m + 1);
    el.innerHTML = '<div class="pl-cal-wrap"><div class="pl-cal"><div class="pl-bar"><button type="button" class="pl-nav" id="pl-prev" aria-label="Oldingi oy">‹</button><button type="button" class="pl-nav txt" id="pl-now">Bugun</button><button type="button" class="pl-nav" id="pl-next" aria-label="Keyingi oy (varaqni yirtish)">›</button></div>' +
      '<div class="pl-rings" aria-hidden="true">' + '<i></i>'.repeat(14) + '</div><div class="pl-stack"><div class="pl-under">' + sheet(nx.y, nx.m) + '</div><div class="pl-top">' + sheet(view.y, view.m) + '</div></div></div>' +
      '<aside class="pl-side">' + todayPanel() + '</aside></div>';
    $('#pl-prev', el).onclick = () => back();
    $('#pl-next', el).onclick = () => tear(0);
    $('#pl-now', el).onclick = () => { const n = new Date(); if (n.getFullYear() === view.y && n.getMonth() === view.m) return; const fwd = n.getFullYear() * 12 + n.getMonth() > view.y * 12 + view.m; if (fwd) { view = ym(n.getFullYear(), n.getMonth() - 1); $('.pl-top', el).innerHTML = sheet(view.y, view.m); $('.pl-under', el).innerHTML = sheet(n.getFullYear(), n.getMonth()); tear(0); } else { view = ym(n.getFullYear(), n.getMonth() + 1); back(); } };
    bindSheet(el); bindSide(el);
  }

  function bindSheet(el) {
    const top = $('.pl-top', el), ban = $('.pl-top .pl-ban', el);
    if (!ban) return;
    ban.onpointermove = ev => { if (calm()) return; const r = ban.getBoundingClientRect(); ban.style.setProperty('--px', ((ev.clientX - r.left) / r.width - .5).toFixed(3)); ban.style.setProperty('--py', ((ev.clientY - r.top) / r.height - .5).toFixed(3)); };
    ban.onpointerleave = () => { ban.style.setProperty('--px', 0); ban.style.setProperty('--py', 0); };
    // varaqni qo'l bilan tortib yirtish
    ban.onpointerdown = ev => {
      if (busy || ev.button > 0) return;
      const r = top.getBoundingClientRect(), side = ev.clientX - r.left > r.width / 2 ? 1 : -1, x0 = ev.clientX, y0 = ev.clientY; let a = 0, moved = false;
      top.style.transformOrigin = side > 0 ? 'top left' : 'top right'; top.style.transition = 'none';
      ban.setPointerCapture(ev.pointerId);
      ban.onpointermove = mv => { const dy = Math.max(0, mv.clientY - y0), dx = (mv.clientX - x0) * side; if (dy + Math.abs(dx) > 6) moved = true; a = side * Math.min(24, dy * .09 + Math.max(0, dx) * .04); top.style.transform = 'rotate(' + a + 'deg) translateY(' + Math.min(18, dy * .06) + 'px)'; top.classList.toggle('lift', moved); };
      const up = () => {
        ban.onpointerup = ban.onpointercancel = null; bindSheet(el);
        if (Math.abs(a) > 9) tear(a, side);
        else { top.style.transition = 'transform .45s cubic-bezier(.3,1.6,.5,1)'; top.style.transform = ''; top.classList.remove('lift'); if (!moved) nudge(top); }
      };
      ban.onpointerup = ban.onpointercancel = up;
    };
    // eslatmani boshqa kunga sudrab o'tkazish
    $$('.pl-top .pl-chip', el).forEach(ch => dragChip(ch, el));
    top.onclick = ev => {
      const ch = ev.target.closest('.pl-chip'); if (ch) { if (ch.dataset.dragged) { delete ch.dataset.dragged; return; } editor(find(ch.dataset.id)); return; }
      if (ev.target.closest('.pl-task,.pl-ban')) return;
      const c = ev.target.closest('.pl-c[data-d]'); if (!c) return;
      if (innerWidth <= 700 && byDay(c.dataset.d).length + tasks.filter(a => a.k === c.dataset.d).length) { weekStart = monday(pd(c.dataset.d)); location.hash = 'kundalik-hafta'; return; }
      editor(null, { d: c.dataset.d });
    };
    top.onkeydown = ev => { const c = ev.target.closest('.pl-c[data-d]'); if (c && (ev.key === 'Enter' || ev.key === ' ') && ev.target === c) { ev.preventDefault(); editor(null, { d: c.dataset.d }); } };
  }
  function nudge(top) { if (calm()) return; top.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(1.4deg)' }, { transform: 'rotate(-.8deg)' }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-out' }); }

  function dragChip(ch, el) {
    ch.onpointerdown = ev => {
      if (ev.button > 0) return; ev.stopPropagation();
      const x0 = ev.clientX, y0 = ev.clientY; let g = null, over = null;
      const mv = m => {
        if (!g && Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
        if (!g) { g = ch.cloneNode(true); g.className += ' pl-ghost'; g.style.width = ch.offsetWidth + 'px'; document.body.appendChild(g); ch.classList.add('src'); }
        g.style.left = m.clientX + 'px'; g.style.top = m.clientY + 'px';
        const c = document.elementFromPoint(m.clientX, m.clientY); const cell = c && c.closest('.pl-top .pl-c[data-d]');
        if (over !== cell) { if (over) over.classList.remove('drop'); over = cell; if (over) over.classList.add('drop'); }
      };
      const up = () => {
        window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        if (!g) return; g.remove(); ch.classList.remove('src'); ch.dataset.dragged = 1; setTimeout(() => delete ch.dataset.dragged, 50);
        if (over) { over.classList.remove('drop'); const n = find(ch.dataset.id); if (n && n.d !== over.dataset.d) { n.d = over.dataset.d; save(); pop(); render(); } }
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
  }

  function bindSide(el) {
    const side = $('.pl-side', el); if (!side) return;
    side.onclick = ev => {
      const ck = ev.target.closest('[data-ck]'); if (ck) { const n = find(ck.dataset.ck); if (n) { n.done = !n.done; save(); if (n.done) { pop(); burst(ck); } render(); } return; }
      const tt = ev.target.closest('.pl-tt'); if (tt) editor(find(tt.dataset.id));
    };
    $$('form.pl-add', el).forEach(f => f.onsubmit = ev => { ev.preventDefault(); const i = $('input', f), t = i.value.trim(); if (!t) return; upsert({ id: uid(), t, c: Math.floor(Math.random() * 5), d: f.dataset.add, done: false, x: .1 + Math.random() * .7, y: .1 + Math.random() * .6, r: +(Math.random() * 6 - 3).toFixed(1) }); pop(); render(); const ni = $('form.pl-add[data-add="' + f.dataset.add + '"] input'); if (ni) ni.focus(); });
  }
  function burst(at) {
    if (calm()) return; const r = at.getBoundingClientRect();
    for (let i = 0; i < 12; i++) { const p = document.createElement('i'); p.className = 'pl-spark'; p.style.left = r.left + r.width / 2 + 'px'; p.style.top = r.top + r.height / 2 + 'px'; p.style.background = RANG[i % 5][1]; document.body.appendChild(p); const a = i / 12 * Math.PI * 2, d = 26 + Math.random() * 20; p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px),calc(-50% + ' + Math.sin(a) * d + 'px)) scale(.3)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove(); }
  }

  /* Yirtish: tepada tishli chiziq qoladi, varaq aylanib, og'irlik bilan tushadi, mayda qog'oz parchalari uchadi */
  function jag(w, seed, depth) { const r = rng(seed), pts = []; for (let x = 0; x <= w; x += 7 + r() * 7) pts.push([Math.min(x, w), 2 + r() * depth]); pts.push([w, 3]); return pts; }
  function tear(a0, side) {
    const el = host && $('.pl-cal', host); if (!el || busy) return; busy = true;
    const top = $('.pl-top', el), stack = $('.pl-stack', el), w = top.offsetWidth, h = top.offsetHeight;
    const nx = ym(view.y, view.m + 1); view = nx;
    rip();
    const finish = () => {
      top.remove(); const under = $('.pl-under', el); under.className = 'pl-top';
      const nn = document.createElement('div'); nn.className = 'pl-under'; const n2 = ym(view.y, view.m + 1); nn.innerHTML = sheet(n2.y, n2.m); stack.insertBefore(nn, stack.firstChild);
      busy = false; bindSheet(host);
    };
    if (calm()) { finish(); return; }
    const edge = jag(w, view.y * 12 + view.m, 9);
    top.style.clipPath = 'polygon(' + edge.map(p => p[0] + 'px ' + p[1] + 'px').join(',') + ',' + w + 'px ' + h + 'px,0 ' + h + 'px)';
    // varaqning qoldig'i (halqa ostida)
    const stub = document.createElement('div'); stub.className = 'pl-stub';
    stub.style.clipPath = 'polygon(0 0,' + w + 'px 0,' + edge.slice().reverse().map(p => p[0] + 'px ' + (p[1] + 1) + 'px').join(',') + ')';
    stack.appendChild(stub); setTimeout(() => { stub.classList.add('go'); setTimeout(() => stub.remove(), 700); }, 900);
    // qog'oz parchalari
    const sr = stack.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const b = document.createElement('i'); b.className = 'pl-bit'; const bx = Math.random() * w;
      b.style.left = sr.left + bx + 'px'; b.style.top = sr.top + 4 + 'px'; document.body.appendChild(b);
      const vx = (Math.random() - .5) * 120, fall = 140 + Math.random() * 160, rot = (Math.random() - .5) * 720;
      b.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + vx + 'px,' + fall + 'px) rotate(' + rot + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => b.remove();
    }
    side = side || 1;
    top.style.transformOrigin = side > 0 ? 'top left' : 'top right'; top.style.transition = 'none'; top.classList.add('lift', 'fly');
    let ang = a0 || 0, x = 0, y = 0, vx = side * (60 + Math.random() * 60), vy = -40, va = side * (a0 ? 40 : 160), t0 = null, peel = !a0;
    const step = ts => {
      if (!t0) t0 = ts; const dt = Math.min(.035, (ts - (step.l || ts)) / 1000); step.l = ts; const el2 = (ts - t0) / 1000;
      if (peel && el2 < .16) { ang = side * 14 * (el2 / .16); }
      else { peel = false; vy += 2400 * dt; vx *= .995; va *= .99; x += vx * dt; y += vy * dt; ang += va * dt; }
      top.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + ang + 'deg)';
      top.style.opacity = String(Math.max(0, 1 - Math.max(0, el2 - .5) * 1.6));
      if (el2 < 1.2 && y < innerHeight + h) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
  }
  function back() {
    const el = host && $('.pl-cal', host); if (!el || busy) return; busy = true;
    const stack = $('.pl-stack', el), pv = ym(view.y, view.m - 1); view = pv;
    const nt = document.createElement('div'); nt.className = 'pl-top'; nt.innerHTML = sheet(pv.y, pv.m);
    const old = $('.pl-top', el), under = $('.pl-under', el);
    stack.appendChild(nt);
    const done = () => { under.remove(); old.className = 'pl-under'; old.style.cssText = ''; busy = false; bindSheet(host); };
    if (calm()) { done(); return; }
    nt.style.transformOrigin = 'top center';
    nt.animate([{ transform: 'translateY(-70px) rotateX(70deg)', opacity: 0 }, { transform: 'translateY(4px) rotateX(-6deg)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = done;
  }

  /* ---------- haftalik kundalik ---------- */
  function monday(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - wd(x)); return x; }
  function weekView(el) {
    const ws = weekStart || monday(new Date()), days = [...Array(7)].map((_, i) => new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + i)), t = today();
    const we = days[6], lbl = ws.getDate() + ' ' + (ws.getMonth() !== we.getMonth() ? OYQ[ws.getMonth()] + ' ' : '') + '– ' + we.getDate() + ' ' + OYQ[we.getMonth()] + ' ' + we.getFullYear();
    const block = d => { const k = dk(d), ns = byDay(k), tk = tasks.filter(a => a.k === k), bay = BAYRAM[k.slice(5)];
      return '<section class="pl-day' + (k === t ? ' now' : '') + '" data-d="' + k + '"><h3><b>' + d.getDate() + '</b>' + HAF[wd(d)] + (bay ? '<small>' + e(bay) + '</small>' : '') + '</h3><ul>' +
        tk.map(a => '<li class="pl-wt"><a href="#topshiriq-' + e(a.id) + '">Topshiriq: ' + e(a.t) + '</a></li>').join('') +
        ns.map(n => '<li class="' + (n.done ? 'done' : '') + '"><button type="button" class="pl-ck" data-ck="' + e(n.id) + '" aria-pressed="' + n.done + '" aria-label="Bajarildi" style="--nc:' + RANG[n.c][1] + '"></button><button type="button" class="pl-tt" data-id="' + e(n.id) + '">' + e(n.t) + '</button></li>').join('') +
        '</ul><form class="pl-add" data-add="' + k + '"><input maxlength="140" placeholder="+ yozish" aria-label="' + HAF[wd(d)] + 'ga eslatma"></form></section>'; };
    const free = notes().filter(n => !n.d);
    el.innerHTML = '<div class="pl-wbar"><button type="button" class="pl-nav" id="pl-wp" aria-label="Oldingi hafta">‹</button><b>' + lbl + '</b><button type="button" class="pl-nav" id="pl-wn" aria-label="Keyingi hafta">›</button><button type="button" class="pl-nav txt" id="pl-wt">Bu hafta</button></div>' +
      '<div class="pl-book"><div class="pl-page l">' + days.slice(0, 4).map(block).join('') + '</div><div class="pl-spine" aria-hidden="true">' + '<i></i>'.repeat(12) + '</div><div class="pl-page r">' + days.slice(4).map(block).join('') +
      '<section class="pl-day free"><h3>Sanasiz eslatmalar</h3><ul>' + free.map(n => '<li class="' + (n.done ? 'done' : '') + '"><button type="button" class="pl-ck" data-ck="' + e(n.id) + '" aria-pressed="' + n.done + '" aria-label="Bajarildi" style="--nc:' + RANG[n.c][1] + '"></button><button type="button" class="pl-tt" data-id="' + e(n.id) + '">' + e(n.t) + '</button></li>').join('') + '</ul><form class="pl-add" data-add=""><input maxlength="140" placeholder="+ yozish" aria-label="Sanasiz eslatma"></form></section></div></div>';
    const shift = n => { weekStart = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + n); if (!calm()) $('.pl-book', el).animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (n > 0 ? -24 : 24) + 'px)' }], { duration: 140 }).onfinish = render; else render(); };
    $('#pl-wp', el).onclick = () => shift(-7); $('#pl-wn', el).onclick = () => shift(7); $('#pl-wt', el).onclick = () => { weekStart = null; render(); };
    $('.pl-book', el).classList.add('pl-side'); bindSide(el);
  }

  /* ---------- probka doska ---------- */
  function boardView(el) {
    const ns = notes();
    el.innerHTML = '<div class="pl-wbar"><b>Doska</b><span class="muted">Qog\'ozlarni sudrab joylashtiring. Savatchaga tashlasangiz o\'chadi.</span><button type="button" class="btn sm pri" id="pl-new">+ Yangi qog\'oz</button></div>' +
      '<div class="pl-cork" id="pl-cork">' + ns.map(n => '<div class="pl-pin' + (n.done ? ' done' : '') + '" data-id="' + e(n.id) + '" tabindex="0" role="button" aria-label="' + e(n.t) + '" style="left:' + (n.x * 100).toFixed(2) + '%;top:' + (n.y * 100).toFixed(2) + '%;--nc:' + RANG[n.c][1] + ';--r:' + (n.r || 0) + 'deg"><i class="pl-tack" style="--tc:' + ['#e5383b', '#2f6bff', '#0f9d7a', '#f59f00', '#7048e8'][n.c] + '"></i><p>' + e(n.t) + '</p>' + (n.d ? '<small>' + pd(n.d).getDate() + ' ' + OYQ[pd(n.d).getMonth()] + '</small>' : '') + '</div>').join('') +
      (ns.length ? '' : '<p class="pl-cempty">Doska bo\'sh. «Yangi qog\'oz» tugmasini bosing.</p>') + '<div class="pl-bin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></div></div>';
    $('#pl-new', el).onclick = () => editor(null);
    const cork = $('#pl-cork', el), bin = $('.pl-bin', el);
    $$('.pl-pin', el).forEach(p => {
      p.onkeydown = ev => { if (ev.key === 'Enter') editor(find(p.dataset.id)); };
      p.onpointerdown = ev => {
        if (ev.button > 0) return; ev.preventDefault();
        const cr = cork.getBoundingClientRect(), pr = p.getBoundingClientRect(), ox = ev.clientX - pr.left, oy = ev.clientY - pr.top, x0 = ev.clientX, y0 = ev.clientY; let moved = false, overBin = false;
        p.setPointerCapture(ev.pointerId); cork.appendChild(p);
        p.onpointermove = m => {
          if (!moved && Math.hypot(m.clientX - x0, m.clientY - y0) < 5) return;
          if (!moved) { moved = true; p.classList.add('drag'); cork.classList.add('dragging'); }
          const nx = Math.max(0, Math.min(cr.width - p.offsetWidth, m.clientX - cr.left - ox)), ny = Math.max(0, Math.min(cr.height - p.offsetHeight, m.clientY - cr.top - oy));
          p.style.left = nx / cr.width * 100 + '%'; p.style.top = ny / cr.height * 100 + '%';
          p.style.setProperty('--sw', Math.max(-12, Math.min(12, m.movementX * .8)) + 'deg');
          const br = bin.getBoundingClientRect(); overBin = m.clientX > br.left - 10 && m.clientY > br.top - 10; bin.classList.toggle('hot', overBin);
        };
        p.onpointerup = p.onpointercancel = () => {
          p.onpointermove = p.onpointerup = p.onpointercancel = null; p.classList.remove('drag'); cork.classList.remove('dragging'); bin.classList.remove('hot'); p.style.setProperty('--sw', '0deg');
          const n = find(p.dataset.id); if (!n) return;
          if (!moved) { editor(n); return; }
          if (overBin) { const x = del(n.id); render(); toast('Qog\'oz o\'chirildi', 'Qaytarish', () => { upsert(x); render(); }); return; }
          n.x = parseFloat(p.style.left) / 100; n.y = parseFloat(p.style.top) / 100; n.r = +(Math.random() * 6 - 3).toFixed(1); p.style.setProperty('--r', n.r + 'deg'); save(); pop();
        };
      };
    });
  }

  /* ---------- fokus soati ---------- */
  function timer() {
    const r = R(), x = r.run, full = (r.f.min || 25) * 60000;
    if (!x) return { on: false, left: full, dur: full };
    const left = x.paused != null ? x.paused : Math.max(0, x.end - Date.now());
    return { on: x.paused == null, left, dur: x.dur, note: x.note };
  }
  const mmss = ms => { const s = Math.ceil(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); };
  function finishFocus() {
    const r = R(), x = r.run; if (!x) return;
    const mins = Math.round(x.dur / 60000), k = today(); r.run = null;
    r.f.sum[k] = (r.f.sum[k] || 0) + mins; r.f.n = (r.f.n || 0) + 1;
    const keys = Object.keys(r.f.sum).sort(); while (keys.length > 60) delete r.f.sum[keys.shift()];
    let xp = 0; if (!KM.isStaff() && mins >= 15) { r.f.xd = r.f.xd && r.f.xd.d === k ? r.f.xd : { d: k, n: 0 }; if (r.f.xd.n < 4) { r.f.xd.n++; xp = 5; } }
    if (x.note) { const n = find(x.note); if (n && !n.done) n.done = true; }
    save(); if (xp) { KM.store.addXP(xp); if (KM.header) KM.header(); }
    chime(); toast('Fokus tugadi: ' + mins + ' daqiqa' + (xp ? ' · +' + xp + ' XP' : '') + '. Endi 5 daqiqa dam oling!');
  }
  function tick() {
    const st = timer(), r = R();
    if (r.run && st.on && st.left <= 0) { finishFocus(); render(); return; }
    const m = $('[data-mini]'); if (m) m.textContent = mmss(st.left);
    const big = $('#pl-time'); if (big) { big.textContent = mmss(st.left); const arc = $('#pl-arc'); if (arc) arc.style.strokeDashoffset = String(arcLen * (1 - (r.run ? 1 - st.left / st.dur : 0))); document.title = (st.on ? mmss(st.left) + ' · ' : '') + 'Kundalik · ZIS ProStudent'; }
  }
  const arcLen = 2 * Math.PI * 132;
  function focusView(el) {
    const r = R(), st = timer(), min = r.f.min || 25, k = today(), todayMin = r.f.sum[k] || 0;
    const ticks = [...Array(60)].map((_, i) => { const a = i / 60 * Math.PI * 2 - Math.PI / 2, r1 = i % 5 ? 148 : 143, r2 = 154; return '<line x1="' + (160 + Math.cos(a) * r1).toFixed(1) + '" y1="' + (160 + Math.sin(a) * r1).toFixed(1) + '" x2="' + (160 + Math.cos(a) * r2).toFixed(1) + '" y2="' + (160 + Math.sin(a) * r2).toFixed(1) + '"' + (i % 5 ? '' : ' class="maj"') + '/>'; }).join('');
    const ka = (r.run ? st.dur / 60000 : min) / 60 * Math.PI * 2 - Math.PI / 2;
    const days7 = [...Array(7)].map((_, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return [HK[wd(d)], r.f.sum[dk(d)] || 0]; }), mx = Math.max(30, ...days7.map(d => d[1]));
    const open = notes().filter(n => !n.done && (n.d === k || !n.d));
    el.innerHTML = '<div class="pl-focus"><div class="pl-dialw"><svg class="pl-dial" id="pl-dial" viewBox="0 0 320 320" role="slider" tabindex="0" aria-label="Fokus vaqti, daqiqa" aria-valuemin="1" aria-valuemax="60" aria-valuenow="' + min + '"><circle cx="160" cy="160" r="132" class="pl-trk"/><circle cx="160" cy="160" r="132" class="pl-set" style="stroke-dasharray:' + arcLen + ';stroke-dashoffset:' + arcLen * (1 - (r.run ? st.dur / 60000 : min) / 60) + '"/><circle cx="160" cy="160" r="132" id="pl-arc" class="pl-prog" style="stroke-dasharray:' + arcLen + ';stroke-dashoffset:' + arcLen * (1 - (r.run ? 1 - st.left / st.dur : 0)) + '"/><g class="pl-ticks">' + ticks + '</g>' +
      (r.run ? '' : '<circle class="pl-knob" id="pl-knob" cx="' + (160 + Math.cos(ka) * 132).toFixed(1) + '" cy="' + (160 + Math.sin(ka) * 132).toFixed(1) + '" r="13"/>') + '</svg>' +
      '<div class="pl-dc"><small>' + (r.run ? (st.on ? 'Diqqat jamlanmoqda' : 'Pauza') : 'Doirani aylantirib vaqtni tanlang') + '</small><b id="pl-time">' + mmss(st.left) + '</b>' + (r.run && st.note && find(st.note) ? '<span class="pl-fn">' + e(find(st.note).t) + '</span>' : '') + '</div></div>' +
      '<div class="pl-fside"><div class="pl-fbtns"><button type="button" class="btn big pri" id="pl-go">' + (r.run ? (st.on ? 'Pauza' : 'Davom etish') : 'Boshlash') + '</button>' + (r.run ? '<button type="button" class="btn big" id="pl-rs">To\'xtatish</button>' : '') + '</div>' +
      (r.run ? '' : '<div class="pl-pre">' + [15, 25, 45, 60].map(m => '<button type="button" class="pl-chipb' + (m === min ? ' on' : '') + '" data-m="' + m + '">' + m + ' daq</button>').join('') + '</div>' +
        '<label class="pl-lab" for="pl-fnote">Nimaga e\'tibor qaratasiz?</label><select id="pl-fnote" class="inp"><option value="">Tanlanmagan</option>' + open.map(n => '<option value="' + e(n.id) + '">' + e(n.t) + '</option>').join('') + '</select>') +
      '<div class="pl-stats"><div><b>' + todayMin + '</b><small>daqiqa bugun</small></div><div><b>' + (r.f.n || 0) + '</b><small>fokus jami</small></div></div>' +
      '<div class="pl-bars" aria-label="Oxirgi 7 kun">' + days7.map(d => '<span><i style="height:' + Math.max(3, d[1] / mx * 100) + '%" title="' + d[1] + ' daqiqa"></i><small>' + d[0] + '</small></span>').join('') + '</div>' +
      (KM.isStaff() ? '' : '<p class="muted pl-fx">15 daqiqa va undan uzun fokus uchun +5 XP (kuniga 4 marta).</p>') + '</div></div>';
    const dial = $('#pl-dial', el), knob = $('#pl-knob', el);
    const setMin = m => { m = Math.max(1, Math.min(60, Math.round(m))); if (m === R().f.min) return; R().f.min = m; save(); render(); };
    if (knob) {
      const fromEv = ev => { const b = dial.getBoundingClientRect(), a = Math.atan2(ev.clientY - b.top - b.height / 2, ev.clientX - b.left - b.width / 2) + Math.PI / 2; return ((a < 0 ? a + Math.PI * 2 : a) / (Math.PI * 2)) * 60 || 60; };
      dial.onpointerdown = ev => {
        dial.setPointerCapture(ev.pointerId);
        const mv = m => { const v = Math.max(1, Math.round(fromEv(m))), a = v / 60 * Math.PI * 2 - Math.PI / 2; knob.setAttribute('cx', 160 + Math.cos(a) * 132); knob.setAttribute('cy', 160 + Math.sin(a) * 132); $('.pl-set', el).style.strokeDashoffset = arcLen * (1 - v / 60); $('#pl-time', el).textContent = pad(v) + ':00'; dial.dataset.v = v; };
        mv(ev); dial.onpointermove = mv;
        dial.onpointerup = () => { dial.onpointermove = dial.onpointerup = null; setMin(+dial.dataset.v); };
      };
      dial.onkeydown = ev => { if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') { ev.preventDefault(); setMin(min + 1); } if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { ev.preventDefault(); setMin(min - 1); } };
    }
    $$('.pl-chipb', el).forEach(b => b.onclick = () => setMin(+b.dataset.m));
    $('#pl-go', el).onclick = () => {
      const r = R();
      if (!r.run) { const dur = (r.f.min || 25) * 60000, sel = $('#pl-fnote', el); r.run = { end: Date.now() + dur, dur, paused: null, note: sel ? sel.value : '' }; ac(); }
      else if (r.run.paused == null) r.run.paused = Math.max(0, r.run.end - Date.now());
      else { r.run.end = Date.now() + r.run.paused; r.run.paused = null; }
      save(); render();
    };
    if ($('#pl-rs', el)) KM.ui.confirmBtn($('#pl-rs', el), 'Rostdan to\'xtatilsinmi?', () => { R().run = null; save(); document.title = 'Kundalik · ZIS ProStudent'; render(); });
  }

  /* ---------- sahifa ---------- */
  const TABS = [['taqvim', 'Taqvim'], ['hafta', 'Hafta'], ['doska', 'Doska'], ['fokus', 'Fokus']];
  function render() {
    if (!host) return; const body = $('#pl-body', host); if (!body) return;
    $$('.pl-tabs a', host).forEach(a => { const on = a.dataset.t === tab; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    body.className = 'pl-body pl-' + tab;
    if (tab === 'taqvim') calView(body); else if (tab === 'hafta') weekView(body); else if (tab === 'doska') boardView(body); else focusView(body);
    tick();
  }
  async function loadTasks() {
    if (KM.isStaff() || !KM.api.assignments) return;
    try { const xs = await KM.api.assignments(); tasks = xs.filter(a => a.due_at && !(a.sub && (a.sub.submitted_at || a.sub.score != null))).map(a => ({ id: a.id, t: a.title, k: dk(new Date(a.due_at)) })); if (host && tab !== 'doska' && tab !== 'fokus' && !busy) render(); } catch (x) {}
  }
  function route(h, app) {
    const sub = h.split('-')[1]; tab = TABS.some(t => t[0] === sub) ? sub : 'taqvim';
    const fresh = !host || !document.body.contains(host);
    host = app; busy = false;
    app.innerHTML = '<section class="ahead grid-bg pl-hero"><div class="wrap"><p class="pill-tag"><i></i>Rejalashtiruvchi</p><h1>Kundalik</h1><p class="lead">Oyni yirtib tashlang, rejani saqlang. Eslatmani sanaga yopishtiring: u taqvimda, haftada va doskada birdek ko\'rinadi.</p>' +
      '<nav class="pl-tabs" aria-label="Kundalik bo\'limlari">' + TABS.map(t => '<a href="#kundalik' + (t[0] === 'taqvim' ? '' : '-' + t[0]) + '" data-t="' + t[0] + '">' + t[1] + '</a>').join('') + '</nav></div></section><section class="band pl-band"><div class="wrap"><div id="pl-body"></div></div></section>';
    render();
    clearInterval(ticker); ticker = setInterval(tick, 500);
    if (fresh || !tasks.length) loadTasks();
    KM.onLeave(() => { clearInterval(ticker); ticker = null; host = null; document.title = 'ZIS ProStudent: Informatika, dasturlash va Office darslari | prostudent.uz'; });
  }
  const hd = document.getElementById('plhd-d'); if (hd) hd.textContent = new Date().getDate();
  KM.reja = { route, scene };
})();
