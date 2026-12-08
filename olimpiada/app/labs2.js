/* 6–11-sinf laboratoriyalari. Har biri interaktiv mashq: topshiriqni bajarsa H.win() chaqiriladi (XP + nishon hisoblagichi). */
window.LABS2 = function (H) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const $ = (el, s) => el.querySelector(s);
  const L6 = "ABCDEF";

  /* Sanoq tizimlari konvertori + topshiriq */
  function bases(el) {
    let task;
    const newT = () => { const b = [2, 8, 16][R(0, 2)], n = R(20, 250); task = { b, n }; };
    newT();
    const draw = () => {
      el.innerHTML = `<div class="labgrid"><div><h3>Sanoq tizimlari mashinasi</h3><p class="hint">Son yoz — u darhol 2, 8 va 16 lik tizimlarda ko'rinadi. Ikkilik yozuv guruhlarga bo'lingan.</p>
        <div class="fld"><label for="bn">O'nlik son</label><input id="bn" type="number" min="0" max="65535" value="${task.n}"></div><div id="bo"></div></div>
        <div><h3>Topshiriq</h3><p class="hint">Mashinaga qaramasdan hisobla!</p><div class="bigsum" style="font-size:26px">${task.n} → ?${"₂₈₁₆".slice(...(task.b === 2 ? [0, 1] : task.b === 8 ? [1, 2] : [2, 4]))}</div>
        <div class="fld"><label for="ba">Javob</label><input id="ba" autocomplete="off"></div><div class="row"><button class="btn" id="bc">Tekshirish</button><button class="btn ghost" id="bnx">Yangi son</button></div><p class="note" id="bm"></p></div></div>`;
      const up = () => { const n = Math.max(0, Math.min(65535, +$(el, "#bn").value || 0)), b2 = n.toString(2);
        const g = (s, k) => s.padStart(Math.ceil(s.length / k) * k, "0").match(new RegExp(".{" + k + "}", "g")).join(" ");
        $(el, "#bo").innerHTML = `<div class="vars"><span>2: ${b2}</span><span>8: ${n.toString(8)}</span><span>16: ${n.toString(16).toUpperCase()}</span></div>
          <p class="note">3 tadan: ${g(b2, 3)} → ${n.toString(8)}₈<br>4 tadan: ${g(b2, 4)} → ${n.toString(16).toUpperCase()}₁₆</p>`; };
      $(el, "#bn").oninput = up; up();
      $(el, "#bc").onclick = () => { const v = $(el, "#ba").value.trim().toUpperCase().replace(/^0+(?=.)/, ""), ok = v === task.n.toString(task.b).toUpperCase();
        if (ok) { H.win(`To'g'ri! ${task.n} = ${v}`, 6); H.burst($(el, "#bc")); newT(); draw(); } else { H.beep(false); $(el, "#bm").textContent = "Hali emas. Qoldiqlarni pastdan yuqoriga o'qishni unutma."; } };
      $(el, "#bnx").onclick = () => { newT(); draw(); };
    };
    draw();
  }

  /* Graf: eng qisqa yo'lni qo'lda topish */
  function graph(el) {
    const P = [[40, 110], [130, 40], [130, 180], [240, 60], [240, 170], [330, 110]];
    let E, path, best;
    const gen = () => { E = []; const add = (a, b) => { if (!E.some(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))) E.push([a, b, R(1, 9)]); };
      [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]].forEach(([a, b]) => add(a, b)); [[1, 2], [1, 4], [2, 3], [3, 4]].forEach(([a, b]) => { if (Math.random() < .6) add(a, b); });
      const d = [0, 1e9, 1e9, 1e9, 1e9, 1e9], done = [];
      for (let k = 0; k < 6; k++) { let u = -1; for (let i = 0; i < 6; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i; done[u] = 1;
        E.forEach(([a, b, w]) => { if (a === u && d[u] + w < d[b]) d[b] = d[u] + w; if (b === u && d[u] + w < d[a]) d[a] = d[u] + w; }); }
      best = d[5]; path = [0]; };
    gen();
    const wOf = (a, b) => { const e = E.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)); return e ? e[2] : null; };
    const len = () => path.slice(1).reduce((s, v, i) => s + wOf(path[i], v), 0);
    const draw = msg => {
      const on = (a, b) => path.some((v, i) => i && ((path[i - 1] === a && v === b) || (path[i - 1] === b && v === a)));
      el.innerHTML = `<div class="labgrid"><div><h3>Eng qisqa yo'l</h3><p class="hint">A dan F gacha shaharlarni ketma-ket bos. Raqamlar — yo'l uzunligi (km).</p>
        <svg viewBox="0 0 370 220" style="width:100%;max-width:460px;background:var(--card);border:2px solid var(--line);border-radius:16px">
        ${E.map(([a, b, w]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${on(a, b) ? "var(--coral)" : "#9aa8c9"}" stroke-width="${on(a, b) ? 6 : 3}"/>
          <rect x="${(P[a][0] + P[b][0]) / 2 - 11}" y="${(P[a][1] + P[b][1]) / 2 - 11}" width="22" height="22" rx="6" fill="var(--card)" stroke="#9aa8c9"/><text x="${(P[a][0] + P[b][0]) / 2}" y="${(P[a][1] + P[b][1]) / 2 + 5}" text-anchor="middle" font-weight="800" font-size="14" fill="currentColor">${w}</text>`).join("")}
        ${P.map((p, i) => `<g data-v="${i}" style="cursor:pointer"><circle cx="${p[0]}" cy="${p[1]}" r="20" fill="${path.includes(i) ? "var(--sea)" : "var(--card)"}" stroke="var(--sea)" stroke-width="3"/><text x="${p[0]}" y="${p[1] + 6}" text-anchor="middle" font-weight="800" font-size="17" fill="${path.includes(i) ? "#fff" : "currentColor"}">${L6[i]}</text></g>`).join("")}</svg></div>
        <div><div class="bigsum">${path.map(i => L6[i]).join("→")}</div><p>Uzunlik: <b>${len()}</b> km</p><p class="note">${msg || ""}</p>
        <div class="row"><button class="btn ghost" id="gu">Orqaga</button><button class="btn ghost" id="gn">Yangi xarita</button></div></div></div>`;
      el.querySelectorAll("[data-v]").forEach(g => g.onclick = () => { const v = +g.dataset.v, last = path[path.length - 1];
        if (path.includes(v)) return; if (wOf(last, v) === null) { H.beep(false); return draw(`${L6[last]} va ${L6[v]} orasida yo'l yo'q.`); }
        path.push(v); if (v === 5) { if (len() === best) { H.win(`Eng qisqa yo'l topildi: ${best} km!`, 8); H.burst(el); return draw("Zo'r! Bu eng qisqa yo'l (Deykstra ham shuni topadi)."); }
          H.beep(false); return draw(`F ga yetding, lekin ${len()} km. Bundan qisqaroq yo'l bor — ${best} km. Qayta urinib ko'r.`); }
        draw(); });
      $(el, "#gu").onclick = () => { if (path.length > 1) path.pop(); draw(); };
      $(el, "#gn").onclick = () => { gen(); draw(); };
    };
    draw();
  }

  /* Rostlik jadvalini to'ldirish */
  function truth(el) {
    const EX = [["A VA B", (a, b) => a && b], ["A YOKI B", (a, b) => a || b], ["A XOR B", (a, b) => a !== b], ["A → B", (a, b) => !a || b], ["EMAS A YOKI B", (a, b) => !a || b], ["EMAS (A VA B)", (a, b) => !(a && b)],
      ["(A YOKI B) VA C", (a, b, c) => (a || b) && c], ["A VA EMAS C YOKI B", (a, b, c) => (a && !c) || b], ["(A → B) VA C", (a, b, c) => (!a || b) && c], ["A XOR B XOR C", (a, b, c) => (a !== b) !== c]];
    let ei = 0, ans;
    const reset = () => { ans = Array(EX[ei][1].length === 3 ? 8 : 4).fill(null); };
    reset();
    const draw = msg => {
      const e = EX[ei], v = e[1].length, rows = ans.map((_, m) => [...Array(v)].map((__, k) => (m >> (v - 1 - k)) & 1));
      el.innerHTML = `<h3>Rostlik jadvalini to'ldir</h3><p class="hint">Oxirgi ustundagi kataklarni bosib 0 yoki 1 qo'y, keyin tekshir.</p>
        <div class="tsel">${EX.map((x, i) => `<button data-i="${i}" aria-pressed="${i === ei}">${x[0]}</button>`).join("")}</div>
        <table style="border-collapse:collapse;margin:12px 0;font:700 18px 'JetBrains Mono',ui-monospace,monospace"><tr>${"ABC".slice(0, v).split("").map(c => `<th style="padding:6px 14px">${c}</th>`).join("")}<th style="padding:6px 14px">${e[0]}</th></tr>
        ${rows.map((r, m) => `<tr>${r.map(x => `<td style="padding:6px 14px;text-align:center">${x}</td>`).join("")}<td style="text-align:center"><button class="chip" data-m="${m}" style="min-width:56px">${ans[m] === null ? "?" : ans[m]}</button></td></tr>`).join("")}</table>
        <div class="row"><button class="btn" id="tc">Tekshirish</button></div><p class="note">${msg || ""}</p>`;
      el.querySelectorAll(".tsel button").forEach(b => b.onclick = () => { ei = +b.dataset.i; reset(); draw(); });
      el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const m = +b.dataset.m; ans[m] = ans[m] === 1 ? 0 : 1; draw(msg); });
      $(el, "#tc").onclick = () => { if (ans.includes(null)) return draw("Hamma kataklarni to'ldir."); let bad = 0;
        rows.forEach((r, m) => { if (+!!e[1](...r.map(Boolean)) !== ans[m]) bad++; });
        if (!bad) { H.win(`Jadval to'g'ri: ${e[0]}`, 6); H.burst($(el, "#tc")); draw("To'g'ri! Boshqa ifodani tanlab ko'r."); } else { H.beep(false); draw(`${bad} ta katak noto'g'ri.`); } };
    };
    draw();
  }

  /* Pufakchali saralash: yonma-yon almashtirish */
  function sort2(el) {
    let a, sw, inv0;
    const inv = x => { let c = 0; for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length; j++) if (x[i] > x[j]) c++; return c; };
    const gen = () => { do { a = [...Array(7)].map(() => R(1, 20)); } while (inv(a) < 6); sw = 0; inv0 = inv(a); };
    gen();
    const draw = msg => {
      const mx = Math.max(...a);
      el.innerHTML = `<h3>Saralash ustaxonasi</h3><p class="hint">Ikki ustun orasidagi ⇄ tugmasini bosib ularni almashtir. O'sish tartibiga keltir — eng kam almashtirishlar bilan!</p>
        <div style="display:flex;align-items:flex-end;gap:4px;height:190px;max-width:560px">${a.map((v, i) => `<div style="flex:1;display:grid;justify-items:center;gap:4px"><b>${v}</b><div style="width:100%;height:${v / mx * 140}px;background:var(--sea);border-radius:8px 8px 0 0"></div></div>`).join("")}</div>
        <div style="display:flex;gap:4px;max-width:560px;margin-top:6px">${a.map((_, i) => i < a.length - 1 ? `<button class="chip" data-s="${i}" style="flex:1;padding:6px 0" aria-label="${i + 1} va ${i + 2} ustunlarni almashtir">⇄</button>` : "").join("")}<div style="flex:.5"></div></div>
        <p>Almashtirishlar: <b>${sw}</b> · Inversiyalar (eng kam kerakli): <b>${inv0}</b> · Qolgan inversiyalar: <b>${inv(a)}</b></p><p class="note">${msg || ""}</p>
        <div class="row"><button class="btn ghost" id="sn">Yangi massiv</button></div>`;
      el.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { const i = +b.dataset.s; [a[i], a[i + 1]] = [a[i + 1], a[i]]; sw++;
        if (!inv(a)) { if (sw === inv0) { H.win(`Saralandi: ${sw} ta almashtirish — eng kam!`, 8); H.burst(el); return draw("Mukammal! Faqat tartibsiz juftlarni almashtirding."); }
          H.beep(true); return draw(`Saralandi, lekin ${sw} ta almashtirish (eng kami ${inv0}). Tartibli juftlarni almashtirmaslikka harakat qil.`); }
        draw(a[i] > a[i + 1] ? "Bu almashtirish ortiqcha edi — inversiya ko'paydi." : ""); });
      $(el, "#sn").onclick = () => { gen(); draw(); };
    };
    draw();
  }

  /* Xanoy minorasi */
  function rec(el) {
    let n = 3, T, sel, mv;
    const reset = () => { T = [[...Array(n)].map((_, i) => n - i), [], []]; sel = null; mv = 0; };
    reset();
    const C = ["#ff5a5f", "#ffd166", "#3ddc97", "#4cc9f0", "#9b5de5", "#f15bb5"];
    const draw = msg => {
      el.innerHTML = `<h3>Xanoy minorasi — rekursiya</h3><p class="hint">Hamma disklarni 3-ustunga o'tkaz. Katta diskni kichigining ustiga qo'yib bo'lmaydi. Avval ustunni, keyin manzilni bos.</p>
        <div class="tsel">${[3, 4, 5].map(k => `<button data-n="${k}" aria-pressed="${k === n}">${k} disk</button>`).join("")}</div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:560px;margin-top:10px">${T.map((t, j) => `<button data-p="${j}" style="height:170px;border:3px solid ${sel === j ? "var(--coral)" : "var(--line)"};border-radius:16px;background:var(--card);display:flex;flex-direction:column-reverse;align-items:center;padding:8px;gap:3px;cursor:pointer" aria-label="${j + 1}-ustun">
          ${t.map(d => `<span style="display:block;height:20px;width:${20 + d * 14}%;background:${C[d - 1]};border-radius:8px"></span>`).join("")}</button>`).join("")}</div>
        <p>Yurishlar: <b>${mv}</b> · Eng kami: <b>${2 ** n - 1}</b> = 2<sup>${n}</sup> − 1</p><p class="note">${msg || "Sir: n diskni ko'chirish uchun avval n−1 tasini yordamchi ustunga ko'chir."}</p>`;
      el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { n = +b.dataset.n; reset(); draw(); });
      el.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { const j = +b.dataset.p;
        if (sel === null) { if (!T[j].length) return; sel = j; return draw(); }
        if (j === sel) { sel = null; return draw(); }
        const d = T[sel][T[sel].length - 1], top = T[j][T[j].length - 1];
        if (top && top < d) { H.beep(false); sel = null; return draw("Katta diskni kichigining ustiga qo'yib bo'lmaydi!"); }
        T[j].push(T[sel].pop()); sel = null; mv++;
        if (T[2].length === n) { if (mv === 2 ** n - 1) { H.win(`${n} disk ${mv} yurishda — mukammal!`, 4 + 3 * n); H.burst(el); } else H.beep(true);
          return draw(mv === 2 ** n - 1 ? "Mukammal! Eng kam yurishlar soni." : `Bajarildi, lekin ${mv} yurish. Eng kami ${2 ** n - 1}.`); }
        draw(); });
    };
    draw();
  }

  /* Ikkilik qidiruv: son topish o'yini */
  function bsearch(el) {
    let N = 100, x, lo, hi, tries, log;
    const reset = () => { x = R(1, N); lo = 1; hi = N; tries = 0; log = []; };
    reset();
    const lim = () => Math.ceil(Math.log2(N + 1));
    const draw = msg => {
      el.innerHTML = `<div class="labgrid"><div><h3>Son top — ikkilik qidiruv</h3><p class="hint">Men 1 dan ${N} gacha son o'yladim. ${lim()} ta urinishda top! Har doim oraliqning o'rtasini ayt.</p>
        <div class="tsel">${[100, 1000, 1000000].map(k => `<button data-n="${k}" aria-pressed="${k === N}">1…${k.toLocaleString("ru-RU")}</button>`).join("")}</div>
        <div style="position:relative;height:26px;background:color-mix(in srgb,var(--line) 60%,transparent);border-radius:13px;margin:14px 0;overflow:hidden"><div style="position:absolute;left:${(lo - 1) / N * 100}%;width:${Math.max(1, (hi - lo + 1) / N * 100)}%;top:0;bottom:0;background:var(--sea2)"></div></div>
        <p>Oraliq: <b>${lo.toLocaleString("ru-RU")} … ${hi.toLocaleString("ru-RU")}</b> · O'rtasi: ${Math.floor((lo + hi) / 2).toLocaleString("ru-RU")}</p>
        <div class="fld"><label for="sg">Taxminingiz</label><input id="sg" type="number" min="1" max="${N}"></div><div class="row"><button class="btn" id="sb">Tekshirish</button><button class="btn ghost" id="sr">Yangi o'yin</button></div></div>
        <div><b>Urinishlar: ${tries} / ${lim()}</b><div class="out" style="min-height:120px">${log.join("\n")}</div><p class="note">${msg || ""}</p></div></div>`;
      el.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { N = +b.dataset.n; reset(); draw(); });
      $(el, "#sr").onclick = () => { reset(); draw(); };
      const go = () => { const g = Math.floor(+$(el, "#sg").value); if (!g || g < 1 || g > N) return; tries++;
        if (g === x) { log.push(`${g} — TOPILDI!`); if (tries <= lim()) { H.win(`${tries} urinishda topding!`, 6); H.burst(el); } else H.beep(true); return draw(tries <= lim() ? "Ajoyib — ikkilik qidiruv kuchi!" : `Topding, lekin ${lim()} tadan ko'p urinish ketdi.`); }
        if (g < x) { lo = Math.max(lo, g + 1); log.push(`${g} — kichik, kattaroq`); } else { hi = Math.min(hi, g - 1); log.push(`${g} — katta, kichikroq`); }
        draw(); setTimeout(() => { const i = $(el, "#sg"); if (i) i.focus(); }); };
      $(el, "#sb").onclick = go; $(el, "#sg").onkeydown = e => { if (e.key === "Enter") go(); };
    };
    draw();
  }

  /* Eratosfen g'alviri */
  function sieve(el) {
    const N = 100; let cross, clicks;
    const reset = () => { cross = Array(N + 1).fill(false); cross[0] = cross[1] = true; clicks = []; };
    reset();
    const isP = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
    const draw = msg => {
      const left = [...Array(N + 1).keys()].filter(i => !cross[i] && !isP(i)).length;
      el.innerHTML = `<h3>Eratosfen g'alviri</h3><p class="hint">Tub sonni bos — uning barcha karralilari (o'zidan tashqari) o'chadi. Faqat tub sonlar qolguncha davom et.</p>
        <div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:3px;max-width:520px">${[...Array(N)].map((_, k) => { const i = k + 1;
          return `<button data-i="${i}" style="aspect-ratio:1;border:0;border-radius:6px;font:700 clamp(11px,2.6vw,15px) 'JetBrains Mono',ui-monospace,monospace;cursor:pointer;background:${cross[i] ? "color-mix(in srgb,var(--line) 50%,transparent)" : clicks.includes(i) ? "var(--sea)" : "var(--card)"};color:${cross[i] ? "var(--mut)" : clicks.includes(i) ? "#fff" : "var(--ink)"};${cross[i] ? "text-decoration:line-through;" : ""}box-shadow:inset 0 0 0 1px var(--line)">${i}</button>`; }).join("")}</div>
        <p>Tanlangan tub sonlar: <b>${clicks.join(", ") || "—"}</b> · Qolgan murakkab sonlar: <b>${left}</b></p><p class="note">${msg || ""}</p><div class="row"><button class="btn ghost" id="er">Boshidan</button></div>`;
      el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const p = +b.dataset.i; if (cross[p] || clicks.includes(p)) return;
        if (!isP(p)) { H.beep(false); return draw(`${p} — tub emas, uni kichikroq tub son o'chirishi kerak.`); }
        clicks.push(p); for (let m = p * p; m <= N; m += p) cross[m] = true;
        const rest = [...Array(N + 1).keys()].filter(i => !cross[i] && !isP(i)).length;
        if (!rest) { H.win(`G'alvir tayyor: 100 gacha ${[...Array(N + 1).keys()].filter(isP).length} ta tub son`, 8); H.burst(el); return draw(`Tayyor! E'tibor ber: ${clicks.filter(c => c * c <= N).join(", ")} yetarli edi — chunki √100 = 10.`); }
        draw(); });
      $(el, "#er").onclick = () => { reset(); draw(); };
    };
    draw();
  }

  /* Tangalar: ochko'z va DP */
  function coins(el) {
    const SYS = [[1, 2, 5, 10], [1, 3, 4], [1, 5, 6, 9]];
    let si = 0, target, got;
    const opt = (D, s) => { const f = Array(s + 1).fill(1e9); f[0] = 0; for (let x = 1; x <= s; x++) for (const d of D) if (d <= x) f[x] = Math.min(f[x], f[x - d] + 1); return f[s]; };
    const greedy = (D, s) => { let c = 0; for (const d of D.slice().reverse()) while (s >= d) { s -= d; c++; } return c; };
    const gen = () => { const D = SYS[si]; let t = 0;
      for (let k = 0; k < 30; k++) { t = R(8, si ? 30 : 60); if (si === 0 || opt(D, t) < greedy(D, t)) break; }
      target = t; got = []; };
    gen();
    const draw = msg => {
      const D = SYS[si], s = got.reduce((a, b) => a + b, 0), o = opt(D, target);
      el.innerHTML = `<h3>Tanga xazinasi</h3><p class="hint">${target} so'mni eng kam tanga bilan yig'. ${si ? "Ehtiyot bo'l: bu tizimda ochko'z usul aldaydi!" : "Har safar eng katta tangani ol — ochko'z usul."}</p>
        <div class="tsel">${SYS.map((x, i) => `<button data-i="${i}" aria-pressed="${i === si}">${x.join(", ")}</button>`).join("")}</div>
        <div class="row">${D.map(d => `<button class="btn alt" data-d="${d}" style="border-radius:50%;width:64px;height:64px;padding:0;font-size:22px">${d}</button>`).join("")}</div>
        <div class="bigsum">${s} / ${target}</div><p>Tangalar: <b>${got.join(" + ") || "—"}</b> (${got.length} ta)</p><p class="note">${msg || ""}</p>
        <div class="row"><button class="btn ghost" id="cu">Oxirgisini qaytar</button><button class="btn ghost" id="cn">Yangi summa</button></div>`;
      el.querySelectorAll(".tsel button").forEach(b => b.onclick = () => { si = +b.dataset.i; gen(); draw(); });
      el.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { const d = +b.dataset.d; if (s + d > target) { H.beep(false); return draw("Summadan oshib ketadi."); }
        got.push(d); if (s + d === target) { if (got.length === o) { H.win(`${target} = ${got.join(" + ")} — eng kam!`, 6); H.burst(el); return draw(`Mukammal: ${o} ta tanga.${si ? ` Ochko'z usul ${greedy(D, target)} ta berardi.` : ""}`); }
          H.beep(false); return draw(`Yig'ildi, lekin ${got.length} ta. Eng kami — ${o} ta. Qaytarib, boshqacha urinib ko'r.`); }
        draw(); });
      $(el, "#cu").onclick = () => { got.pop(); draw(); };
      $(el, "#cn").onclick = () => { gen(); draw(); };
    };
    draw();
  }

  /* Stek: postfiks ifodani hisoblash */
  function stack(el) {
    let ex, i, st, out;
    const gen = () => { const n = () => String(R(2, 9)), op = () => "+-*"[R(0, 2)];
      const forms = [() => [n(), n(), op(), n(), op()], () => [n(), n(), n(), op(), op()], () => [n(), n(), op(), n(), n(), op(), op()]];
      ex = forms[R(0, 2)](); i = 0; st = []; out = null; };
    gen();
    const val = () => { const s = []; ex.forEach(t => { if ("+-*".includes(t)) { const b = s.pop(), a = s.pop(); s.push(t === "+" ? a + b : t === "-" ? a - b : a * b); } else s.push(+t); }); return s[0]; };
    const draw = msg => {
      el.innerHTML = `<div class="labgrid"><div><h3>Stek mashinasi</h3><p class="hint">Postfiks ifoda: son — stekka push, amal — ikkita sonni pop qilib, natijani push.</p>
        <div class="vars">${ex.map((t, k) => `<span style="${k === i ? "background:var(--sand);color:#3b2a00" : k < i ? "opacity:.45" : ""}">${t}</span>`).join("")}</div>
        <div style="display:flex;flex-direction:column-reverse;gap:4px;width:120px;min-height:160px;border:3px solid var(--line);border-top:0;border-radius:0 0 14px 14px;padding:6px">${st.map(v => `<div style="background:var(--sea);color:#fff;border-radius:8px;text-align:center;font:800 20px 'JetBrains Mono',ui-monospace,monospace;padding:4px">${v}</div>`).join("")}</div>
        <div class="row"><button class="btn alt" id="kq" ${i >= ex.length ? "disabled" : ""}>Qadam ▶</button><button class="btn ghost" id="kn">Yangi ifoda</button></div></div>
        <div><h3>Avval o'zing hisobla</h3><div class="fld"><label for="ka">Ifoda qiymati</label><input id="ka" type="number"></div><div class="row"><button class="btn" id="kc">Tekshirish</button></div><p class="note">${msg || ""}</p></div></div>`;
      $(el, "#kq").onclick = () => { const t = ex[i]; if ("+-*".includes(t)) { const b = st.pop(), a = st.pop(); st.push(t === "+" ? a + b : t === "-" ? a - b : a * b); draw(`pop ${b}, pop ${a} → ${a} ${t} ${b} = ${st[st.length - 1]} → push`); } else { st.push(+t); draw(`push ${t}`); } i++; };
      $(el, "#kn").onclick = () => { gen(); draw(); };
      $(el, "#kc").onclick = () => { if (+$(el, "#ka").value === val() && $(el, "#ka").value !== "") { if (!out) { out = 1; H.win(`To'g'ri: ${val()}`, 6); H.burst($(el, "#kc")); } draw("To'g'ri! Qadamlab tekshirib ko'r yoki yangi ifoda ol."); } else { H.beep(false); draw("Hali emas — qadamlab tekshirib ko'r."); } };
    };
    draw();
  }

  /* DP: eng boy yo'l */
  function dpgrid(el) {
    const RW = 4, CL = 5; let g, path, best, show;
    const gen = () => { g = [...Array(RW)].map(() => [...Array(CL)].map(() => R(0, 9))); path = [[0, 0]]; show = false;
      const f = g.map(r => r.slice()); for (let i = 0; i < RW; i++) for (let j = 0; j < CL; j++) f[i][j] = g[i][j] + (i || j ? Math.max(i ? f[i - 1][j] : -1, j ? f[i][j - 1] : -1) : 0); best = f; };
    gen();
    const sum = () => path.reduce((s, [i, j]) => s + g[i][j], 0);
    const draw = msg => {
      const [ci, cj] = path[path.length - 1];
      el.innerHTML = `<div class="labgrid"><div><h3>Xazina yo'li (dinamik dasturlash)</h3><p class="hint">Yuqori chapdan pastki o'ngga faqat o'ngga yoki pastga yur. Eng ko'p tanga yig'!</p>
        <div style="display:grid;grid-template-columns:repeat(${CL},minmax(0,56px));gap:4px">${g.map((r, i) => r.map((v, j) => { const on = path.some(p => p[0] === i && p[1] === j), nx = (i === ci && j === cj + 1) || (i === ci + 1 && j === cj);
          return `<button data-c="${i},${j}" style="aspect-ratio:1;border-radius:10px;border:2px solid ${nx ? "var(--coral)" : "var(--line)"};background:${on ? "var(--sea)" : "var(--card)"};color:${on ? "#fff" : "var(--ink)"};font:800 18px 'JetBrains Mono',ui-monospace,monospace;cursor:${nx ? "pointer" : "default"};position:relative">${v}${show ? `<small style="position:absolute;right:3px;bottom:1px;font-size:10px;color:${on ? "#fff" : "var(--coral)"}">${best[i][j]}</small>` : ""}</button>`; }).join("")).join("")}</div>
        <div class="row"><button class="btn ghost" id="du">Orqaga</button><button class="btn ghost" id="ds">${show ? "DP jadvalini yashir" : "DP jadvalini ko'rsat"}</button><button class="btn ghost" id="dn">Yangi xarita</button></div></div>
        <div><div class="bigsum">${sum()}</div><p>Yig'ilgan tangalar. Eng yaxshi natija: <b>${ci === RW - 1 && cj === CL - 1 || show ? best[RW - 1][CL - 1] : "?"}</b></p><p class="note">${msg || "DP g'oyasi: har katak uchun eng yaxshi = katak + max(yuqoridagi, chapdagi)."}</p></div></div>`;
      el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { const [i, j] = b.dataset.c.split(",").map(Number);
        if (!((i === ci && j === cj + 1) || (i === ci + 1 && j === cj))) return; path.push([i, j]);
        if (i === RW - 1 && j === CL - 1) { if (sum() === best[i][j]) { H.win(`Eng boy yo'l: ${sum()} tanga!`, 8); H.burst(el); return draw("Mukammal — bu eng boy yo'l!"); } H.beep(false); return draw(`${sum()} tanga. Eng yaxshisi ${best[i][j]}. DP jadvalini ochib ko'r.`); }
        draw(); });
      $(el, "#du").onclick = () => { if (path.length > 1) path.pop(); draw(); };
      $(el, "#ds").onclick = () => { show = !show; draw(); };
      $(el, "#dn").onclick = () => { gen(); draw(); };
    };
    draw();
  }

  /* Python kuzatuvchi (6–11-sinf darajasi) */
  function trace2(el) {
    const SN = [
      { t: "Raqamlar yig'indisi", c: ["n = 2024", "s = 0", "while n > 0:", "    s += n % 10", "    n //= 10", "print(s)"], run(st) { let n = 2024, s = 0; st(0, { n }); st(1, { n, s }); while (true) { st(2, { n, s }, `${n} > 0 → ${n > 0 ? "rost" : "yolg'on"}`); if (!(n > 0)) break; s += n % 10; st(3, { n, s }, `oxirgi raqam ${n % 10} qo'shildi`); n = Math.floor(n / 10); st(4, { n, s }, "oxirgi raqam o'chirildi"); } st(5, { n, s }, "", String(s)); } },
      { t: "Yevklid (EKUB)", c: ["a, b = 48, 18", "while b != 0:", "    a, b = b, a % b", "print(a)"], run(st) { let a = 48, b = 18; st(0, { a, b }); while (true) { st(1, { a, b }, `b = ${b} → ${b ? "davom" : "to'xtaymiz"}`); if (!b) break; const r = a % b; st(2, { a: b, b: r }, `${a} % ${b} = ${r}`); a = b; b = r; } st(3, { a, b }, "EKUB topildi", String(a)); } },
      { t: "Ikkilik qidiruv", c: ["a = [2, 5, 8, 12, 16, 23, 38]", "x, l, r = 23, 0, 6", "while l <= r:", "    m = (l + r) // 2", "    if a[m] == x: break", "    if a[m] < x: l = m + 1", "    else: r = m - 1", "print(m)"], run(st) { const a = [2, 5, 8, 12, 16, 23, 38]; let l = 0, r = 6, m; st(0, {}); st(1, { x: 23, l, r }); while (l <= r) { st(2, { l, r }, `${l} <= ${r}`); m = Math.floor((l + r) / 2); st(3, { l, r, m }, `a[${m}] = ${a[m]}`); if (a[m] === 23) { st(4, { l, r, m }, "topildi!"); break; } st(4, { l, r, m }, `${a[m]} ≠ 23`); if (a[m] < 23) { l = m + 1; st(5, { l, r, m }, "o'ng yarmiga"); } else { r = m - 1; st(6, { l, r, m }, "chap yarmiga"); } } st(7, { m }, "", String(m)); } },
      { t: "Pufakchali o'tish", c: ["a = [5, 1, 4, 2]", "for j in range(3):", "    if a[j] > a[j+1]:", "        a[j], a[j+1] = a[j+1], a[j]", "print(a)"], run(st) { const a = [5, 1, 4, 2]; const A = () => "[" + a.join(", ") + "]"; st(0, { a: A() }); for (let j = 0; j < 3; j++) { st(1, { a: A(), j }); const c = a[j] > a[j + 1]; st(2, { a: A(), j }, `${a[j]} > ${a[j + 1]} → ${c ? "almashtiramiz" : "joyida"}`); if (c) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; st(3, { a: A(), j }, "almashtirildi"); } } st(4, { a: A() }, "eng katta element oxiriga chiqdi", A()); } },
      { t: "Rekursiya", c: ["def f(n):", "    if n <= 1: return 1", "    return n * f(n - 1)", "print(f(4))"], run(st) { st(3, {}, "f(4) chaqirildi"); const f = (n, d) => { st(0, { n, chuqurlik: d }, `f(${n}) ichiga kirdik`); if (n <= 1) { st(1, { n, chuqurlik: d }, "to'xtash sharti: 1 qaytadi"); return 1; } st(2, { n, chuqurlik: d }, `${n} * f(${n - 1}) — avval f(${n - 1}) kerak`); const r = n * f(n - 1, d + 1); st(2, { n, chuqurlik: d, natija: r }, `f(${n}) = ${r} qaytadi`); return r; }; const r = f(4, 1); st(3, {}, "", String(r)); } },
      { t: "Prefiks yig'indi", c: ["a = [3, 1, 4, 1, 5]", "p = [0]", "for x in a:", "    p.append(p[-1] + x)", "print(p[4] - p[1])"], run(st) { const a = [3, 1, 4, 1, 5], p = [0]; st(0, {}); st(1, { p: "[0]" }); for (const x of a) { st(2, { x, p: "[" + p.join(", ") + "]" }); p.push(p[p.length - 1] + x); st(3, { x, p: "[" + p.join(", ") + "]" }, `${p[p.length - 2]} + ${x} = ${p[p.length - 1]}`); } st(4, { p: "[" + p.join(", ") + "]" }, "a[1]+a[2]+a[3] = p[4] − p[1] — sikl kerak emas!", String(p[4] - p[1])); } }
    ];
    let si = 0, steps = [], p = -1;
    const build = () => { steps = []; let out = ""; SN[si].run((l, v, note, o) => { if (o !== undefined) out = o; steps.push({ l, v: { ...v }, note: note || "", out }); }); p = -1; };
    const draw = () => {
      const s = SN[si], cs = steps[p] || { l: -1, v: {}, note: "\"Qadam\" tugmasini bos — kod qatorma-qator bajariladi.", out: "" };
      el.innerHTML = `<h3>Python kuzatuvchisi</h3><p class="hint">Avval natijani o'zing taxmin qil, keyin qadamma-qadam tekshir.</p>
        <div class="tsel">${SN.map((x, i) => `<button data-i="${i}" aria-pressed="${i === si}">${x.t}</button>`).join("")}</div>
        <div class="labgrid"><div class="code">${s.c.map((ln, i) => `<div class="${i === cs.l ? "cur" : ""}">${H.esc(ln) || " "}</div>`).join("")}</div>
        <div><b>O'zgaruvchilar</b><div class="vars">${Object.entries(cs.v).map(([k, v]) => `<span>${k} = ${H.esc(v)}</span>`).join("") || '<span class="mut">hali yo\'q</span>'}</div>
        <p class="note">${H.esc(cs.note)}</p><b>Ekran</b><div class="out">${H.esc(cs.out)}</div>
        <div class="row"><button class="btn alt" id="st" ${p >= steps.length - 1 ? "disabled" : ""}>Qadam ▶</button><button class="btn ghost" id="ra">Boshidan</button><span class="mut">${Math.max(0, p + 1)} / ${steps.length}</span></div></div></div>`;
      el.querySelectorAll(".tsel button").forEach(b => b.onclick = () => { si = +b.dataset.i; build(); draw(); });
      $(el, "#st").onclick = () => { p++; if (p === steps.length - 1) H.win("", 3); draw(); };
      $(el, "#ra").onclick = () => { p = -1; draw(); };
    };
    build(); draw();
  }

  return { bases, graph, truth, sort2, rec, bsearch, sieve, coins, stack, dpgrid, trace2 };
};
