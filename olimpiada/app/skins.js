/* 6–11-sinflar uchun alohida xarita modellari (5-sinf eski orollar xaritasida qoladi).
   Har bir skin: noun (orol o'rniga so'z), poss (nomga qo'shiladigan), sea/sea2, css, logo, final, map(c) */
(function () {
  const F = "Nunito, system-ui, sans-serif", FB = "Baloo 2, system-ui, sans-serif", FM = "JetBrains Mono, ui-monospace, monospace";
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const wrap = (c, w, x, inner) => `<g class="isl" tabindex="0" role="button" aria-label="${w.n}. ${c.esc(w.name)}, ${c.S.stars[w.id] || 0} yulduz" data-w="${w.id}"><g class="top-g">${inner}</g></g>`;
  const fin = (label, inner) => `<g class="isl" tabindex="0" role="button" aria-label="${label}: Chempion testi" data-w="exam"><g class="top-g">${inner}</g></g>`;
  const starsT = (x, y, s, on, off, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs || 24}" fill="${on}" letter-spacing="2">${"★".repeat(s)}<tspan fill="${off}">${"★".repeat(3 - s)}</tspan></text>`;
  const badge = (x, y, w, fg) => `<circle cx="${x}" cy="${y}" r="14" fill="${w.color}" stroke="${fg || "#fff"}" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="${FB}" font-weight="800" font-size="17" fill="#fff">${w.n}</text>`;
  const crown = (c, w, x, y) => c.S.crowns[w.id] ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="24">👑</text>` : "";
  const tag = (x, y, bg, fg, font, txt) => `<g class="ntag"><rect x="${x - 44}" y="${y}" width="88" height="26" rx="13" fill="${bg}"/><text x="${x}" y="${y + 18}" text-anchor="middle" font-family="${font || F}" font-weight="800" font-size="14" fill="${fg}">${txt || "Keyingi"}</text></g>`;
  const name = (x, y, t, fill, font, fs) => `<text class="nm" x="${x}" y="${y}" text-anchor="middle" font-family="${font || F}" font-weight="800" font-size="${fs || 19}" fill="${fill}">${t}</text>`;
  const icon = (c, w, x, y, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs || 30}">${c.ICON[w.id] || w.n}</text>`;
  const pill = (x, y, t, s, bg, stroke, fill, font, starOn) => { const wd = Math.round(t.length * (font === FM ? 9.6 : 9) + 30);
    return `<g class="nm"><rect x="${x - wd / 2}" y="${y}" width="${wd}" height="30" rx="15" fill="${bg}" stroke="${stroke}" stroke-width="2"/><text x="${x}" y="${y + 21}" text-anchor="middle" font-family="${font || F}" font-weight="800" font-size="15" fill="${fill}">${t}</text></g>`; };
  const svg = (body, defs) => `<svg viewBox="0 0 1220 420" role="img" aria-label="Sarguzasht xaritasi"><defs>${defs || ""}<clipPath id="mclip"><rect width="1220" height="420" rx="28"/></clipPath></defs><g clip-path="url(#mclip)">${body}</g></svg>`;
  const glow = (id, sd) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const blur = (id, sd) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
  const done = (c, i) => (c.S.stars[c.W[i].id] || 0) >= 1;
  const orth = (a, b) => { const mx = (a[0] + b[0]) / 2; return `M${a[0]} ${a[1]}H${mx}V${b[1]}H${b[0]}`; };

  const CSS = `.tw{animation:tw 2.6s ease-in-out infinite}@keyframes tw{50%{opacity:.15}}
.flow{stroke-dasharray:6 16;animation:flow 1.1s linear infinite}@keyframes flow{to{stroke-dashoffset:-44}}
.spin{animation:spin 14s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes spin{to{transform:rotate(360deg)}}
.blink{animation:blink 1s steps(2) infinite}@keyframes blink{50%{opacity:0}}
.ntag{animation:bob 1.6s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-4px)}}
.isl:focus-visible .ring{stroke:#ffd166!important;stroke-width:8!important}
.top{position:relative;overflow:hidden}.top>.wrap{position:relative}`;

  const SK = {};

  /* ===== 6-sinf: Kosmik ekspeditsiya ===== */
  SK[6] = { noun: "sayyora", poss: "sayyorasi", sea: "#4f46e5", sea2: "#8b5cf6", model: "Kosmik ekspeditsiya",
    css: `.top{background:radial-gradient(ellipse 60% 90% at 85% 0%,#5b21b6aa,transparent),radial-gradient(ellipse 50% 80% at 0% 100%,#1d4ed855,transparent),linear-gradient(165deg,#070b24,#1a1050)}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#1e1b4b"/><path d="M32 8c9 8 12 20 9 32H23C20 28 23 16 32 8z" fill="#fff"/><circle cx="32" cy="26" r="5" fill="#38bdf8" stroke="#1e1b4b" stroke-width="2"/><path d="M23 40l-7 8 9-2M41 40l7 8-9-2" fill="#f43f5e"/><path d="M27 42q5 14 10 0" fill="#fbbf24"/></svg>`,
    map(c) {
      const R = rng(7), cx = 610, cy = 215, P = [[330, 318], [130, 235], [255, 100], [470, 70], [790, 72], [1085, 175], [870, 318]];
      const orb = (() => { const n = P.length; let d = `M${P[0][0]} ${P[0][1]}`; for (let i = 0; i < n; i++) { const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
        d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(0)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(0)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(0)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(0)} ${p2[0]} ${p2[1]}`; } return d; })();
      let bg = "";
      for (let i = 0; i < 120; i++) bg += `<circle ${i % 6 ? "" : 'class="tw" '}cx="${(R() * 1220) | 0}" cy="${(R() * 420) | 0}" r="${(R() * 1.6 + .5).toFixed(1)}" fill="#fff" opacity="${(R() * .6 + .3).toFixed(2)}"${i % 6 ? "" : ` style="animation-delay:${(R() * 2.6).toFixed(1)}s"`}/>`;
      let defs = blur("nb", 40) + glow("sg", 10) + `<linearGradient id="spbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#060a22"/><stop offset="1" stop-color="#1c0f4f"/></linearGradient>
        <radialGradient id="shine" cx=".32" cy=".28" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
        <radialGradient id="sun" cx=".4" cy=".35"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#fbbf24"/><stop offset="1" stop-color="#f97316"/></radialGradient>`;
      let orbitDone = "", nodes = "";
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0, nx = P[i + 1] || [cx, cy];
        if (i < 6 && done(c, i)) orbitDone += `<path d="M${x} ${y}L${nx[0]} ${nx[1]}" stroke="#a5b4fc" stroke-width="3" class="flow" fill="none" opacity=".9"/>`;
        nodes += wrap(c, w, x, `${i === c.nextI ? `<circle class="pulse" cx="${x}" cy="${y}" r="54" fill="none" stroke="#67e8f9" stroke-width="4"/>` : ""}
          <circle cx="${x}" cy="${y}" r="52" fill="${w.color}" opacity=".22" filter="url(#nb)"/>
          ${i % 2 ? "" : `<ellipse cx="${x}" cy="${y}" rx="62" ry="13" fill="none" stroke="#ffffff55" stroke-width="5" transform="rotate(-16 ${x} ${y})"/>`}
          <circle class="ring" cx="${x}" cy="${y}" r="38" fill="${w.color}" stroke="#ffffff66" stroke-width="2"/><circle cx="${x}" cy="${y}" r="38" fill="url(#shine)"/>
          ${icon(c, w, x, y + 10, 28)}${badge(x + 30, y - 32, w)}${crown(c, w, x - 30, y - 34)}
          ${i === c.nextI ? tag(x, Math.max(6, y - 82), "#67e8f9", "#082f49", F, "🚀 Keyingi") : ""}
          ${starsT(x, y + 64, s, "#fde047", "#ffffff40", 22)}${name(x, y + 88, c.esc(w.short), "#e0e7ff")}`); });
      const sunI = fin("Yulduz", `<circle cx="${cx}" cy="${cy}" r="78" fill="#fb923c" opacity=".35" filter="url(#nb)"/><circle class="ring spin" cx="${cx}" cy="${cy}" r="58" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="4 10"/>
        <circle cx="${cx}" cy="${cy}" r="44" fill="url(#sun)" filter="url(#sg)"/><text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="34">🏆</text>${name(cx, cy + 84, "Chempion yulduzi", "#fde68a", FB, 20)}`);
      return svg(`<rect width="1220" height="420" fill="url(#spbg)"/><ellipse cx="200" cy="90" rx="260" ry="90" fill="#7c3aed" opacity=".35" filter="url(#nb)"/><ellipse cx="1050" cy="360" rx="280" ry="90" fill="#db2777" opacity=".22" filter="url(#nb)"/>${bg}
        <path d="${orb}" fill="none" stroke="#c7d2fe" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 9"/>
        <ellipse cx="${cx}" cy="${cy}" rx="200" ry="70" fill="none" stroke="#c7d2fe" stroke-opacity=".15" stroke-width="2"/>
        ${orbitDone}<path d="M${P[6][0]} ${P[6][1]}Q${cx + 120} ${cy + 90} ${cx + 40} ${cy + 40}" stroke="#fde68a" stroke-width="3" stroke-dasharray="2 10" fill="none" opacity=".7"/>${sunI}${nodes}`, defs);
    } };

  /* ===== 7-sinf: Kod metropoliteni ===== */
  SK[7] = { noun: "bekat", poss: "bekati", sea: "#dc2626", sea2: "#f97316", model: "Kod metropoliteni",
    css: `.top{background:linear-gradient(180deg,#0f172a,#1e293b)}.top::after{content:"";position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(90deg,#ef4444,#f97316,#eab308,#22c55e,#06b6d4,#6366f1,#a855f7)}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#dc2626"/><circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 43V22l14 15 14-15v21" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>`,
    map(c) {
      const R = rng(11), P = [[105, 290], [275, 290], [395, 175], [565, 175], [685, 290], [855, 290], [975, 175]], E = [1135, 175];
      let bg = "";
      for (let x = 0; x < 1220; x += 60) bg += `<path d="M${x} 0V420" stroke="#ffffff07" stroke-width="2"/>`;
      for (let y = 0; y < 420; y += 60) bg += `<path d="M0 ${y}H1220" stroke="#ffffff07" stroke-width="2"/>`;
      let city = "", x = 0; while (x < 1220) { const w = 30 + R() * 50, h = 30 + R() * 70; city += `<rect x="${x}" y="${420 - h}" width="${w}" height="${h}" fill="#0b1222"/>`;
        for (let wy = 420 - h + 8; wy < 410; wy += 14) for (let wx = x + 6; wx < x + w - 8; wx += 12) if (R() > .55) city += `<rect x="${wx | 0}" y="${wy | 0}" width="5" height="6" fill="#fde68a" opacity="${(.3 + R() * .5).toFixed(2)}"/>`;
        x += w + 4; }
      const deco = `<path d="M0 90H380L470 30H1220" stroke="#64748b" stroke-opacity=".35" stroke-width="10" fill="none"/><path d="M820 0V60L760 120V420" stroke="#64748b" stroke-opacity=".25" stroke-width="10" fill="none"/>
        <path d="M-20 250C200 230 300 420 620 400S1000 250 1240 300" stroke="#1d4ed8" stroke-opacity=".28" stroke-width="40" fill="none"/>`;
      let lines = "", nodes = "";
      const pts = [...P, E];
      for (let i = 0; i < 7; i++) { const a = pts[i], b = pts[i + 1];
        lines += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${c.W[i].color}" stroke-width="16" stroke-linecap="round"/>`;
        if (done(c, i)) lines += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-opacity=".7" stroke-width="3" class="flow"/>`; }
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0, up = y < 240;
        nodes += wrap(c, w, x, `${i === c.nextI ? `<circle class="pulse" cx="${x}" cy="${y}" r="44" fill="none" stroke="#fde047" stroke-width="5"/>` : ""}
          <circle class="ring" cx="${x}" cy="${y}" r="32" fill="#fff" stroke="${w.color}" stroke-width="9"/>${icon(c, w, x, y + 10, 27)}
          ${badge(x + 30, y - 28, w)}${crown(c, w, x - 30, y - 30)}
          ${pill(x, up ? y - 104 : y + 46, c.esc(w.short), s, "#0b1222e6", w.color, "#fff", F, "#fde047")}
          ${starsT(x, up ? y - 50 : y + 100, s, "#fde047", "#ffffff80", 20)}
          ${i === c.nextI ? tag(x, up ? y - 140 : y - 82, "#fde047", "#3b2a00", F, "🚇 Keyingi") : ""}`); });
      const [ex, ey] = E;
      const f = fin("Markaziy vokzal", `<rect class="ring" x="${ex - 62}" y="${ey - 40}" width="124" height="80" rx="40" fill="#fff" stroke="#0f172a" stroke-width="7"/>
        <circle cx="${ex - 24}" cy="${ey}" r="12" fill="#ef4444"/><circle cx="${ex}" cy="${ey}" r="12" fill="#eab308"/><circle cx="${ex + 24}" cy="${ey}" r="12" fill="#22c55e"/>
        <text x="${ex}" y="${ey - 50}" text-anchor="middle" font-size="36">🏆</text>${name(ex, ey + 68, "Markaziy vokzal", "#fde68a", FB, 20)}`);
      return svg(`<rect width="1220" height="420" fill="#111a2e"/>${bg}${deco}${city}
        <circle cx="44" cy="44" r="22" fill="#dc2626"/><text x="44" y="53" text-anchor="middle" font-family="${FB}" font-weight="800" font-size="26" fill="#fff">M</text>
        <text x="76" y="40" font-family="${F}" font-weight="800" font-size="14" fill="#cbd5e1">Olimpiada liniyasi</text><text x="76" y="58" font-family="${F}" font-size="12" fill="#94a3b8">7 bekat → Markaziy vokzal</text>
        ${lines}${nodes}${f}`);
    } };

  /* ===== 8-sinf: Elektron plata ===== */
  SK[8] = { noun: "modul", poss: "moduli", sea: "#059669", sea2: "#10b981", model: "Elektron plata",
    css: `.top{background:radial-gradient(#ffffff10 1px,transparent 1.5px) 0 0/18px 18px,linear-gradient(160deg,#022c22,#065f46)}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#cbd5e1">${[16, 24, 32, 40, 48].map(v => `<rect x="${v - 2}" y="4" width="4" height="10"/><rect x="${v - 2}" y="50" width="4" height="10"/><rect x="4" y="${v - 2}" width="10" height="4"/><rect x="50" y="${v - 2}" width="10" height="4"/>`).join("")}</g><rect x="12" y="12" width="40" height="40" rx="6" fill="#111827" stroke="#34d399" stroke-width="2"/><rect x="22" y="22" width="20" height="20" rx="3" fill="#eab308"/><text x="32" y="37" text-anchor="middle" font-family="${FM}" font-weight="800" font-size="10" fill="#111827">CPU</text></svg>`,
    map(c) {
      const R = rng(5), P = [[130, 115], [130, 300], [380, 300], [380, 115], [630, 115], [630, 300], [880, 300]], E = [1075, 205];
      let bg = `<rect width="1220" height="420" fill="url(#pcb)"/><rect width="1220" height="420" fill="url(#dots)"/>`;
      for (let i = 0; i < 26; i++) { let x = (R() * 1220) | 0, y = (R() * 420) | 0, d = `M${x} ${y}`; for (let k = 0; k < 3; k++) { if (k % 2) y += ((R() - .5) * 160) | 0; else x += ((R() - .5) * 260) | 0; d += `L${x} ${y}`; }
        bg += `<path d="${d}" stroke="#34d399" stroke-opacity=".13" stroke-width="3" fill="none"/><circle cx="${x}" cy="${y}" r="5" fill="none" stroke="#34d399" stroke-opacity=".25" stroke-width="2"/>`; }
      [[24, 24], [1196, 24], [24, 396], [1196, 396]].forEach(([x, y]) => bg += `<circle cx="${x}" cy="${y}" r="11" fill="#022c22" stroke="#d4d4d8" stroke-width="4"/>`);
      bg += `<text x="54" y="408" font-family="${FM}" font-size="12" fill="#a7f3d0" opacity=".6">ZIS-PCB · 8-sinf · rev.2026</text>`;
      const defs = glow("led", 4) + `<linearGradient id="pcb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#064e3b"/><stop offset="1" stop-color="#022c22"/></linearGradient>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#ffffff14"/></pattern>
        <linearGradient id="die" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>`;
      const pts = [...P, E]; let tr = "", nodes = "";
      for (let i = 0; i < 7; i++) { const a = pts[i], b = pts[i + 1], d = a[0] === b[0] || a[1] === b[1] ? `M${a[0]} ${a[1]}L${b[0]} ${b[1]}` : orth(a, b);
        tr += `<path d="${d}" stroke="#ca8a04" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#fde68a" stroke-width="3" fill="none" ${done(c, i) ? 'class="flow"' : 'opacity=".35"'}/>`; }
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0, led = s >= 3 ? "#22c55e" : s ? "#f59e0b" : "#ef4444";
        let pins = ""; for (let k = -2; k <= 2; k++) pins += `<rect x="${x + k * 18 - 3}" y="${y - 50}" width="6" height="12" fill="#cbd5e1"/><rect x="${x + k * 18 - 3}" y="${y + 38}" width="6" height="12" fill="#cbd5e1"/>`;
        nodes += wrap(c, w, x, `${pins}${i === c.nextI ? `<rect class="pulse" x="${x - 62}" y="${y - 50}" width="124" height="100" rx="16" fill="none" stroke="#fde047" stroke-width="4"/>` : ""}
          <rect class="ring" x="${x - 52}" y="${y - 40}" width="104" height="80" rx="10" fill="#111827" stroke="${w.color}" stroke-width="3"/>
          <text x="${x - 44}" y="${y - 26}" font-family="${FM}" font-size="11" fill="#94a3b8">U${w.n}</text>
          <circle cx="${x + 38}" cy="${y - 26}" r="6" fill="${led}" filter="url(#led)"/>${icon(c, w, x, y + 14, 30)}${crown(c, w, x - 64, y - 30)}
          ${i === c.nextI ? tag(x, y - 82, "#fde047", "#3b2a00", FM, "⚡ Keyingi") : ""}
          ${name(x, y + 72, c.esc(w.short), "#ecfdf5", F, 18)}${starsT(x, y + 96, s, "#fde047", "#ffffff40", 20)}`); });
      const [ex, ey] = E; let cp = ""; for (let k = -3; k <= 3; k++) cp += `<rect x="${ex + k * 16 - 3}" y="${ey - 80}" width="6" height="12" fill="#e5e7eb"/><rect x="${ex + k * 16 - 3}" y="${ey + 68}" width="6" height="12" fill="#e5e7eb"/><rect x="${ex - 80}" y="${ey + k * 16 - 3}" width="12" height="6" fill="#e5e7eb"/><rect x="${ex + 68}" y="${ey + k * 16 - 3}" width="12" height="6" fill="#e5e7eb"/>`;
      const f = fin("Markaziy protsessor", `${cp}<rect class="ring" x="${ex - 68}" y="${ey - 68}" width="136" height="136" rx="14" fill="#1f2937" stroke="#fde047" stroke-width="3"/>
        <rect x="${ex - 40}" y="${ey - 40}" width="80" height="80" rx="8" fill="url(#die)"/><text x="${ex}" y="${ey + 6}" text-anchor="middle" font-size="34">🏆</text>
        <text x="${ex}" y="${ey + 32}" text-anchor="middle" font-family="${FM}" font-weight="800" font-size="13" fill="#422006">CPU</text>${name(ex, ey + 108, "Chempion CPU", "#fde68a", FB, 20)}`);
      return svg(bg + tr + nodes + f, defs);
    } };

  /* ===== 9-sinf: Neyron tarmoq (AI) ===== */
  SK[9] = { noun: "tugun", poss: "tuguni", sea: "#7c3aed", sea2: "#c026d3", model: "Neyron tarmoq",
    css: `.top{background:radial-gradient(ellipse 50% 100% at 90% 0%,#c026d355,transparent),radial-gradient(ellipse 50% 100% at 10% 100%,#4f46e555,transparent),linear-gradient(160deg,#12052e,#2e1065)}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#2e1065"/><g stroke="#e9d5ff" stroke-opacity=".7" stroke-width="2"><path d="M14 20L32 32M14 44L32 32M14 20L32 16M14 44L32 48M32 16L50 32M32 32L50 32M32 48L50 32"/></g><g fill="#f0abfc"><circle cx="14" cy="20" r="5"/><circle cx="14" cy="44" r="5"/><circle cx="32" cy="16" r="5"/><circle cx="32" cy="32" r="5"/><circle cx="32" cy="48" r="5"/></g><circle cx="50" cy="32" r="7" fill="#fde047"/></svg>`,
    map(c) {
      const R = rng(3), P = [[115, 125], [115, 300], [330, 212], [540, 115], [540, 305], [770, 115], [770, 305]], E = [1050, 210];
      const L = [[0, 1], [2], [3, 4], [5, 6], [7]], pts = [...P, E];
      let bg = "", web = "", sig = "", nodes = "";
      const dots = []; for (let i = 0; i < 70; i++) dots.push([(R() * 1220) | 0, (R() * 420) | 0]);
      dots.forEach((d, i) => { const e = dots[(i * 7 + 3) % 70]; if (Math.hypot(d[0] - e[0], d[1] - e[1]) < 260) bg += `<path d="M${d[0]} ${d[1]}L${e[0]} ${e[1]}" stroke="#a78bfa" stroke-opacity=".12" stroke-width="1.5"/>`; bg += `<circle cx="${d[0]}" cy="${d[1]}" r="${(R() * 2 + 1.5).toFixed(1)}" fill="#c4b5fd" opacity=".35"/>`; });
      for (let l = 0; l < L.length - 1; l++) L[l].forEach(a => L[l + 1].forEach(b => { web += `<path d="M${pts[a][0]} ${pts[a][1]}L${pts[b][0]} ${pts[b][1]}" stroke="#c4b5fd" stroke-opacity=".22" stroke-width="2"/>`; }));
      for (let i = 0; i < 7; i++) { const a = pts[i], b = pts[i + 1];
        sig += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="url(#syn)" stroke-width="5" stroke-linecap="round" opacity="${done(c, i) ? 1 : .35}"/>`;
        if (done(c, i)) sig += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="3" class="flow"/>`; }
      const defs = blur("nb9", 14) + glow("g9", 6) + `<radialGradient id="bg9" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="#2e1065"/><stop offset="1" stop-color="#0c0322"/></radialGradient>
        <linearGradient id="syn" x1="0" x2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#f0abfc"/></linearGradient>
        <radialGradient id="core" cx=".4" cy=".35"><stop offset="0" stop-color="#fdf4ff"/><stop offset=".5" stop-color="#e879f9"/><stop offset="1" stop-color="#6d28d9"/></radialGradient>`;
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0;
        nodes += wrap(c, w, x, `<circle cx="${x}" cy="${y}" r="50" fill="${w.color}" opacity=".45" filter="url(#nb9)"/>
          ${i === c.nextI ? `<circle class="pulse" cx="${x}" cy="${y}" r="50" fill="none" stroke="#f0abfc" stroke-width="4"/>` : ""}
          <circle class="ring" cx="${x}" cy="${y}" r="36" fill="#1a0b3d" stroke="${w.color}" stroke-width="5" filter="url(#g9)"/>
          <circle cx="${x}" cy="${y}" r="28" fill="none" stroke="#ffffff22" stroke-width="2" stroke-dasharray="3 5"/>${icon(c, w, x, y + 10, 28)}
          ${badge(x + 30, y - 30, w, "#1a0b3d")}${crown(c, w, x - 30, y - 32)}
          ${i === c.nextI ? tag(x, y - 82, "#f0abfc", "#3b0764", F, "✨ Keyingi") : ""}
          ${starsT(x, y + 60, s, "#fde047", "#ffffff35", 21)}${name(x, y + 84, c.esc(w.short), "#f5f3ff", F, 18)}`); });
      const [ex, ey] = E;
      const f = fin("AI yadrosi", `<circle cx="${ex}" cy="${ey}" r="90" fill="#c026d3" opacity=".35" filter="url(#nb9)"/>
        <circle class="spin" cx="${ex}" cy="${ey}" r="74" fill="none" stroke="#f0abfc" stroke-width="2" stroke-dasharray="14 8 2 8"/>
        <circle class="spin" cx="${ex}" cy="${ey}" r="62" fill="none" stroke="#818cf8" stroke-width="3" stroke-dasharray="40 14" style="animation-direction:reverse"/>
        <circle class="ring" cx="${ex}" cy="${ey}" r="50" fill="url(#core)" stroke="#fdf4ff" stroke-width="2"/><text x="${ex}" y="${ey + 12}" text-anchor="middle" font-size="36">🏆</text>
        ${name(ex, ey + 108, "AI yadro · Chempion", "#fdf4ff", FB, 20)}`);
      return svg(`<rect width="1220" height="420" fill="url(#bg9)"/>${bg}${web}${sig}${nodes}${f}`, defs);
    } };

  /* ===== 10-sinf: Neon kiber-trassa ===== */
  SK[10] = { noun: "sektor", poss: "sektori", sea: "#db2777", sea2: "#06b6d4", model: "Neon kiber-trassa",
    css: `.top{background:linear-gradient(180deg,#0a0118 0%,#2a0845 70%,#4c0b56 100%)}.top::after{content:"";position:absolute;left:0;right:0;bottom:0;height:120px;background:repeating-linear-gradient(90deg,#e879f922 0 2px,transparent 2px 80px),repeating-linear-gradient(0deg,#e879f922 0 2px,transparent 2px 30px);mask:linear-gradient(transparent,#000);pointer-events:none}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4l24 14v28L32 60 8 46V18z" fill="#0a0118" stroke="#22d3ee" stroke-width="3"/><path d="M32 14l15 9v18l-15 9-15-9V23z" fill="none" stroke="#f472b6" stroke-width="3"/><text x="32" y="38" text-anchor="middle" font-family="${FM}" font-weight="800" font-size="13" fill="#fde047">&lt;/&gt;</text></svg>`,
    map(c) {
      const P = [[105, 315], [255, 190], [410, 315], [570, 185], [730, 315], [890, 185], [1040, 300]], E = [1140, 120], hz = 235, vx = 610;
      let g = "";
      for (let k = -14; k <= 14; k++) g += `<path d="M${vx} ${hz}L${vx + k * 150} 420" stroke="#e879f9" stroke-opacity=".45" stroke-width="1.5"/>`;
      for (let k = 1; k <= 9; k++) { const y = hz + Math.pow(k / 9, 2) * 185; g += `<path d="M0 ${y.toFixed(1)}H1220" stroke="#e879f9" stroke-opacity="${(.15 + k * .04).toFixed(2)}" stroke-width="1.5"/>`; }
      let sun = `<circle cx="${vx}" cy="${hz}" r="120" fill="url(#sun10)" clip-path="url(#hzc)"/>`;
      for (let k = 0; k < 6; k++) sun += `<rect x="${vx - 130}" y="${hz - 52 + k * 10}" width="260" height="${2 + k}" fill="#1a0533"/>`;
      const mtn = `<path d="M0 ${hz}L90 190 160 215 240 170 330 ${hz}ZM880 ${hz}L960 180 1040 210 1120 160 1220 200V${hz}Z" fill="#3b0764"/><path d="M0 ${hz}L90 190 160 215 240 170 330 ${hz}M880 ${hz}L960 180 1040 210 1120 160 1220 200" fill="none" stroke="#22d3ee" stroke-opacity=".6" stroke-width="2"/>`;
      let st = ""; const R = rng(9); for (let i = 0; i < 50; i++) st += `<circle cx="${(R() * 1220) | 0}" cy="${(R() * 170) | 0}" r="${(R() + .4).toFixed(1)}" fill="#fff" opacity=".6"/>`;
      const defs = glow("neon", 4) + `<linearGradient id="sky10" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05010f"/><stop offset="1" stop-color="#2a0845"/></linearGradient>
        <linearGradient id="sun10" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset=".6" stop-color="#fb7185"/><stop offset="1" stop-color="#c026d3"/></linearGradient>
        <clipPath id="hzc"><rect x="0" y="0" width="1220" height="${hz}"/></clipPath>`;
      const hex = (x, y, r) => [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k - Math.PI / 2; return (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); }).join(" ");
      const pts = [...P, E]; let ln = "", nodes = "";
      for (let i = 0; i < 7; i++) { const a = pts[i], b = pts[i + 1];
        ln += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#22d3ee" stroke-width="4" filter="url(#neon)" opacity="${done(c, i) ? 1 : .35}"/>`;
        if (done(c, i)) ln += `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#fff" stroke-width="2" class="flow"/>`; }
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0;
        nodes += wrap(c, w, x, `${i === c.nextI ? `<polygon class="pulse" points="${hex(x, y, 52)}" fill="none" stroke="#fde047" stroke-width="4"/>` : ""}
          <polygon class="ring" points="${hex(x, y, 40)}" fill="#0b0220" stroke="${w.color}" stroke-width="4" filter="url(#neon)"/>
          <polygon points="${hex(x, y, 31)}" fill="none" stroke="${w.color}" stroke-opacity=".45" stroke-width="2"/>${icon(c, w, x, y + 10, 27)}
          ${badge(x + 34, y - 30, w, "#0b0220")}${crown(c, w, x - 34, y - 32)}
          ${i === c.nextI ? tag(x, y - 84, "#fde047", "#3b0764", FM, "▶ KEYINGI") : ""}
          ${pill(x, y + 46, c.esc(w.short.toUpperCase()), s, "#0a0118d9", w.color, "#fff", FM, "#fde047")}${starsT(x, y + 96, s, "#fde047", "#ffffff40", 18)}`); });
      const [ex, ey] = E;
      const f = fin("Final darvozasi", `<polygon class="pulse" points="${hex(ex, ey, 72)}" fill="none" stroke="#fde047" stroke-opacity=".5" stroke-width="3"/>
        <polygon class="ring" points="${hex(ex, ey, 58)}" fill="#1a0533" stroke="#fde047" stroke-width="5" filter="url(#neon)"/>
        <polygon points="${hex(ex, ey, 46)}" fill="none" stroke="#22d3ee" stroke-width="2"/><text x="${ex}" y="${ey + 13}" text-anchor="middle" font-size="38">🏆</text>
        ${name(ex, ey + 92, "FINAL", "#fde047", FM, 20)}`);
      return svg(`<rect width="1220" height="420" fill="url(#sky10)"/>${st}${sun}${mtn}<rect y="${hz}" width="1220" height="${420 - hz}" fill="#0a0118" opacity=".85"/>${g}
        <path d="M0 ${hz}H1220" stroke="#f472b6" stroke-width="2" filter="url(#neon)"/>${ln}${nodes}${f}`, defs);
    } };

  /* ===== 11-sinf: Data-markaz terminali ===== */
  SK[11] = { noun: "server", poss: "serveri", sea: "#16a34a", sea2: "#0891b2", model: "Data-markaz",
    css: `.top{background:linear-gradient(160deg,#020617,#052e1a)}.top::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,#22c55e08 0 2px,transparent 2px 4px);pointer-events:none}.logo h1{font-family:"JetBrains Mono",ui-monospace,monospace;letter-spacing:-.03em}`,
    logo: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="8" width="56" height="48" rx="8" fill="#03130d" stroke="#22c55e" stroke-width="3"/><rect x="4" y="8" width="56" height="11" rx="5" fill="#22c55e33"/><circle cx="12" cy="13.5" r="2.5" fill="#ef4444"/><circle cx="20" cy="13.5" r="2.5" fill="#eab308"/><circle cx="28" cy="13.5" r="2.5" fill="#22c55e"/><path d="M14 30l8 6-8 6" fill="none" stroke="#4ade80" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="28" y="40" width="18" height="4" rx="2" fill="#4ade80"/></svg>`,
    map(c) {
      const R = rng(13), P = [[130, 112], [350, 112], [570, 112], [790, 112], [240, 300], [460, 300], [680, 300]], E = [1050, 222];
      let rain = "";
      for (let x = 12; x < 1220; x += 26) { const y0 = (R() * 300) | 0, n = 6 + ((R() * 12) | 0); let t = ""; for (let k = 0; k < n; k++) t += `<tspan x="${x}" dy="17">${R() > .5 ? 1 : 0}</tspan>`;
        rain += `<text y="${y0}" font-family="${FM}" font-size="14" fill="#22c55e" opacity="${(.06 + R() * .14).toFixed(2)}">${t}</text>`; }
      const defs = glow("g11", 3) + `<linearGradient id="bg11" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#020617"/><stop offset="1" stop-color="#03190f"/></linearGradient>`;
      const pts = [...P, E], seg = [
        `M208 112H272`, `M428 112H492`, `M648 112H712`, `M868 112H920V206H240V252`, `M318 300H382`, `M538 300H602`, `M758 300H974`];
      let bus = "";
      seg.forEach((d, i) => { bus += `<path d="${d}" stroke="#22c55e" stroke-width="5" fill="none" opacity="${done(c, i) ? .9 : .3}" stroke-linejoin="round"/>`; if (done(c, i)) bus += `<path d="${d}" stroke="#bbf7d0" stroke-width="2" fill="none" class="flow"/>`; });
      let nodes = "";
      c.W.forEach((w, i) => { const [x, y] = P[i], s = c.S.stars[w.id] || 0;
        nodes += wrap(c, w, x, `${i === c.nextI ? `<rect class="pulse" x="${x - 88}" y="${y - 58}" width="176" height="116" rx="16" fill="none" stroke="#4ade80" stroke-width="3"/>` : ""}
          <rect class="ring" x="${x - 78}" y="${y - 48}" width="156" height="96" rx="10" fill="#04110b" stroke="${w.color}" stroke-width="2.5" filter="url(#g11)"/>
          <path d="M${x - 78} ${y - 38}a10 10 0 0 1 10 -10h136a10 10 0 0 1 10 10v8h-156z" fill="${w.color}" opacity=".3"/>
          <circle cx="${x - 66}" cy="${y - 38}" r="3.5" fill="#ef4444"/><circle cx="${x - 55}" cy="${y - 38}" r="3.5" fill="#eab308"/><circle cx="${x - 44}" cy="${y - 38}" r="3.5" fill="#22c55e"/>
          <text x="${x + 70}" y="${y - 34}" text-anchor="end" font-family="${FM}" font-size="11" fill="#d1fae5">srv-${String(w.n).padStart(2, "0")}</text>
          ${icon(c, w, x - 42, y + 18, 30)}
          <text x="${x - 12}" y="${y + 2}" font-family="${FM}" font-size="13" fill="#86efac">$ run ${w.id}</text>
          <text x="${x - 12}" y="${y + 22}" font-family="${FM}" font-size="13" fill="#fde047">[${"★".repeat(s)}<tspan fill="#ffffff40">${"★".repeat(3 - s)}</tspan>]</text>
          <rect class="blink" x="${x + 46}" y="${y + 10}" width="8" height="14" fill="#4ade80"/>
          ${crown(c, w, x + 78, y - 50)}
          ${i === c.nextI ? tag(x, y - 88, "#4ade80", "#052e16", FM, "&gt; keyingi_") : ""}
          ${name(x, y + 72, c.esc(w.short), "#dcfce7", FM, 16)}`); });
      const [ex, ey] = E; let units = "";
      for (let k = 0; k < 6; k++) { const uy = ey - 70 + k * 22; units += `<rect x="${ex - 62}" y="${uy}" width="124" height="18" rx="3" fill="#0b1220" stroke="#1e293b"/><circle class="${k % 2 ? "blink" : ""}" cx="${ex + 50}" cy="${uy + 9}" r="3" fill="${k % 3 ? "#22c55e" : "#38bdf8"}" style="animation-delay:${k * .17}s"/><rect x="${ex - 54}" y="${uy + 7}" width="${30 + k * 7}" height="4" rx="2" fill="#334155"/>`; }
      const f = fin("IOI serveri", `<rect class="ring" x="${ex - 76}" y="${ey - 84}" width="152" height="168" rx="12" fill="#020617" stroke="#fde047" stroke-width="3" filter="url(#g11)"/>${units}
        <rect x="${ex - 46}" y="${ey + 62}" width="92" height="34" rx="8" fill="#fde047"/><text x="${ex}" y="${ey + 86}" text-anchor="middle" font-family="${FM}" font-weight="800" font-size="17" fill="#3b2a00">🏆 IOI</text>
        ${name(ex, ey + 122, "Chempion serveri", "#fde68a", FM, 16)}`);
      return svg(`<rect width="1220" height="420" fill="url(#bg11)"/>${rain}${bus}${nodes}${f}
        <text x="1196" y="406" text-anchor="end" font-family="${FM}" font-size="12" fill="#4ade80" opacity=".6">root@zis-olymp:~# ./finalga_tayyorlan</text>`, defs);
    } };

  window.SKINS = SK;
  window.SKIN_CSS = CSS;
})();
