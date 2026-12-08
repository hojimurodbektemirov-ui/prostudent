// Savollar: har bir mavzu uchun tasodifiy generatorlar (cheksiz) va tayyor savollar.
// Har bir savol: {topic, q, code?, opts:[4], a:index, ex}
window.QB = (function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // 3 ta noto'g'ri variantni tanlaydi (takrorlanmasin, to'g'ri javobga teng bo'lmasin)
  function wrongs(ans, cands, fill) {
    const set = new Set([String(ans)]), out = [];
    for (const c of cands) { const s = String(c); if (c !== null && c !== undefined && !set.has(s) && out.length < 3) { set.add(s); out.push(s); } }
    if (typeof ans === "number") { let d = 1; while (out.length < 3) { for (const c of [ans + d, ans - d]) { const s = String(c); if (c >= 0 && !set.has(s) && out.length < 3) { set.add(s); out.push(s); } } d++; } }
    else if (fill) { for (const f of fill) { const s = String(f); if (!set.has(s) && out.length < 3) { set.add(s); out.push(s); } } }
    return out;
  }
  function mk(topic, q, ans, wr, ex, code) {
    const opts = shuffle([String(ans), ...wr.slice(0, 3)]);
    return { topic, q, code: code || "", opts, a: opts.indexOf(String(ans)), ex };
  }
  const bin = (n, w) => n.toString(2).padStart(w || 0, "0");
  const plus = n => { const p = []; for (let v = 128; v >= 1; v /= 2) if (n & v) p.push(v); return p.join(" + "); };

  const G = {
    comp: [
      () => {
        const inp = ["Klaviatura", "Sichqoncha", "Mikrofon", "Skaner", "Veb-kamera"], out = ["Monitor", "Printer", "Karnay", "Quloqchin", "Proyektor"];
        const askIn = Math.random() < .5, good = pick(askIn ? inp : out), bad = shuffle(askIn ? out : inp).slice(0, 3);
        return mk("comp", `Quyidagilardan qaysi biri ${askIn ? "kiritish (Input)" : "chiqarish (Output)"} qurilmasi?`, good, bad,
          `${good} kompyuterga ma'lumot ${askIn ? "beradi" : "chiqarib beradi (kompyuterdan oladi)"}. Qolganlari ${askIn ? "chiqarish" : "kiritish"} qurilmalari.`);
      },
      () => {
        const it = pick([["Kompyuter o'chganda ichidagi ma'lumot o'chib ketadigan tezkor xotira qaysi?", "RAM", ["SSD", "Qattiq disk (HDD)", "Fleshka"], "RAM vaqtinchalik xotira: tok o'chsa tozalanadi."],
          ["Kompyuterning barcha hisob-kitobini bajaradigan \"miyasi\" qaysi?", "CPU (protsessor)", ["RAM", "Monitor", "USB"], "CPU — Central Processing Unit, markaziy protsessor."],
          ["Fayllar tok o'chganda ham saqlanib qoladigan qurilma qaysi?", "SSD", ["RAM", "Protsessor", "Monitor"], "SSD, HDD, fleshka — doimiy xotira."]]);
        return mk("comp", it[0], it[1], it[2], it[3]);
      },
      () => {
        const strong = pick(["K7#mP9!qR2", "Tz8$wq!Lm4", "Q9!bN#4xVe"]);
        return mk("comp", "Qaysi parol eng ishonchli (kuchli)?", strong, ["12345678", pick(["azizbek2015", "aziz2026", "salom123"]), pick(["password", "qwerty", "11111111"])],
          `${strong} da katta va kichik harf, raqam va maxsus belgilar bor, uzunligi 10. Ism, yil va oddiy so'zlarni topish oson.`);
      }
    ],
    info: [
      () => { const n = R(2, 12); return mk("info", `${n} bayt necha bitga teng?`, n * 8, wrongs(n * 8, [n * 10, n + 8, n * 4]), `1 bayt = 8 bit → ${n} × 8 = ${n * 8} bit.`); },
      () => { const n = R(2, 12), b = n * 8; return mk("info", `${b} bit necha baytga teng?`, n, wrongs(n, [b * 8, b / 2, n * 2]), `${b} : 8 = ${n} bayt.`); },
      () => { const k = R(1, 5); return mk("info", `${k} KB necha baytga teng?`, k * 1024, wrongs(k * 1024, [k * 1000, k * 8, k * 100]), `1 KB = 1024 bayt → ${k} × 1024 = ${k * 1024}.`); },
      () => { const m = R(2, 4); return mk("info", `${m} MB necha KB ga teng?`, m * 1024, wrongs(m * 1024, [m * 1000, m * 8, m * 1024 * 1024]), `1 MB = 1024 KB → ${m} × 1024 = ${m * 1024} KB.`); },
      () => {
        const t = pick(["IT KLUB", "Salom!", "Kod 2026", "Python 3", "Robot yur", "IT CODING 5", "Men dasturchiman", "Oltin medal!"]);
        const sp = (t.match(/ /g) || []).length, ans = t.length * 8;
        return mk("info", `Har bir belgi (harf, raqam, bo'sh joy, belgi) 1 bayt. "${t}" matni (qo'shtirnoqsiz) necha bit?`, ans,
          wrongs(ans, [sp ? (t.length - sp) * 8 : (t.length - 1) * 8, t.length, (t.length + 1) * 8]),
          `Belgilar soni ${t.length} (${sp} ta bo'sh joy bilan) → ${t.length} × 8 = ${ans} bit.`);
      },
      () => mk("info", "Qaysi qatorda birliklar kichigidan kattasiga to'g'ri joylashgan?", "Bit, Bayt, KB, MB", ["Bayt, Bit, KB, MB", "KB, Bayt, MB, GB", "Bit, KB, Bayt, GB"], "Bit < Bayt < KB < MB < GB < TB."),
      () => {
        const items = shuffle([["500 KB rasm", 500], ["2 MB qo'shiq", 2048], ["1000 bayt matn", 1], ["1 GB video", 1048576], ["700 MB film", 716800], ["3 KB hujjat", 3]]).slice(0, 4);
        const big = items.reduce((a, b) => b[1] > a[1] ? b : a);
        return mk("info", "Qaysi faylning hajmi eng katta?", big[0], items.filter(x => x !== big).map(x => x[0]), "Avval birlikka qara: GB > MB > KB > bayt. Birlik bir xil bo'lsa, sonni solishtir.");
      }
    ],
    bin: [
      () => { const n = R(5, 63), b = bin(n); const rev = parseInt(b.split("").reverse().join(""), 2); return mk("bin", `Ikkilik ${b} soni o'nlikda nechaga teng?`, n, wrongs(n, [rev, n + 2, n - 1]), `${b}: birlar turgan o'rinlar ${plus(n)} = ${n}.`); },
      () => {
        const n = R(5, 31), b = bin(n), w = b.length;
        const c = [b.split("").reverse().join(""), bin(n + 1, w), bin(n ^ 2, w), bin(n ^ 1, w), bin(n - 1, w)];
        return mk("bin", `O'nlik ${n} soni ikkilikda qanday yoziladi?`, b, wrongs(b, c), `${n} = ${plus(n)} → ${b}. Tekshir: ${n % 2 ? "toq son 1 bilan" : "juft son 0 bilan"} tugaydi.`);
      },
      () => { const a = R(3, 15), b = R(3, 15); return mk("bin", `Ikkilik ${bin(a, 4)} va ${bin(b, 4)} sonlarining yig'indisi o'nlikda nechaga teng?`, a + b, wrongs(a + b, [a + b + 2, a * b, a + b - 1]), `${bin(a, 4)} = ${a}, ${bin(b, 4)} = ${b} → ${a} + ${b} = ${a + b}.`); },
      () => { const n = R(3, 8), m = 2 ** n - 1; return mk("bin", `${n} bit bilan yozish mumkin bo'lgan eng katta son qaysi?`, m, wrongs(m, [2 ** n, 2 ** (n - 1), n * 2]), `${n} ta bir: ${"1".repeat(n)} = ${m} (2^${n} − 1).`); },
      () => {
        const s = pick([3, 4]), rows = []; let ones = 0;
        for (let i = 0; i < s; i++) { let r = ""; for (let j = 0; j < s; j++) { const v = Math.random() < .5 ? 1 : 0; r += v; ones += v; } rows.push(r); }
        const askBlack = Math.random() < .5, ans = askBlack ? ones : s * s - ones;
        return mk("bin", `${s}×${s} oq-qora rasmda 1 — qora, 0 — oq katak. Qatorlar: ${rows.join(", ")}. Nechta ${askBlack ? "qora" : "oq"} katak bor?`, ans,
          wrongs(ans, [s * s - ans, ans + 1, ans - 1]), `${askBlack ? "Birlar" : "Nollar"}ni sanaymiz: ${ans} ta. Tekshir: qora ${ones} + oq ${s * s - ones} = ${s * s}.`);
      },
      () => { const n = R(2, 6), ans = 2 ** n; return mk("bin", `${n} bit bilan nechta har xil son yozish mumkin?`, ans, wrongs(ans, [ans - 1, n * 2, n * n]), `Har bir bit 2 xil: 2^${n} = ${ans} ta (0 dan ${ans - 1} gacha).`); }
    ],
    algo: [
      () => {
        const D = ["shimolga", "sharqqa", "janubga", "g'arbga"], M = [[0, 1], [1, 0], [0, -1], [-1, 0]];
        for (let t = 0; t < 50; t++) {
          let x = R(1, 3), y = R(1, 3), h = R(0, 1); const sx = x, sy = y, sh = h, cmd = []; let ok = true;
          const k = R(3, 5);
          for (let i = 0; i < k; i++) {
            if (i % 2) { const r = Math.random() < .6; cmd.push(r ? "o'ngga buril" : "chapga buril"); h = (h + (r ? 1 : 3)) % 4; }
            else { const s = R(1, 3); cmd.push(`${s} qadam oldinga`); x += M[h][0] * s; y += M[h][1] * s; if (x < 1 || y < 1 || x > 5 || y > 5) ok = false; }
          }
          if (!ok) continue;
          const ans = `(${x}; ${y}), ${D[h]}`;
          return mk("algo", `Robot 5×5 maydonning (${sx}; ${sy}) katagida ${D[sh]} qarab turibdi (1-son — ustun, 2-son — qator). Buyruqlar: ${cmd.join(", ")}. Robot qayerda va qay tomonga qarab to'xtaydi?`, ans,
            wrongs(ans, [`(${y}; ${x}), ${D[h]}`, `(${x}; ${y}), ${D[(h + 2) % 4]}`, `(${x + 1}; ${y}), ${D[h]}`, `(${x}; ${y - 1}), ${D[h]}`]),
            "Qoralamaga 5×5 katak chizib, robotni har bir buyruq bo'yicha birma-bir yurgiz. Burilish robotning o'ziga nisbatan.");
        }
        return G.algo[1]();
      },
      () => { const s0 = R(0, 10), k = R(2, 6), n = R(3, 6), op = Math.random() < .7; const ans = op ? s0 + n * k : s0 * 0 + 50 - n * k;
        const st = op ? s0 : 50;
        return mk("algo", `Dastlab S = ${st}. "S = S ${op ? "+" : "−"} ${k}" buyrug'i ${n} marta takrorlansa, S nechaga teng bo'ladi?`, ans,
          wrongs(ans, op ? [s0 + (n - 1) * k, n * k, s0 + n + k] : [50 - (n - 1) * k, n * k, 50 - n - k]), `${st} ${op ? "+" : "−"} ${n} × ${k} = ${ans}.`); },
      () => {
        const b = R(40, 100), yo = R(9, 13);
        const ans = yo >= 10 && b >= 90 ? "Final" : b >= 70 ? "Keyingi bosqich" : "Ishtirokchi";
        return mk("algo", `yosh = ${yo}, ball = ${b} bo'lsa, ekranga nima chiqadi?`, ans, wrongs(ans, ["Final", "Keyingi bosqich", "Ishtirokchi", "Hech narsa"]),
          `1-shart: ${yo} ≥ 10 VA ${b} ≥ 90 → ${yo >= 10 && b >= 90 ? "rost" : "yolg'on"}. ${ans === "Final" ? "" : `2-shart: ${b} ≥ 70 → ${b >= 70 ? "rost" : "yolg'on"}.`} Birinchi rost shart bajariladi.`,
          `AGAR yosh >= 10 VA ball >= 90: "Final"\nAKS HOLDA AGAR ball >= 70: "Keyingi bosqich"\nAKS HOLDA: "Ishtirokchi"`);
      },
      () => {
        const c = ["Qizil", "Ko'k", "Yashil", "Sariq"]; const p = shuffle([0, 1, 2, 3]); const s1 = [p[0], p[1]].sort(), s2 = [p[2], p[3]].sort();
        const sw = (a, i, j) => { a = a.slice(); [a[i], a[j]] = [a[j], a[i]]; return a; };
        const r1 = sw(c, s1[0], s1[1]), r = sw(r1, s2[0], s2[1]), ans = r.join(", ");
        return mk("algo", `Qatorda 4 ta kubik: ${c.join(", ")}. Avval ${s1[0] + 1}- va ${s1[1] + 1}-kubik, so'ng ${s2[0] + 1}- va ${s2[1] + 1}-kubik o'rni almashtirilsa, yangi tartib qanday?`, ans,
          wrongs(ans, [r1.join(", "), sw(c, s2[0], s2[1]).join(", "), r.slice().reverse().join(", "), shuffle(c).join(", ")]), `1-almashtirishdan keyin: ${r1.join(", ")}. 2-sidan keyin: ${ans}.`);
      },
      () => mk("algo", "Blok-sxemada shart (\"Ha\" yoki \"Yo'q\") qaysi shakl ichiga yoziladi?", "Romb", ["Oval", "To'g'ri to'rtburchak", "Parallelogramm"], "Romb — shart, oval — boshlanish/tugash, to'rtburchak — amal, parallelogramm — kiritish/chiqarish."),
      () => mk("algo", "Dasturdagi xatolarni topish va tuzatish jarayoni inglizcha qanday ataladi?", "Debugging", ["Looping", "Compiling", "Printing"], "Bug — xato, debugging — xatoni topib tuzatish.")
    ],
    logic: [
      () => {
        const w = pick(["KOD", "BIT", "DATA", "ROBOT", "LOOP", "CODE", "PIXEL", "XYZ", "WAY"]), k = R(1, 3);
        const sh = (s, d) => s.split("").map(ch => String.fromCharCode((ch.charCodeAt(0) - 65 + d + 26) % 26 + 65)).join("");
        const ans = sh(w, k);
        return mk("logic", `Har bir harf alifboda ${k} ta keyingi harf bilan almashtiriladi (Z dan keyin A). ${w} so'zi qanday shifrlanadi?`, ans,
          wrongs(ans, [sh(w, k + 1), sh(w, -k), sh(w, k - 1 || 3)]), `${w.split("").map(ch => ch + "→" + sh(ch, k)).join(", ")}.`);
      },
      () => {
        const w = pick(["IT", "KOD", "BIT", "OYIN", "ROBOT"]), k = R(1, 3);
        const sh = (s, d) => s.split("").map(ch => String.fromCharCode((ch.charCodeAt(0) - 65 + d + 26) % 26 + 65)).join("");
        const e = sh(w, k);
        return mk("logic", `Shifrlashda har bir harf ${k} ta keyingi harf bilan almashtirilgan. Shifrlangan so'z: ${e}. Asl so'z qaysi?`, w,
          wrongs(w, [sh(e, k), sh(w, -1), sh(e, -k - 1), sh(w, 1), sh(w, 2), sh(e, 1)]), `Ochish uchun har harfni ${k} ta orqaga suramiz: ${e} → ${w}.`);
      },
      () => {
        let a; do { a = shuffle([10, 20, 30, 40]); } while (a.join() === "10,20,30,40");
        let inv = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (a[i] > a[j]) inv++;
        return mk("logic", `Qutilar: [${a.join(", ")}]. Faqat yonma-yon turgan ikkitasini almashtirish mumkin. O'sish tartibiga keltirish uchun eng kamida nechta almashtirish kerak?`, inv,
          wrongs(inv, [inv + 1, inv - 1, inv + 2]), `Noto'g'ri tartibdagi juftliklarni sanaymiz (kattasi oldinda): ${inv} ta → ${inv} ta almashtirish.`);
      },
      () => {
        const t = R(0, 2); let s, ans, ex;
        if (t === 0) { const a = R(1, 9), d = R(2, 7); s = [0, 1, 2, 3, 4].map(i => a + i * d); ans = a + 5 * d; ex = `Har safar +${d}.`; }
        else if (t === 1) { const a = R(1, 4), m = pick([2, 3]); s = [0, 1, 2, 3].map(i => a * m ** i); ans = a * m ** 4; ex = `Har safar ×${m}.`; }
        else { const a = R(1, 5); s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + i); ans = s[4] + 5; ex = "Farqlar +1, +2, +3, +4 → keyingisi +5."; }
        return mk("logic", `Qonuniyatni toping: ${s.join(", ")}, ?`, ans, wrongs(ans, [ans + 1, ans - 2, s[s.length - 1] * 2]), ex);
      },
      () => {
        const a = R(1, 12), b = R(1, 12);
        const T = [
          [`(a > ${b > 6 ? 10 : 5}) YOKI (b == ${b})`, (a > (b > 6 ? 10 : 5)) || true],
          [`(a > b) VA (a % 2 == 0)`, (a > b) && a % 2 === 0],
          [`EMAS(a < b) VA (b > 3)`, !(a < b) && b > 3],
          [`((a > 10) YOKI (b < 5)) VA (EMAS (a == b))`, ((a > 10) || (b < 5)) && a !== b]
        ];
        const [e, v] = pick(T), ans = v ? "Rost (True)" : "Yolg'on (False)";
        return mk("logic", `a = ${a}, b = ${b} bo'lsa, ifodaning qiymati nima?`, ans, [v ? "Yolg'on (False)" : "Rost (True)", String(a), String(b === a ? b + 1 : b)],
          "Har bir qavsni alohida hisobla (R yoki Y), keyin VA (ikkalasi rost bo'lsa rost) / YOKI (bittasi yetadi) / EMAS (teskari) ni qo'lla.", e);
      },
      () => {
        const L = ["A", "B", "C", "D", "E"], k = R(3, 12), q = L.slice(); for (let i = 0; i < k; i++) q.push(q.shift());
        return mk("logic", `Qatorda A, B, C, D, E turibdi. Har qadamda eng birinchisi qator oxiriga o'tadi. ${k} qadamdan keyin birinchi kim turadi?`, q[0],
          wrongs(q[0], [L[(k + 1) % 5], L[(k + 4) % 5], L[(k + 2) % 5]]), `Har 5 qadamda qator asl holiga qaytadi. ${k} = ${Math.floor(k / 5)} × 5 + ${k % 5} → ${k % 5} qadam qoladi → birinchi ${q[0]}.`);
      }
    ],
    scratch: [
      () => {
        const x0 = R(-5, 5) * 10, y0 = R(-5, 5) * 10, dx = R(-5, 5) * 5 || 15, dy = R(-5, 5) * 5 || -10, set = Math.random() < .35;
        const x = set ? dx : x0 + dx, y = y0 + dy, ans = `(${x}; ${y})`;
        return mk("scratch", `Sprayt x = ${x0}, y = ${y0} nuqtada. "x ni ${dx} ga ${set ? "o'rnat" : "o'zgartir"}" va "y ni ${dy} ga o'zgartir" bloklari bajarildi. Sprayt qayerda?`, ans,
          wrongs(ans, [`(${set ? x0 + dx : dx}; ${y})`, `(${x}; ${dy})`, `(${y}; ${x})`, `(${x0 - dx}; ${y0 - dy})`, `(${x}; ${-y})`, `(${-x}; ${y})`, `(${x + 10}; ${y})`]),
          `${set ? `"O'rnat" — x yangi qiymat oladi: ${dx}.` : `"O'zgartir" — qo'shadi: ${x0} + (${dx}) = ${x}.`} y: ${y0} + (${dy}) = ${y}.`);
      },
      () => { const a = R(2, 4), b = R(2, 5), c = R(2, 10), ans = a * b * c;
        return mk("scratch", `Sprayt jami necha qadam yuradi?`, ans, wrongs(ans, [a + b + c, a * b + c, (a + b) * c]), `Ichma-ich sikl: ${a} × ${b} = ${a * b} marta, har safar ${c} qadam → ${ans}.`,
          `${a} marta takrorla\n   ${b} marta takrorla\n      ${c} qadam yur`); },
      () => { const n = pick([3, 4, 5, 6, 8, 9, 10, 12]), ang = 360 / n;
        return mk("scratch", `Qalam bilan muntazam ${n} burchakli shakl chizish uchun "${n} marta takrorla [100 qadam yur; ? daraja buril]". Necha daraja burilish kerak?`, ang,
          wrongs(ang, [180 - ang, 360, ang * 2, 90]), `Burilish = 360 : ${n} = ${ang}°. ${180 - ang}° — bu ichki burchak, tuzoq!`); },
      () => { const n = pick([3, 4, 5, 6, 8]), s = R(2, 10) * 10, ans = n * s;
        return mk("scratch", `"${n} marta takrorla [${s} qadam yur; ${360 / n} daraja buril]" shaklning perimetri necha qadam?`, ans, wrongs(ans, [n + s, (n - 1) * s, ans + s]), `Perimetr = ${n} × ${s} = ${ans}.`); },
      () => { const s0 = R(1, 10), k = R(2, 5), n = R(3, 6), ans = s0 + n * k;
        return mk("scratch", `ball o'zgaruvchisi nechaga teng bo'ladi?`, ans, wrongs(ans, [n * k, s0 + k, k]), `${s0} + ${n} × ${k} = ${ans}. "O'zgartir" — qo'shadi.`,
          `ball ni ${s0} ga sozla\n${n} marta takrorla\n   ball ni ${k} ga o'zgartir`); },
      () => { const s0 = R(1, 3), n = R(2, 4); const ans = s0 * 2 ** n;
        return mk("scratch", `hisob nechaga teng bo'ladi?`, ans, wrongs(ans, [s0 * 2 * n, s0 + 2 * n, s0 * 2 ** (n - 1)]), `Har aylanishda 2 marta oshadi: ${[...Array(n + 1)].map((_, i) => s0 * 2 ** i).join(" → ")}.`,
          `hisob ni ${s0} ga sozla\n${n} marta takrorla\n   hisob ni (hisob * 2) ga sozla`); },
      () => { const n = R(3, 6), t = R(1, n - 1); let s = 0; for (let i = 1; i <= n; i++) if (i > t) s += i;
        return mk("scratch", `jami nechaga teng bo'ladi?`, s, wrongs(s, [s + t, (n * (n + 1)) / 2, s - n]), `i 1 dan ${n} gacha o'zgaradi; faqat i > ${t} bo'lganda qo'shiladi: ${[...Array(n - t)].map((_, i) => t + 1 + i).join(" + ")} = ${s}.`,
          `jami ni 0 ga sozla\ni ni 1 ga sozla\n${n} marta takrorla\n   agar (i > ${t}) bo'lsa\n      jami ni (i) ga o'zgartir\n   i ni 1 ga o'zgartir`); },
      () => { const lim = pick([20, 30, 50, 70, 100]); let v = 1; while (!(v > lim)) v *= 2;
        return mk("scratch", `Oxirida n nechaga teng bo'ladi?`, v, wrongs(v, [v / 2, lim, v * 2]), `1, 2, 4, 8, … — birinchi bo'lib ${lim} dan katta bo'lgan son ${v}, sikl shunda to'xtaydi.`,
          `n ni 1 ga sozla\n(n > ${lim}) bo'lguncha takrorla\n   n ni (n * 2) ga sozla`); },
      () => { const it = pick([["\"Bo'sh joy bosilganda\" bloki qaysi bo'limda?", "Hodisalar (Events)", ["Harakat (Motion)", "Ko'rinish (Looks)", "Operatorlar"]],
          ["Libosni almashtirish va \"Salom!\" deb aytish bloklari qaysi bo'limda?", "Ko'rinish (Looks)", ["Harakat (Motion)", "Ovoz (Sound)", "Boshqaruv (Control)"]],
          ["\"agar … bo'lsa\" va \"takrorla\" bloklari qaysi bo'limda?", "Boshqaruv (Control)", ["Hodisalar (Events)", "Sezgilar (Sensing)", "Operatorlar"]],
          ["\"10 qadam yur\" va \"15 daraja buril\" bloklari qaysi bo'limda?", "Harakat (Motion)", ["Ko'rinish (Looks)", "Qalam (Pen)", "Hodisalar (Events)"]]]);
        return mk("scratch", it[0], it[1], it[2], `To'g'ri javob: ${it[1]}.`); }
    ],
    py: [
      () => { const a = R(2, 9), b = R(2, 6), c = R(2, 5), t = R(0, 2);
        const e = [`${a} + ${b} * ${c}`, `(${a} + ${b}) * ${c}`, `${a * c + b} - ${b} * 2`][t], v = [a + b * c, (a + b) * c, a * c + b - b * 2][t];
        return mk("py", "Ekranga qaysi son chiqadi?", v, wrongs(v, [t === 0 ? (a + b) * c : a + b * c, v + c, Math.abs(v - c)]), `Avval qavs, keyin *, keyin + −. Natija ${v}.`, `print(${e})`); },
      () => { const n = R(11, 39), m = R(3, 7), a = Math.floor(n / m), b = n % m, ans = a * 10 + b;
        return mk("py", "Ekranga nima chiqadi?", ans, wrongs(ans, [b * 10 + a, a + b, Math.round(n / m * 10)]), `${n} // ${m} = ${a} (butun qism), ${n} % ${m} = ${b} (qoldiq). ${a} * 10 + ${b} = ${ans}.`,
          `a = ${n} // ${m}\nb = ${n} % ${m}\nprint(a * 10 + b)`); },
      () => { const s = pick(["IT", "Ha", "ok", "AB", "7"]), n = R(2, 4), ans = s.repeat(n);
        return mk("py", "Ekranga nima chiqadi?", ans, [Array(n).fill(s).join(" "), s + n, "Xato beradi"], `Matnni songa ko'paytirish uni ${n} marta yopishtiradi: ${ans}.`, `soz = "${s}"\nprint(soz * ${n})`); },
      () => { const a = R(1, 9), b = R(1, 9);
        return mk("py", "Ekranga nima chiqadi?", `${a}${b}`, [String(a + b), `${a} ${b}`, "Xato beradi"], `Qo'shtirnoqdagi raqamlar matn: "${a}" + "${b}" yopishadi → ${a}${b}.`, `a = "${a}"\nb = "${b}"\nprint(a + b)`); },
      () => { const a = R(1, 3), b = R(5, 9), st = pick([1, 1, 2]); let s = 0; for (let i = a; i < b; i += st) s += i;
        let s2 = 0; for (let i = a; i <= b; i += st) s2 += i;
        return mk("py", "Ekranga qaysi son chiqadi?", s, wrongs(s, [s2, s - a, s + 1]), `range(${a}, ${b}${st > 1 ? ", " + st : ""}) → ${[...Array(Math.ceil((b - a) / st))].map((_, i) => a + i * st).join(", ")} (oxirgi ${b} kirmaydi). Yig'indi ${s}.`,
          `s = 0\nfor i in range(${a}, ${b}${st > 1 ? ", " + st : ""}):\n    s = s + i\nprint(s)`); },
      () => { const a = R(2, 4), b = R(2, 5), ans = a * b;
        return mk("py", "Ekranga qaysi son chiqadi?", ans, wrongs(ans, [a + b, a * (b + 1), (a + 1) * b]), `Tashqi sikl ${a} marta, ichkisi har safar ${b} marta → ${a} × ${b} = ${ans}.`,
          `k = 0\nfor i in range(${a}):\n    for j in range(${b}):\n        k = k + 1\nprint(k)`); },
      () => { const n = R(3, 6); let k = 0; for (let i = 0; i < n; i++) k += i;
        return mk("py", "Ekranga qaysi son chiqadi? (Ichki sikl har safar i marta aylanadi.)", k, wrongs(k, [n * n, k + n, n * (n - 1)]), `i = 0, 1, …, ${n - 1} → ${[...Array(n)].map((_, i) => i).join(" + ")} = ${k}.`,
          `k = 0\nfor i in range(${n}):\n    for j in range(i):\n        k = k + 1\nprint(k)`); },
      () => { const L = [...Array(5)].map(() => R(1, 9)), i = R(0, 3), ans = L[i] + L[4];
        return mk("py", "Ekranga qaysi son chiqadi?", ans, wrongs(ans, [L[i + 1] + L[4], L[i] + L[0], L[i] + L[3]]), `Indeks 0 dan boshlanadi: sonlar[${i}] = ${L[i]}, sonlar[-1] = ${L[4]} (oxirgisi). ${L[i]} + ${L[4]} = ${ans}.`,
          `sonlar = [${L.join(", ")}]\nprint(sonlar[${i}] + sonlar[-1])`); },
      () => { const k = pick([2, 3]), lim = R(10, 60); let n = 1; while (n < lim) n *= k;
        return mk("py", "Ekranga qaysi son chiqadi?", n, wrongs(n, [n / k, n * k, lim]), `n: 1 → ${(() => { let v = 1, a = [1]; while (v < lim) { v *= k; a.push(v); } return a.slice(1).join(" → "); })()}. ${n} < ${lim} yolg'on — sikl to'xtaydi.`,
          `n = 1\nwhile n < ${lim}:\n    n = n * ${k}\nprint(n)`); },
      () => { const b = R(5, 9), odd = Math.random() < .5; let s = 0; for (let i = 1; i < b; i++) if (i % 2 === (odd ? 1 : 0)) s += i;
        return mk("py", "Ekranga qaysi son chiqadi?", s, wrongs(s, [(b * (b - 1)) / 2 - s, s + b, s - 1]), `range(1, ${b}) dagi ${odd ? "toq" : "juft"} sonlar qo'shiladi: ${s}.`,
          `s = 0\nfor i in range(1, ${b}):\n    if i % 2 == ${odd ? 1 : 0}:\n        s = s + i\nprint(s)`); },
      () => { const L = shuffle([...Array(9)].map((_, i) => i + 1)).slice(0, 5), m = Math.max(...L);
        return mk("py", "Ekranga qaysi son chiqadi?", m, wrongs(m, [L[0], Math.min(...L), L.reduce((a, b) => a + b, 0)]), `Kod ro'yxatdagi eng katta sonni topadi: ${m}.`,
          `sonlar = [${L.join(", ")}]\nm = sonlar[0]\nfor x in sonlar:\n    if x > m:\n        m = x\nprint(m)`); },
      () => { const a = R(2, 9), b = R(2, 9), v = a > b && b > 4;
        return mk("py", "Ekranga nima chiqadi?", v ? "True" : "False", [v ? "False" : "True", String(a), "Xato beradi"], `${a} > ${b} → ${a > b}, ${b} > 4 → ${b > 4}. and: ikkalasi rost bo'lsa True.`, `print(${a} > ${b} and ${b} > 4)`); }
    ]
  };

  const TOPICS = { comp: "Kompyuter", info: "Axborot", bin: "Ikkilik", algo: "Algoritm", logic: "Mantiq", scratch: "Scratch", py: "Python" };
  function gen(topic) { const t = topic && G[topic] ? topic : pick(Object.keys(G)); for (let i = 0; i < 20; i++) { const q = pick(G[t])(); if (q.opts.length === 4 && new Set(q.opts).size === 4 && q.a >= 0) return q; } return pick(G[t])(); }
  function set(topic, n) { const out = [], seen = new Set(); let guard = 0; while (out.length < n && guard++ < n * 20) { const q = gen(topic); const key = q.q + q.code; if (!seen.has(key)) { seen.add(key); out.push(q); } } return out; }
  function exam() {
    const plan = { comp: 3, info: 4, bin: 5, algo: 4, logic: 4, scratch: 5, py: 5 }; let out = [];
    for (const t in plan) out = out.concat(set(t, plan[t]));
    return out;
  }
  return { gen, set, exam, TOPICS, G };
})();
