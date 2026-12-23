/* Viktorina qahramoni: o'quvchi shakl, rang, yuz, bosh kiyim, ko'zoynak, kiyim va buyumni o'zi tanlaydi.
   Hammasi shu yerda SVG bilan chiziladi. Kod: 'h' + 8 ta belgi (0-9a-z), tartibi PARTS bo'yicha. Masalan: h01200130 */
(function () {
  const L = '#1a1f36', W = '#fff', S = 'stroke="' + L + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
  const p = (d, f, x) => '<path d="' + d + '" fill="' + (f || 'none') + '" ' + (x == null ? S : x) + '/>';
  const c = (x, y, r, f, s) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '" ' + (s == null ? S : s) + '/>';
  const el = (x, y, a, b, f, s) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '" ' + (s == null ? S : s) + '/>';
  const two = f => f + '<g transform="matrix(-1 0 0 1 120 0)">' + f + '</g>';
  const N = '';
  /* [nom, tabiiy rang, och rang, quloqlar (bosh orqasida), yuz belgilari (bosh ustida)] */
  const CH = [
    ['Qor qoploni', '#c9d3e3', '#f4f7fc', k => two(c(31, 30, 11, k) + c(31, 30, 5, '#f3a9b5', N)), () => two(c(38, 40, 3, '#75839c', N) + c(47, 33, 2.6, '#75839c', N) + c(31, 52, 2.6, '#75839c', N)) + 'M'],
    ['Sher', '#f3b04a', '#fde3b0', k => c(60, 57, 46, '#b9612a') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => c(60 + 43 * Math.cos(i * .628), 57 + 43 * Math.sin(i * .628), 9, '#b9612a', N)).join('') + two(c(33, 30, 9, k)), () => 'M'],
    ['Tulki', '#f0803c', '#fff1e2', k => two(p('M28 48 24 13 52 28z', k) + p('M31 36 29 22 41 29z', '#5a2a22', N)), (k, l) => two(p('M25 60c10-2 24 4 35 20-14 9-33 2-35-20z', l, N)) + 'N'],
    ['Mushuk', '#8e97ad', '#f1f3f9', k => two(p('M28 48 25 14 51 28z', k) + p('M32 36 30 23 41 29z', '#f3a9b5', N)), () => two(p('M20 64 8 61M21 70 9 72', 'none')) + p('M60 25v10M52 27l2 8M68 27l-2 8', 'none', 'stroke="#5d667d" stroke-width="3" stroke-linecap="round"') + 'M'],
    ['Ayiq', '#a9713f', '#ecc997', k => two(c(31, 30, 12, k) + c(31, 30, 6, '#ecc997', N)), () => 'M'],
    ['Panda', '#ffffff', '#ffffff', () => two(c(30, 30, 12, '#2a2f45')), () => two(el(44, 57, 10, 12, '#2a2f45', N + ' transform="rotate(24 44 57)"')) + 'N'],
    ['Quyon', '#f6d7e2', '#ffffff', k => two(p('M36 36C24 14 28-4 37-4s16 18 13 36z', k) + p('M39 27c-6-13-5-22-2-22s8 10 7 22z', '#ee93ac', N)), () => 'M'],
    ['Bo\'ri', '#6f7f9e', '#e6ebf5', k => two(p('M27 48 22 12 52 27z', k) + p('M31 36 28 22 41 29z', '#3a4560', N)), (k, l) => two(p('M24 62l12 2-3 9 12-2 15 16C38 88 26 78 24 62z', l, N)) + 'N'],
    ['Burgut', '#8a5a34', '#fff7ea', k => p('M46 28 40 12l12 8 8-12 8 12 12-8-6 16z', k), (k, l) => p('M27 50c4-18 18-25 33-25s29 7 33 25c-8 6-20 2-33 8-13-6-25-2-33-8z', l, N) + 'B'],
    ['Boyqush', '#8067c4', '#e9e1ff', k => two(p('M28 42 26 13 50 27z', k)), (k, l) => two(c(45, 57, 15, l)) + 'B'],
    ['Ajdar', '#3fae7a', '#d8f5b8', k => two(p('M38 30C30 22 28 12 32 5c4 9 12 13 17 20z', '#ffd35c') + p('M26 54 9 44l4 15-6 5 20 5z', k)), () => p('M50 25l5-9 5 8 5-8 5 9', '#ffd35c') + 'M'],
    ['Robot', '#8fb7d9', '#e3f0fb', () => p('M60 24V10', 'none') + c(60, 8, 5, '#ff6b5e') + two('<rect x="15" y="48" width="10" height="20" rx="4" fill="#5e7f9e" ' + S + '/>'), () => two(c(33, 34, 2, L, N) + c(33, 80, 2, L, N)) + '-'],
    ['O\'zga sayyoralik', '#7bd05a', '#e4ffd2', k => two(p('M46 28 34 8', 'none') + c(33, 7, 6, k)), () => two(c(30, 70, 4, '#58a93d', N)) + '-'],
    ['Pingvin', '#33476f', '#ffffff', k => p('M54 25c0-9 3-13 9-15-1 5 3 6 6 5-2 5-4 7-6 10z', k), (k, l) => p('M60 38c6-8 28-6 27 18-1 17-14 30-27 30S34 73 33 56c-1-24 21-26 27-18z', l, N) + 'B']
  ];
  const CO = [['Tabiiy', null], ['Ko\'k', '#5b8cff'], ['Feruza', '#2cc3c9'], ['Yashil', '#5ec46b'], ['Sariq', '#ffd047'], ['To\'q sariq', '#ff9440'], ['Qizil', '#f2646b'], ['Pushti', '#ff8fc0'], ['Binafsha', '#a583f5'], ['Oq', '#f4f6fb'], ['Qora', '#4a5068']];
  const EY = [
    ['Oddiy', two(c(45, 57, 5, L, N) + c(46.8, 55, 1.7, W, N))],
    ['Katta', two(c(45, 57, 8.5, W) + c(46, 58, 4.8, L, N) + c(48, 55.5, 1.7, W, N))],
    ['Quvnoq', two(p('M38 59c3-7 11-7 14 0', 'none', 'stroke="' + L + '" stroke-width="3.6" stroke-linecap="round"'))],
    ['Ko\'z qisish', c(45, 57, 5, L, N) + c(46.8, 55, 1.7, W, N) + p('M68 58c4-3 9-3 13 0', 'none', 'stroke="' + L + '" stroke-width="3.6" stroke-linecap="round"')],
    ['Yulduz', two(p('M45 47l3 6.500 7 .8-5.200 4.800 1.400 7L45 62.600l-6.200 3.500 1.400-7-5.200-4.800 7-.8z', '#ffc83d'))],
    ['Dadil', two(c(45, 59, 5, L, N) + c(46.8, 57, 1.7, W, N) + p('M36 48l15 5', 'none', 'stroke="' + L + '" stroke-width="4" stroke-linecap="round"'))],
    ['Uyqusiragan', two(c(45, 58, 7.500, W) + c(45, 61, 4, L, N) + p('M36.500 57c1-11 16-11 17 0z', '#0003'))]
  ];
  const MO = [
    ['Tabassum', p('M52 74c4 6 12 6 16 0', 'none', 'stroke="' + L + '" stroke-width="3" stroke-linecap="round"')],
    ['Kulgi', p('M50 72h20c0 15-20 15-20 0z', '#7c1f34') + p('M55 80c3-3 7-3 10 0-2 4-8 4-10 0z', '#ff7b8f', N)],
    ['Til', p('M50 73c5 5 15 5 20 0', 'none') + p('M58 76h9v5c0 6-9 6-9 0z', '#ff7b8f')],
    ['Hayron', el(60, 77, 4.500, 5.500, '#7c1f34')],
    ['Tishlar', p('M49 72h22c0 12-22 12-22 0z', W) + p('M56 73v7M64 73v7', 'none', 'stroke="' + L + '" stroke-width="1.800"')],
    ['Jiddiy', p('M53 76h14', 'none', 'stroke="' + L + '" stroke-width="3" stroke-linecap="round"')]
  ];
  const HA = [
    ['Yo\'q', ''],
    ['Do\'ppi', p('M31 31c3-15 12-21 29-21s26 6 29 21c-16 5-42 5-58 0z', '#16213f') + p('M31 31c16 5 42 5 58 0l-1-6c-16 5-40 5-56 0z', '#16213f') + [43, 60, 77].map(x => p('M' + x + ' 15c5 2 5 7 0 9-5-2-5-7 0-9z', W, N)).join('') + p('M36 30l4-3 4 4 4-3 4 4 4-3 4 4 4-3 4 3 4-4 4 3 4-4 4 3', 'none', 'stroke="#fff" stroke-width="1.700"')],
    ['Toj', p('M33 31 29 7l15 10L60 2l16 15 15-10-4 24c-16 5-38 5-54 0z', '#ffc83d') + c(60, 22, 4, '#e0455a') + c(43, 24, 2.800, '#2f6bff') + c(77, 24, 2.800, '#2f6bff')],
    ['Qishki qalpoq', p('M30 32C29 9 45 3 60 3s31 6 30 29z', '#e0455a') + '<rect x="26" y="25" width="68" height="12" rx="6" fill="#fff" ' + S + '/>' + c(60, 1, 8, W)],
    ['Kepka', p('M31 31C31 12 45 6 60 6s29 6 29 25z', '#2f6bff') + p('M58 30c18-3 36-1 47 7-15 1-32 0-47-2z', '#1c47b8') + c(60, 7, 3, '#1c47b8')],
    ['Bitiruvchi', p('M38 20v14c13 6 31 6 44 0V20z', '#262c47') + p('M60 3 100 18 60 32 20 18z', '#343c60') + p('M60 18l32 5v14', 'none', 'stroke="#ffc83d" stroke-width="3" stroke-linecap="round"') + c(92, 39, 4, '#ffc83d')],
    ['Sehrgar', p('M36 29C44 20 50 2 66-12c-2 9 1 13 6 17-1 9 6 19 12 24z', '#6b4bd8') + el(60, 30, 42, 7, '#5638b8') + p('M60 8l2 4 4 .6-3 3 .8 4.400L60 18l-3.800 2 .8-4.400-3-3 4-.6z', '#ffc83d', N) + c(70, 23, 2, '#ffc83d', N)],
    ['Naushnik', p('M24 56C20 6 100 6 96 56', 'none', 'stroke="' + L + '" stroke-width="10" stroke-linecap="round"') + p('M24 56C20 6 100 6 96 56', 'none', 'stroke="#ff6b5e" stroke-width="5" stroke-linecap="round"') + two('<rect x="15" y="46" width="15" height="26" rx="7" fill="#ff6b5e" ' + S + '/>')],
    ['Bayram qalpog\'i', p('M41 30 60-9l19 39c-11 5-27 5-38 0z', '#19b5c4') + p('M49 14l18 7M45 24l12 6', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') + c(60, -8, 6, '#ffc83d')],
    ['Gulchambar', [30, 45, 60, 75, 90].map((x, i) => { const y = [33, 24, 20, 24, 33][i], f = ['#ff8fc0', '#ffd047', '#ff6b5e', '#ffd047', '#ff8fc0'][i]; return [0, 1, 2, 3, 4].map(k => c(x + 5.500 * Math.cos(k * 1.257), y + 5.500 * Math.sin(k * 1.257), 4.200, f, 'stroke="' + L + '" stroke-width="1.200"')).join('') + c(x, y, 3.400, W, N); }).join('')],
    ['Skafandr', c(60, 55, 47, '#bfe3ff44', 'stroke="' + L + '" stroke-width="7"') + c(60, 55, 47, 'none', 'stroke="#eef3fb" stroke-width="4"') + p('M28 40c4-10 11-17 20-20', 'none', 'stroke="#ffffffcc" stroke-width="5" stroke-linecap="round"') + p('M106 46V22', 'none') + c(106, 20, 4, '#ff6b5e')]
  ];
  const GL = [
    ['Yo\'q', ''],
    ['Dumaloq', two(c(45, 57, 11, '#ffffff55', 'stroke="' + L + '" stroke-width="3"')) + p('M56 56c3-2 5-2 8 0', 'none')],
    ['Quyosh', p('M30 50h60v5c0 13-24 15-28 3h-4c-4 12-28 10-28-3z', '#1b2036') + p('M36 54l6 6M70 54l6 6', 'none', 'stroke="#fff8" stroke-width="3" stroke-linecap="round"')],
    ['Yulduzli', two(p('M45 42l4.500 9.500 10 1.200-7.500 7 2 10.300-9-5-9 5 2-10.300-7.500-7 10-1.200z', '#ff8fc0dd')) + p('M57 56h6', 'none')],
    ['Kvadrat', two('<rect x="33" y="47" width="23" height="20" rx="5" fill="#ffffff55" stroke="#e0455a" stroke-width="4"/>') + p('M56 55h8', 'none', 'stroke="#e0455a" stroke-width="4"')],
    ['VR', '<rect x="27" y="44" width="66" height="27" rx="11" fill="#eef3fb" ' + S + '/><rect x="33" y="49" width="54" height="16" rx="7" fill="#23294a"/>' + p('M39 61l9-9M47 62l9-9', 'none', 'stroke="#19b5c4" stroke-width="3" stroke-linecap="round"')],
    ['Niqob', '<path fill-rule="evenodd" d="M24 50c14-7 26-4 36 1 10-5 22-8 36-1-1 16-10 20-21 18-7-1-11-5-15-5s-8 4-15 5c-11 2-20-2-21-18zM45 50a7.500 7.500 0 1 0 .1 0zM75 50a7.500 7.500 0 1 0 .1 0z" fill="#e0455a" ' + S + '/>']
  ];
  /* [nom, orqada, oldida] — tana: (60,110), eni ~46 */
  const OU = [
    ['Yo\'q', '', ''],
    ['Futbolka', '', p('M39 96c12 6 30 6 42 0l4 30c-14 7-36 7-50 0z', '#2f6bff') + p('M60 103l2.600 5.400 6 .8-4.400 4 1.100 5.800-5.300-2.800-5.300 2.800 1.100-5.800-4.400-4 6-.8z', '#ffc83d', N)],
    ['Chopon', '', p('M38 95c14 6 30 6 44 0l6 40c-17 7-39 7-56 0z', '#19a3b5') + ['M43 98l-4 38', 'M50 100l-2 39', 'M70 100l2 39', 'M77 98l4 38'].map((d, i) => p(d, 'none', 'stroke="' + (i % 2 ? '#ffd047' : '#e0455a') + '" stroke-width="4"')).join('') + p('M53 99l7 12 7-12', W) + p('M60 111v29', 'none') + p('M33 120c17 6 37 6 54 0l1 7c-18 6-38 6-56 0z', '#e0455a') + p('M62 125l9 13M60 125l-2 14', 'none', 'stroke="#e0455a" stroke-width="5" stroke-linecap="round"')],
    ['Sharf', '', p('M36 90c14 9 34 9 48 0l2 10c-16 9-36 9-52 0z', '#e0455a') + p('M70 98l12-3 5 26-12 3z', '#e0455a') + p('M73 107l12-3M75 115l12-3', 'none', 'stroke="#fff" stroke-width="3"')],
    ['Qahramon plashi', p('M40 92C22 104 14 130 12 146c14-5 22 4 34-1h28c12 5 20-4 34 1-2-16-10-42-28-54z', '#e0455a'), p('M40 93c12 7 28 7 40 0', 'none', 'stroke="#ffc83d" stroke-width="6" stroke-linecap="round"') + c(60, 100, 5.500, '#ffc83d')],
    ['Kostyum', '', p('M39 96c12 6 30 6 42 0l4 31c-14 7-36 7-50 0z', '#262c47') + p('M50 99l10 20 10-20z', W) + p('M57 102h6l2 13-5 6-5-6z', '#e0455a')],
    ['Kapalak bo\'yinbog\'', '', p('M60 97l-15-7v15zM60 97l15-7v15z', '#ffc83d') + c(60, 97, 4, '#ff9440')],
    ['Ryukzak', p('M34 96h52l3 32H31z', '#ff9440'), two(p('M44 95c-3 10-3 22-1 33', 'none', 'stroke="' + L + '" stroke-width="8" stroke-linecap="round"') + p('M44 95c-3 10-3 22-1 33', 'none', 'stroke="#ff9440" stroke-width="4" stroke-linecap="round"'))],
    ['Medal', '', p('M44 94l16 20 16-20', 'none', 'stroke="#2f6bff" stroke-width="6" stroke-linejoin="round"') + c(60, 117, 9, '#ffc83d') + p('M58 113l3-1v10', 'none')]
  ];
  /* buyum o'ng qo'lda: (96,112) */
  const IT = [
    ['Yo\'q', ''],
    ['Kitob', p('M84 98l12 4 12-4v22l-12 4-12-4z', '#19a3b5') + p('M96 102v22', 'none') + p('M88 106l5 1.500M99 107.500l5-1.500M88 112l5 1.500', 'none', 'stroke="#fff" stroke-width="2"')],
    ['To\'p', c(99, 108, 13, W) + p('M99 101l6 4.500-2.300 7h-7.400L93 105.500z', L, N) + p('M99 95v6M111 103l-6 2.500M106 119l-3.300-6.500M92 119l3.300-6.500M87 103l6 2.500', 'none', 'stroke="' + L + '" stroke-width="2"')],
    ['Raketa', p('M98 80c10 8 11 22 7 34H91c-4-12-3-26 7-34z', W) + c(98, 98, 4.500, '#2f6bff') + p('M91 106l-7 11 8-1zM105 106l7 11-8-1z', '#e0455a') + p('M94 116l4 12 4-12z', '#ffc83d')],
    ['Gitara', '<g transform="rotate(28 96 110)">' + p('M93 78h6v26h-6z', '#6b3f22') + p('M91 72h10v8H91z', '#3b2213') + p('M96 100c10-3 13 6 9 11 7 7 1 18-9 18s-16-11-9-18c-4-5-1-14 9-11z', '#e8893a') + c(96, 114, 4, '#3b2213', N) + p('M96 80v43', 'none', 'stroke="#fff" stroke-width="1"') + '</g>'],
    ['Kubok', p('M87 93H75c0 11 6 15 13 15M109 93h12c0 11-6 15-13 15', 'none') + p('M86 89h24c0 17-4 24-12 25-8-1-12-8-12-25z', '#ffc83d') + p('M98 114v7M90 124h16', 'none', 'stroke="' + L + '" stroke-width="6" stroke-linecap="round"')],
    ['Noutbuk', p('M83 97h29v20H83z', '#23294a') + p('M89 103l-3 4 3 4M106 103l3 4-3 4M99 102l-3 10', 'none', 'stroke="#7be0a6" stroke-width="2" stroke-linecap="round"') + p('M78 117h39l-3 6H81z', '#c3cde2')],
    ['Chaqmoq', p('M103 84 87 108h10l-4 18 17-25h-10z', '#ffc83d')],
    ['Sharlar', p('M97 112 90 82M97 112l8-32M97 112l1-42', 'none', 'stroke="' + L + '" stroke-width="1.800"') + el(88, 70, 9, 11, '#ff6b5e') + el(107, 68, 9, 11, '#2f6bff') + el(98, 56, 9, 11, '#ffc83d')]
  ];
  const PARTS = [['Qahramon', CH], ['Rang', CO], ['Ko\'z', EY], ['Og\'iz', MO], ['Bosh kiyim', HA], ['Ko\'zoynak', GL], ['Kiyim', OU], ['Buyum', IT]];
  const parse = code => { if (!/^h[0-9a-z]{8}$/.test(code || '')) return null; const v = [...code.slice(1)].map(x => parseInt(x, 36)); return v.every((x, i) => x < PARTS[i][1].length) ? v : null; };
  const make = v => 'h' + v.map(x => x.toString(36)).join('');
  /* Ismdan doimiy, lekin har xil boshlang'ich qahramon */
  const seed = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; return make(PARTS.map((q, i) => { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const n = q[1].length; return i === 1 ? ((h >>> 8) % 3 ? 0 : (h >>> 12) % n) : i >= 4 && (h >>> 6) % 5 < 2 ? 0 : (h >>> 10) % n; })); };
  const rand = () => seed(Math.random() + ':' + Date.now());
  /* o.head: faqat bosh (kichik belgi uchun), aks holda butun bo'y */
  function svg(code, o) {
    const v = parse(code) || parse(seed(code || '')), C = CH[v[0]], k = CO[v[1]][1] || C[1], l = C[2], bot = v[0] === 11;
    const head = bot ? '<rect x="25" y="25" width="70" height="63" rx="15" fill="' + k + '" ' + S + '/><rect x="31" y="42" width="58" height="42" rx="10" fill="' + l + '"/>' : el(60, 57, 36, 33, k);
    const f = C[4](k, l), kind = f.slice(-1), nose = p('M55 66c3-2.500 7-2.500 10 0-1 4-9 4-10 0z', L, N);
    const face = f.slice(0, -1) + (kind === 'M' ? el(60, 72, 15, 11, l, N) + nose : kind === 'N' ? nose : kind === 'B' ? p('M53 64c4-4 10-4 14 0l-7 9z', '#ffb02e') : '');
    const mouth = kind === 'B' ? '<g transform="translate(0 5)">' + MO[v[3]][1] + '</g>' : MO[v[3]][1];
    const H = '<g class="hh">' + C[3](k) + head + face + '<g class="he">' + EY[v[2]][1] + '</g>' + mouth + GL[v[5]][1] + HA[v[4]][1] + '</g>';
    if (o && o.head) return '<svg class="qhr" viewBox="3 -15 114 114" aria-hidden="true">' + H + '</svg>';
    const arm = '<path d="M41 101c-9 4-15 11-17 20" fill="none" stroke="' + L + '" stroke-width="15" stroke-linecap="round"/><path d="M41 101c-9 4-15 11-17 20" fill="none" stroke="' + k + '" stroke-width="10" stroke-linecap="round"/>';
    return '<svg class="qhr" viewBox="0 -18 124 176" aria-hidden="true"><ellipse class="hs" cx="60" cy="152" rx="32" ry="5" fill="#0005"/><g class="hb">' + OU[v[6]][1] + two(p('M44 134h14v13c0 4-20 5-20 0 0-4 6-4 6-6z', k)) +
      '<g class="ha l">' + arm + '</g><g class="ha r"><g transform="matrix(-1 0 0 1 120 0)">' + arm + '</g>' + IT[v[7]][1] + '</g>' + p('M60 88c17 0 27 14 27 31 0 15-10 23-27 23s-27-8-27-23c0-17 10-31 27-31z', k) + el(60, 121, 16, 17, l, N) + OU[v[6]][2] + H + '</g></svg>';
  }
  KM.hero = { PARTS, svg, seed, rand, parse, make };
})();
