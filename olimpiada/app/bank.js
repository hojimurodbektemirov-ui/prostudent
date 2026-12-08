/* Olimpiada mavzulari banki (6–11-sinflar).
   Savol turlari xalqaro (IOI, Bebras), Rossiya (ВсОШ) va O'zbekiston (tuman/respublika bosqichi) olimpiadalari uslubida, lekin savollar original:
   har biri tasodifiy generator, shuning uchun trening cheksiz. Har bir generator L (1–3) daraja oladi.
   Savol: {topic, q, code?, opts:[4], a, ex} */
(function () {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function wrongs(ans, cands) {
    const set = new Set([String(ans)]), out = [];
    for (const c of cands) { const s = String(c); if (c !== null && c !== undefined && s !== "NaN" && s !== "" && !set.has(s) && out.length < 3) { set.add(s); out.push(s); } }
    if (typeof ans === "number") { let d = 1; while (out.length < 3) { for (const c of [ans + d, ans - d]) { const s = String(c); if (c >= 0 && !set.has(s) && out.length < 3) { set.add(s); out.push(s); } } d++; } }
    return out;
  }
  let TOP = "";
  function mk(q, ans, wr, ex, code) {
    const opts = shuffle([String(ans), ...wr.slice(0, 3)]);
    return { topic: TOP, q, code: code || "", opts, a: opts.indexOf(String(ans)), ex };
  }
  const SUB = n => String(n).split("").map(d => "₀₁₂₃₄₅₆₇₈₉"[d]).join("");
  const toB = (n, b) => n.toString(b).toUpperCase();
  const pow2sum = n => { const p = []; for (let v = 1 << 12; v >= 1; v >>= 1) if (n & v) p.push(v); return p.join(" + "); };
  const expand = (s, b) => s.split("").map((d, i) => parseInt(d, 36) + "·" + b + "^" + (s.length - 1 - i)).join(" + ");
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const fact = n => n <= 1 ? 1 : n * fact(n - 1);
  const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const inv = a => { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++; return c; };
  const DAYS = ["dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba", "yakshanba"];
  const L3 = "ABCDEF";

  /* ---------------- generatorlar ---------------- */
  const G = {
    bases: [
      L => { const n = R(10, L < 2 ? 63 : L < 3 ? 255 : 1023), b = toB(n, 2);
        return mk(`O'nlik ${n} soni ikkilik sanoq tizimida qanday yoziladi?`, b, wrongs(b, [toB(n + 1, 2), toB(n ^ 2, 2), b.split("").reverse().join(""), toB(n - 1, 2)]), `${n} = ${pow2sum(n)} → ${b}${SUB(2)}. Tekshiruv: ${n % 2 ? "toq son 1 bilan" : "juft son 0 bilan"} tugaydi.`); },
      L => { const n = R(10, L < 2 ? 63 : 255), b = toB(n, 2);
        return mk(`${b}${SUB(2)} soni o'nlikda nechaga teng?`, n, wrongs(n, [parseInt(b.split("").reverse().join(""), 2), n + 2, n - 1]), `Birlar turgan o'rinlar qiymati: ${pow2sum(n)} = ${n}.`); },
      L => { const base = L < 2 ? 8 : pick([8, 16]), n = R(20, L < 2 ? 200 : 999), s = toB(n, base);
        return mk(`O'nlik ${n} soni ${base} lik sanoq tizimida qanday yoziladi?`, s, wrongs(s, [toB(n + 1, base), toB(n, base === 8 ? 16 : 8), s.split("").reverse().join(""), toB(n + base, base)]),
          `${n} = ${toB(n, 2)}${SUB(2)}. O'ngdan ${base === 8 ? 3 : 4} tadan guruhlab, har guruhni bitta raqamga aylantiramiz → ${s}${SUB(base)}.`); },
      L => { const base = L < 2 ? 8 : pick([8, 16]), n = R(20, L < 2 ? 200 : 999), s = toB(n, base);
        return mk(`${s}${SUB(base)} sonini o'nlik sanoq tizimiga o'tkazing.`, n, wrongs(n, [parseInt(s, 10), n + base, n - 1]), `${expand(s, base)} = ${n}.`); },
      L => { const n = R(16, L < 2 ? 127 : 1023), b = toB(n, 2), c = b.split("").filter(x => x === "1").length;
        return mk(`${n} sonining ikkilik yozuvida nechta birlik (1) bor?`, c, wrongs(c, [c + 1, c - 1, b.length - c]), `${n} = ${b}${SUB(2)} → ${c} ta birlik.`); },
      L => L < 2 ? null : (() => { const a = R(5, 40), b = R(9, 60), s = a + b;
        return mk(`${toB(a, 2)}${SUB(2)} + ${toB(b, 8)}${SUB(8)} yig'indisi o'nlikda nechaga teng?`, s, wrongs(s, [parseInt(toB(a, 2), 10) + b, a + parseInt(toB(b, 8), 10), s + 8]), `${toB(a, 2)}${SUB(2)} = ${a}, ${toB(b, 8)}${SUB(8)} = ${b} → ${s}.`); })(),
      L => L < 3 ? null : (() => { const base = R(3, 9), n = R(base * 2, base * base - 1), s = toB(n, base);
        return mk(`Qaysi sanoq tizimida ${s} yozuvi o'nlikdagi ${n} soniga teng bo'ladi?`, base, wrongs(base, [base + 1, base - 1, 10]), `${expand(s, base)} = ${n}, demak asos ${base}.`); })(),
      L => L < 2 ? null : (() => { const k = R(3, 6), n = 2 ** k; const d = pick([3, 5, 7, 2, 4]), z = k + (d === 2 ? 1 : d === 4 ? 2 : 0);
        return mk(`${toB(n * d, 2)}${SUB(2)} sonining oxirida nechta nol bor? (Ya'ni ${n * d} soni 2 ning qaysi eng katta darajasiga bo'linadi?)`, z, wrongs(z, [z + 1, z - 1, toB(n * d, 2).length]), `${n * d} = ${toB(n * d, 2)}${SUB(2)}: oxiridagi nollar soni sonning 2 ga necha marta bo'linishini bildiradi.`); })()
    ],
    infoq: [
      L => { const k = pick([2, 4, 8, 16, 32, 64, 128, 256]), b = Math.log2(k);
        return mk(`Rasmda ${k} xil rang ishlatiladi. Bitta pikselni kodlash uchun kamida necha bit kerak?`, b, wrongs(b, [k / 2, b + 1, k]), `2^${b} = ${k} → ${b} bit (N = 2^i formula).`); },
      L => { const k = pick([5, 6, 7, 9, 10, 12, 20, 26, 30, 33, 50, 60, 100]), b = Math.ceil(Math.log2(k));
        return mk(`Alifboda ${k} ta belgi bor. Bitta belgini kodlash uchun eng kamida necha bit kerak?`, b, wrongs(b, [b - 1, b + 1, Math.ceil(k / 2)]), `2^${b - 1} = ${2 ** (b - 1)} < ${k} ≤ 2^${b} = ${2 ** b} → ${b} bit.`); },
      L => { const w = pick([16, 32, 64, 128]), h = pick([16, 32, 64]), c = pick([2, 4, 16, 256]), bits = Math.log2(c), by = w * h * bits / 8;
        return mk(`${w}×${h} pikselli rasm ${c} rangli palitrada saqlangan. Rasm hajmi necha bayt?`, by, wrongs(by, [w * h * bits, w * h, by * 2]), `${w} × ${h} = ${w * h} piksel, har biri ${bits} bit → ${w * h * bits} bit = ${by} bayt.`); },
      L => { const len = R(10, 60), k = pick([8, 16, 32, 64]), b = Math.log2(k), t = len * b;
        return mk(`${k} belgili alifboda yozilgan ${len} belgili xabar necha bit axborot olib yuradi?`, t, wrongs(t, [len * 8, len * k, t + len]), `Bir belgi log₂${k} = ${b} bit → ${len} × ${b} = ${t} bit.`); },
      L => L < 2 ? null : (() => { const mb = pick([1, 2, 4, 8]), sp = pick([256, 512, 1024, 2048]), t = mb * 8192 / sp;
        return mk(`${mb} MB hajmli fayl ${sp} Kbit/s tezlikda necha soniyada uzatiladi?`, t, wrongs(t, [t / 8, t * 2, Math.round(mb * 8000 / sp)]), `${mb} MB = ${mb * 1024} KB = ${mb * 8192} Kbit. ${mb * 8192} : ${sp} = ${t} s.`); })(),
      L => L < 2 ? null : (() => { const n = R(2, 12), r = pick([32, 64]), c = pick([32, 64]), kb = n * r * c * 2 / 1024;
        return mk(`Matn ${n} betdan iborat, har betda ${r} qator, har qatorda ${c} belgi. Har belgi Unicode'da 16 bit. Matn hajmi necha KB?`, kb, wrongs(kb, [kb / 2, kb * 8, n * r * c / 1024]), `${n} × ${r} × ${c} = ${n * r * c} belgi × 2 bayt = ${n * r * c * 2} bayt = ${kb} KB.`); })(),
      L => { const p = pick([["1 Kbayt", "8192 bit", ["1000 bit", "1024 bit", "8000 bit"], "1 KB = 1024 bayt = 1024 × 8 = 8192 bit."], ["1 Mbayt", "1024 Kbayt", ["1000 Kbayt", "8 Kbayt", "1024 bayt"], "1 MB = 1024 KB."], ["1 Gbayt", "1024 Mbayt", ["1000 Mbayt", "8 Mbayt", "1024 Kbayt"], "1 GB = 1024 MB."]]);
        return mk(`${p[0]} nimaga teng?`, p[1], p[2], p[3]); }
    ],
    logic: (() => {
      const E = [["A VA B", (a, b) => a && b], ["A YOKI B", (a, b) => a || b], ["EMAS A", a => !a], ["A VA EMAS B", (a, b) => a && !b], ["(A YOKI B) VA C", (a, b, c) => (a || b) && c],
        ["EMAS (A VA B)", (a, b) => !(a && b)], ["A YOKI (B VA EMAS C)", (a, b, c) => a || (b && !c)], ["(EMAS A YOKI B) VA (A YOKI C)", (a, b, c) => (!a || b) && (a || c)], ["EMAS (A YOKI C) YOKI B", (a, b, c) => !(a || c) || b]];
      const E2 = [["A XOR B", (a, b) => a !== b], ["(A XOR B) VA C", (a, b, c) => (a !== b) && c], ["A → B", (a, b) => !a || b], ["(A → B) VA (B → C)", (a, b, c) => (!a || b) && (!b || c)], ["A ≡ B", (a, b) => a === b]];
      const pool = L => L < 2 ? E : E.concat(E2);
      const T = v => v ? "1" : "0";
      return [
        L => { const vals = [R(0, 1), R(0, 1), R(0, 1)]; const ex = shuffle(pool(L)); const t = ex.find(e => e[1](...vals.map(Boolean))), f = ex.filter(e => !e[1](...vals.map(Boolean))).slice(0, 3);
          if (!t || f.length < 3) return null;
          return mk(`A = ${vals[0]}, B = ${vals[1]}, C = ${vals[2]} bo'lsa, qaysi ifoda ROST (1)?`, t[0], f.map(x => x[0]), `Har bir ifodani qavslardan boshlab hisoblang. ${t[0]} = 1, qolganlari 0.`); },
        L => { const e = pick(pool(L)); let n = 0; for (let m = 0; m < 8; m++) if (e[1](!!(m & 4), !!(m & 2), !!(m & 1))) n++;
          return mk(`A, B, C o'zgaruvchilarning barcha 8 ta qiymatlar to'plami uchun "${e[0]}" ifodasi necha marta ROST bo'ladi?`, n, wrongs(n, [8 - n, n + 1, n - 1]), `Rostlik jadvalini to'ldirib, 1 lar sanaladi: ${n} ta.`); },
        L => { const a = R(3, 9), b = a + R(3, 7); let n = 0; for (let x = 1; x <= 20; x++) if (!(x > a && x < b)) n++;
          return mk(`1 dan 20 gacha bo'lgan nechta butun x uchun "EMAS ((x > ${a}) VA (x < ${b}))" ifodasi ROST?`, n, wrongs(n, [20 - n, b - a - 1, n + 1]), `Ichki qism ${a + 1}…${b - 1} sonlarda rost (${b - a - 1} ta). EMAS qolganlarini oladi: 20 − ${b - a - 1} = ${n}.`); },
        L => pick([() => mk(`"EMAS (A VA B)" ifodasiga teng kuchli ifodani toping.`, "EMAS A YOKI EMAS B", ["EMAS A VA EMAS B", "A YOKI B", "EMAS A VA B"], "De Morgan qonuni: EMAS (A VA B) = EMAS A YOKI EMAS B."),
          () => mk(`"EMAS (A YOKI B)" ifodasiga teng kuchli ifodani toping.`, "EMAS A VA EMAS B", ["EMAS A YOKI EMAS B", "A VA B", "A YOKI EMAS B"], "De Morgan qonuni: EMAS (A YOKI B) = EMAS A VA EMAS B."),
          () => mk(`"A → B" (implikatsiya) qachon YOLG'ON bo'ladi?`, "A = 1, B = 0", ["A = 0, B = 1", "A = 0, B = 0", "A = 1, B = 1"], "Implikatsiya faqat rostdan yolg'on kelib chiqqanda yolg'on: 1 → 0 = 0.")])(),
        L => L < 2 ? null : (() => { const a = R(0, 15), b = R(0, 15), x = a ^ b;
          return mk(`Bitlar bo'yicha XOR: ${toB(a, 2).padStart(4, "0")} XOR ${toB(b, 2).padStart(4, "0")} = ?`, toB(x, 2).padStart(4, "0"), wrongs(toB(x, 2).padStart(4, "0"), [toB(a | b, 2).padStart(4, "0"), toB(a & b, 2).padStart(4, "0"), toB(~x & 15, 2).padStart(4, "0"), toB(x ^ 1, 2).padStart(4, "0"), toB(x ^ 8, 2).padStart(4, "0"), toB(x ^ 4, 2).padStart(4, "0")]), "XOR: bitlar har xil bo'lsa 1, bir xil bo'lsa 0."); })(),
        L => { const v = [R(0, 1), R(0, 1)]; const rows = [[0, 0], [0, 1], [1, 0], [1, 1]]; const e = pick(pool(L).filter(x => x[1].length <= 2)); const col = rows.map(r => T(e[1](!!r[0], !!r[1]))).join("");
          return mk(`A va B ning (00, 01, 10, 11) qiymatlari uchun "${e[0]}" ifodasining natijalar ustuni qanday?`, col, wrongs(col, [col.split("").reverse().join(""), col.split("").map(c => c === "1" ? "0" : "1").join(""), "0001", "0111", "0110"]), `Har satrni alohida hisoblaymiz → ${col}.`); }
      ];
    })(),
    puzzle: [
      L => { const t = R(0, L < 2 ? 2 : 4); let s = [], ex = "";
        if (t === 0) { const a = R(1, 5), d0 = R(1, 3); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d0 + i - 1); ex = `Farqlar ${d0}, ${d0 + 1}, ${d0 + 2}, … bittadan oshadi.`; }
        else if (t === 1) { const a = R(1, 3), q = R(2, 3); s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] * q); ex = `Har safar ×${q}.`; }
        else if (t === 2) { const a = R(1, 3), b = R(2, 4); s = [a, b]; for (let i = 2; i < 6; i++) s.push(s[i - 1] + s[i - 2]); ex = "Har bir son oldingi ikkitasining yig'indisi (Fibonachchi kabi)."; }
        else if (t === 3) { const k = R(1, 3); s = []; for (let i = 1; i <= 6; i++) s.push(i * i + k); ex = `n² + ${k}: 1, 4, 9, 16, … ga ${k} qo'shilgan.`; }
        else { const a = R(10, 20), p = R(3, 6), m = R(1, 2); s = [a]; for (let i = 1; i < 6; i++) s.push(i % 2 ? s[i - 1] + p : s[i - 1] - m); ex = `Navbat bilan +${p} va −${m}.`; }
        const ans = s.pop();
        return mk(`Qonuniyatni toping: ${s.join(", ")}, ?`, ans, wrongs(ans, [ans + 1, ans - 2, s[4] * 2]), ex); },
      L => { const n = pick(L < 2 ? [3, 8, 9, 10, 27] : [9, 12, 26, 27, 28, 80, 81, 100]); let k = 0, p = 1; while (p < n) { p *= 3; k++; }
        return mk(`${n} ta tanganing bittasi soxta va boshqalaridan yengilroq. Tarozida (toshlarsiz, ikki pallali) kamida necha tortishda uni albatta topish mumkin?`, k, wrongs(k, [Math.ceil(Math.log2(n)), k + 1, k - 1]), `Har tortish 3 natija beradi (chap og'ir, o'ng og'ir, teng) → tangalarni 3 guruhga bo'lamiz. 3^${k} = ${3 ** k} ≥ ${n} → ${k} ta tortish.`); },
      L => { const d = R(3, 7), q = Math.random() < .5;
        return q ? mk(`Sehrli gulning har bir kurtagidan har kuni 2 ta yangi kurtak o'sib chiqadi (eski kurtak novdaga aylanadi). Boshida 1 ta kurtak bor edi. ${d} kundan keyin nechta kurtak bo'ladi?`, 2 ** d, wrongs(2 ** d, [2 * d, 2 ** d - 1, 2 ** (d + 1) - 1]), `Har kuni kurtaklar ikki baravar: 2^${d} = ${2 ** d}. Bu ikkilik daraxt — informatikada rekursiyaning namunasi.`)
          : mk(`Sehrli gulda hozir ${2 ** d} ta kurtak bor. Har kuni har bir kurtakdan 2 ta yangisi chiqadi (boshida 1 ta edi). Gul necha kundan beri o'syapti?`, d, wrongs(d, [2 ** d / 2, d + 1, 2 * d]), `2^${d} = ${2 ** d} → ${d} kun (daraxt balandligi).`); },
      L => { const c = R(2, 6), k = R(2, 4), ans = c * (k - 1) + 1;
        return mk(`Qorong'i xonadagi qutida ${c} xil rangli paypoqlar ko'p. Bir xil rangli ${k} ta paypoq albatta bo'lishi uchun kamida nechta paypoq olish kerak?`, ans, wrongs(ans, [c * k, c + k, ans - 1]), `Eng yomon holat: har rangdan ${k - 1} tadan = ${c * (k - 1)} ta. Yana bittasi — ${ans} (Dirixle prinsipi).`); },
      L => { const n = R(10, 400), d = n % 7, s = R(0, 6);
        return mk(`Bugun ${DAYS[s]}. ${n} kundan keyin haftaning qaysi kuni bo'ladi?`, DAYS[(s + d) % 7], [DAYS[(s + d + 1) % 7], DAYS[(s + d + 6) % 7], DAYS[(s + d + 3) % 7]], `${n} = 7 × ${Math.floor(n / 7)} + ${d}. To'liq haftalar kunni o'zgartirmaydi → ${d} kun oldinga: ${DAYS[(s + d) % 7]}.`); },
      L => pick([
        () => mk(`Orolda ritsarlar (doim rost gapiradi) va yolg'onchilar (doim yolg'on) yashaydi. A: "B — yolg'onchi". B: "Ikkalamiz ham ritsarmiz". Kim kim?`, "A — ritsar, B — yolg'onchi", ["Ikkalasi ritsar", "Ikkalasi yolg'onchi", "A — yolg'onchi, B — ritsar"], "B ritsar bo'lsa, A ham ritsar, lekin A B ni yolg'onchi degan — qarama-qarshilik. Demak B yolg'onchi, A rost gapirgan."),
        () => mk(`Uch kishidan biri vazani sindirdi. Ali: "Men emas". Vali: "Ali sindirdi". Soli: "Men emas". Faqat bittasi rost gapirgan. Kim sindirgan?`, "Soli", ["Ali", "Vali", "Aniqlab bo'lmaydi"], "Soli sindirgan bo'lsa: Ali rost, Vali yolg'on, Soli yolg'on — bitta rost. Boshqa variantlarda rostlar soni 1 ga teng emas."),
        () => mk(`Qutilarda "olma", "nok", "aralash" yozuvlari bor, lekin HAR BIRI noto'g'ri. "Aralash" qutidan bitta meva olindi — u olma. "Nok" yozuvli qutida aslida nima bor?`, "Aralash", ["Olma", "Nok", "Aniqlab bo'lmaydi"], "\"Aralash\" qutida aralash bo'lolmaydi, olma chiqdi → u olma qutisi. \"Olma\" yozuvli qutida olma emas → nok. Qolgan \"Nok\" qutida — aralash.")
      ])()
    ],
    algo: [
      L => { const op2 = L < 3 ? 2 : pick([2, 3]); const a = R(1, 5), b = R(L < 2 ? 12 : 20, L < 2 ? 30 : 70);
        const d = new Map([[a, 0]]), q = [a]; while (q.length) { const x = q.shift(); for (const y of [x + 1, x * op2]) if (y <= b && !d.has(y)) { d.set(y, d.get(x) + 1); q.push(y); } }
        const ans = d.get(b);
        return mk(`Ijrochida 2 ta buyruq bor: 1) 1 qo'sh, 2) ${op2} ga ko'paytir. ${a} sonidan ${b} sonini olish uchun eng kamida nechta buyruq kerak?`, ans, wrongs(ans, [ans + 1, ans - 1, b - a]), `Teskari yo'ldan yurish qulay: ${b} dan boshlab, ${op2} ga bo'linsa bo'lamiz, aks holda 1 ayiramiz. Eng kam: ${ans} ta.`); },
      L => L < 2 ? null : (() => { const a = R(1, 3), b = R(10, 22); const f = Array(b + 1).fill(0); f[a] = 1; for (let x = a; x <= b; x++) { if (x + 1 <= b) f[x + 1] += f[x]; if (x * 2 <= b) f[x * 2] += f[x]; }
        return mk(`Buyruqlar: 1) 1 qo'sh, 2) 2 ga ko'paytir. ${a} sonini ${b} ga aylantiradigan nechta har xil dastur bor?`, f[b], wrongs(f[b], [f[b] + 1, f[b - 1], b - a]), `Dinamik hisob: K(x) = K(x−1) + (x juft bo'lsa K(x/2)). K(${a}) = 1 dan boshlab jadval to'ldiriladi → K(${b}) = ${f[b]}.`); })(),
      L => { const n = R(10, 30), k = R(2, 5); let s = 0; for (let i = 1; i <= n; i++) if (i % k === 0) s += i;
        return mk("Algoritm natijasi qanday?", s, wrongs(s, [s + k, Math.floor(n / k), s - k]), `1 dan ${n} gacha ${k} ga bo'linadigan sonlar yig'iladi: ${s}.`, `s := 0\ni = 1 dan ${n} gacha:\n    agar i mod ${k} = 0 bo'lsa:\n        s := s + i\nchiqar s`); },
      L => { const n = R(100, L < 2 ? 999 : 99999); let s = 0, m = n, c = 0; while (m > 0) { s += m % 10; m = Math.floor(m / 10); c++; } const t = Math.random() < .5;
        return mk("Algoritm natijasi qanday?", t ? s : c, wrongs(t ? s : c, t ? [c, s + 1, n % 10] : [s, c + 1, c - 1]), t ? `Sonning raqamlari yig'indisi: ${String(n).split("").join(" + ")} = ${s}.` : `Sonning raqamlari soni: ${c}.`,
          `n := ${n}\n${t ? "s" : "k"} := 0\nhozircha n > 0:\n    ${t ? "s := s + n mod 10" : "k := k + 1"}\n    n := n div 10\nchiqar ${t ? "s" : "k"}`); },
      L => { const a = R(2, 6), b = R(2, 6), c = R(1, 3); const ans = a * b * c;
        return mk(`Tashqi sikl ${a} marta, ichidagi sikl ${b} marta, uning ichidagi buyruq har safar ${c} ta yulduzcha chiqaradi. Jami nechta yulduzcha chiqadi?`, ans, wrongs(ans, [a + b + c, a * b, a * b + c]), `Ichma-ich sikllarda takrorlar ko'paytiriladi: ${a} × ${b} × ${c} = ${ans}.`); }
    ],
    graph: [
      L => { const N = 5, w = {}; const add = (u, v, x) => { w[u + v] = x; };
        for (let i = 0; i < N - 1; i++) add(L3[i], L3[i + 1], R(2, 9)); for (let t = 0; t < 3; t++) { const i = R(0, N - 3), j = R(i + 2, N - 1); add(L3[i], L3[j], R(3, 14)); }
        const es = Object.entries(w), dist = { A: 0 }, done = new Set();
        for (let it = 0; it < N; it++) { const u = Object.keys(dist).filter(k => !done.has(k)).sort((a, b) => dist[a] - dist[b])[0]; if (!u) break; done.add(u);
          es.forEach(([k, x]) => { const [p, q] = k.split(""); [[p, q], [q, p]].forEach(([s, t]) => { if (s === u && (dist[t] === undefined || dist[u] + x < dist[t])) dist[t] = dist[u] + x; }); }); }
        const ans = dist.E, chain = es.filter(([k]) => L3.indexOf(k[1]) - L3.indexOf(k[0]) === 1).reduce((a, [, x]) => a + x, 0);
        return mk(`Shaharlar orasidagi yo'llar (km): ${es.map(([k, x]) => k[0] + "–" + k[1] + ": " + x).join(", ")}. A dan E gacha eng qisqa yo'l necha km?`, ans, wrongs(ans, [chain, ans + 2, ans - 1]), `Qisqa yo'llarni A dan boshlab qadamma-qadam yangilaymiz (Deykstra g'oyasi). A→E eng qisqasi ${ans} km.`); },
      L => { const n = R(5, 30), t = Math.random() < .5;
        return t ? mk(`${n} ta uchli daraxtda (siklsiz bog'langan graf) nechta qirra bor?`, n - 1, wrongs(n - 1, [n, n + 1, n * (n - 1) / 2]), "Daraxtda har doim qirralar = uchlar − 1.")
          : mk(`${n} ta shaharning har ikkisi orasida bittadan to'g'ri yo'l bor. Jami nechta yo'l?`, n * (n - 1) / 2, wrongs(n * (n - 1) / 2, [n * (n - 1), n - 1, n * n]), `To'liq graf: n(n−1)/2 = ${n}·${n - 1}/2 = ${n * (n - 1) / 2}.`); },
      L => { const d = [...Array(R(4, 7))].map(() => R(1, 5)); if (d.reduce((a, b) => a + b, 0) % 2) d[0]++; const s = d.reduce((a, b) => a + b, 0);
        return mk(`Grafning uchlari darajalari: ${d.join(", ")}. Grafda nechta qirra bor?`, s / 2, wrongs(s / 2, [s, d.length, s / 2 + 1]), `Har qirra 2 ta uchga tegadi: darajalar yig'indisi = 2 × qirralar. ${s} : 2 = ${s / 2}.`); },
      L => { const n = 6; let arcs, f; for (let t = 0; t < 40; t++) { arcs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.random() < (j === i + 1 ? .85 : .35)) arcs.push([i, j]); f = Array(n).fill(0); f[0] = 1; for (let j = 1; j < n; j++) arcs.forEach(([a, b]) => { if (b === j) f[j] += f[a]; }); if (f[n - 1] >= 2) break; }
        return mk(`Bir tomonlama yo'llar: ${arcs.map(([a, b]) => L3[a] + "→" + L3[b]).join(", ")}. A dan F ga nechta har xil yo'l bor?`, f[n - 1], wrongs(f[n - 1], [arcs.length, f[n - 1] + 1, f[n - 2] || 1]), `Har shaharga yo'llar soni = unga kiruvchi yo'llar boshidagi sonlar yig'indisi: ${L3.split("").map((c, i) => c + "=" + f[i]).join(", ")}.`); },
      L => L < 2 ? null : (() => { const r = R(3, 5), c = R(3, 6), ans = r + c - 2;
        return mk(`${r}×${c} katakli labirintda devor yo'q. Yuqori chap katakdan pastki o'ngga qo'shni kataklar orqali (yuqori/past/chap/o'ng) eng kamida necha qadamda borish mumkin? (BFS)`, ans, wrongs(ans, [r * c - 1, r + c, ans - 1]), `Pastga ${r - 1} va o'ngga ${c - 1} qadam: ${ans}.`); })()
    ],
    comb: [
      L => { const n = R(2, 5), k = R(2, 5), ans = n ** k;
        return mk(`${n} xil harfdan ${k} harfli nechta so'z (ma'noli bo'lishi shart emas) tuzish mumkin? Harflar takrorlanishi mumkin.`, ans, wrongs(ans, [k ** n, n * k, C(n + k - 1, k)]), `Har o'ringa ${n} variant: ${n}^${k} = ${ans}.`); },
      L => { const n = R(3, 7), ans = fact(n);
        return mk(`${n} nafar o'quvchini bir qatorga necha xil usulda turg'izish mumkin?`, ans, wrongs(ans, [n * n, fact(n - 1), 2 ** n]), `${n}! = ${[...Array(n)].map((_, i) => i + 1).join("·")} = ${ans}.`); },
      L => { const n = R(5, 20), ans = n * (n - 1) / 2;
        return mk(`${n} kishi uchrashganda har biri boshqasi bilan bir martadan qo'l berib ko'rishdi. Jami nechta qo'l berib ko'rishish bo'ldi?`, ans, wrongs(ans, [n * (n - 1), n * n, n - 1]), `Juftliklar soni: C(${n}, 2) = ${n}·${n - 1}/2 = ${ans}.`); },
      L => L < 2 ? null : (() => { const n = R(5, 10), k = 3, ans = C(n, k);
        return mk(`${n} o'quvchidan 3 kishilik guruhni necha xil usulda tanlash mumkin (tartib muhim emas)?`, ans, wrongs(ans, [n * (n - 1) * (n - 2), C(n, 2), n * 3]), `C(${n}, 3) = ${n}·${n - 1}·${n - 2} / 6 = ${ans}.`); })(),
      L => { const a = R(1, 2), b = R(2, 3), ans = 26 ** a * 10 ** b;
        return mk(`Kod ${a} ta lotin harfi (26 ta) va keyin ${b} ta raqamdan iborat. Nechta har xil kod bor?`, ans, wrongs(ans, [26 * a + 10 * b, 36 ** (a + b), 26 ** a + 10 ** b]), `26^${a} · 10^${b} = ${ans}.`); },
      L => { const k = R(2, 4), ans = 12 * (k - 1) + 1;
        return mk(`Sinfda kamida nechta o'quvchi bo'lsa, ulardan ${k} nafari bir oyda tug'ilgani aniq bo'ladi?`, ans, wrongs(ans, [12 * k, 12 * (k - 1), 12 + k]), `Eng yomon holat: har oyda ${k - 1} tadan = ${12 * (k - 1)}. Yana 1 kishi → ${ans}.`); }
    ],
    py: [
      L => { const a = R(10, 40), b = R(2, 7), t = pick(["//", "%"]), ans = t === "//" ? Math.floor(a / b) : a % b;
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [t === "//" ? a % b : Math.floor(a / b), (a / b).toFixed(1), ans + 1]), t === "//" ? `// — butun bo'lish: ${a} // ${b} = ${ans}.` : `% — qoldiq: ${a} = ${b}·${Math.floor(a / b)} + ${ans}.`, `print(${a} ${t} ${b})`); },
      L => { const a = R(2, 6), b = R(2, 5), c = R(2, 4), ans = a + b * c ** 2;
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [(a + b) * c ** 2, a + (b * c) ** 2, a + b * c * 2]), `Avval daraja: ${c}**2 = ${c * c}, keyin ko'paytirish: ${b}·${c * c} = ${b * c * c}, so'ng qo'shish: ${ans}.`, `print(${a} + ${b} * ${c} ** 2)`); },
      L => { const n = R(5, 12), k = R(2, 3); let s = 0; for (let i = 0; i < n; i += k) s += i;
        return mk("Ekranga nima chiqadi?", s, wrongs(s, [s + n, s - k, (n * (n - 1)) / 2]), `range(0, ${n}, ${k}): ${[...Array(Math.ceil(n / k))].map((_, i) => i * k).join(", ")} → yig'indi ${s}.`, `s = 0\nfor i in range(0, ${n}, ${k}):\n    s += i\nprint(s)`); },
      L => L < 2 ? null : (() => { const L0 = [...Array(6)].map(() => R(1, 20)), t = R(5, 12); const r = L0.filter(x => x > t); const ans = r.length;
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [6 - ans, ans + 1, r.reduce((a, b) => a + b, 0)]), `${t} dan katta elementlar: ${r.join(", ") || "yo'q"} → ${ans} ta.`, `a = [${L0.join(", ")}]\nk = 0\nfor x in a:\n    if x > ${t}:\n        k += 1\nprint(k)`); })(),
      L => L < 2 ? null : (() => { const n = R(20, 200); let x = n, c = 0; while (x > 1) { x = x % 2 ? 3 * x + 1 : x / 2; c++; if (c > 200) return null; }
        return c > 40 ? null : mk("Ekranga nima chiqadi? (Kollats ketma-ketligi)", c, wrongs(c, [c + 1, c - 1, Math.round(Math.log2(n))]), `Har qadamda: juft bo'lsa 2 ga bo'linadi, toq bo'lsa 3x+1. ${n} dan 1 gacha ${c} qadam.`, `x = ${n}\nc = 0\nwhile x != 1:\n    if x % 2 == 0:\n        x = x // 2\n    else:\n        x = 3 * x + 1\n    c += 1\nprint(c)`); })(),
      L => L < 3 ? null : (() => { const n = R(4, 9), ans = [...Array(n)].map((_, i) => i * i).filter(v => v % 2 === 0).reduce((a, b) => a + b, 0);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [[...Array(n)].map((_, i) => i * i).reduce((a, b) => a + b, 0), ans + n, ans - 4]), `range(${n}) dagi i² lardan juftlari: ${[...Array(n)].map((_, i) => i * i).filter(v => v % 2 === 0).join(" + ")} = ${ans}.`, `print(sum(i * i for i in range(${n}) if i * i % 2 == 0))`); })(),
      L => L < 3 ? null : (() => { const a = R(2, 5), b = R(2, 4);
        const f = (x, y) => y === 0 ? 1 : x * f(x, y - 1), ans = f(a, b);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [a * b, b ** a, ans * a]), `f(a, b) = a · f(a, b−1), f(a, 0) = 1 → ${a}^${b} = ${ans}.`, `def f(a, b):\n    if b == 0:\n        return 1\n    return a * f(a, b - 1)\nprint(f(${a}, ${b}))`); })(),
      L => { const w = pick(["olimpiada", "informatika", "dasturchi", "algoritm", "prostudent"]), k = R(2, 3);
        return mk("Ekranga nima chiqadi?", w.length * k, wrongs(w.length * k, [w.length + k, w.length, w.length * k + 1]), `len("${w}") = ${w.length}, ${k} ga ko'paytirildi.`, `s = "${w}"\nprint(len(s) * ${k})`); }
    ],
    str: [
      L => { const s = pick(["informatika", "olimpiada", "algoritmlar", "dasturlash", "kompyuter"]), a = R(0, 3), b = a + R(2, 5), ans = s.slice(a, b);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [s.slice(a, b + 1), s.slice(a + 1, b + 1), s.slice(a - 1 < 0 ? 0 : a - 1, b), s.slice(a + 1, b), s.slice(a, b - 1), s.slice(a + 1, b + 2)]), `Kesma [${a}:${b}] — ${a}-indeksdan ${b - 1}-indeksgacha (${b} kirmaydi). Indeks 0 dan boshlanadi.`, `s = "${s}"\nprint(s[${a}:${b}])`); },
      L => { const s = pick(["python", "kitob", "maktab", "robot", "sinf"]), t = pick(["[::-1]", "[::2]", "[1::2]"]), ans = t === "[::-1]" ? s.split("").reverse().join("") : t === "[::2]" ? s.split("").filter((_, i) => i % 2 === 0).join("") : s.split("").filter((_, i) => i % 2).join("");
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [s, s.split("").reverse().join(""), s.split("").filter((_, i) => i % 2 === 0).join(""), s.split("").filter((_, i) => i % 2).join("")]), t === "[::-1]" ? "[::-1] — satrni teskari o'qiydi." : t === "[::2]" ? "[::2] — 0, 2, 4, … indekslar." : "[1::2] — 1, 3, 5, … indekslar.", `s = "${s}"\nprint(s${t})`); },
      L => { const s = pick(["abrakadabra", "banana", "olimpiada", "mississippi", "kokkakola"]), ch = pick([...new Set(s.split(""))]), t = Math.random() < .5, ans = t ? s.split(ch).length - 1 : s.indexOf(ch);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, t ? [ans + 1, s.indexOf(ch), ans - 1] : [s.indexOf(ch) + 1, s.lastIndexOf(ch), s.split(ch).length - 1]), t ? `"${ch}" harfi ${ans} marta uchraydi.` : `"${ch}" birinchi marta ${ans}-indeksda (0 dan sanaladi).`, `s = "${s}"\nprint(s.${t ? "count" : "find"}("${ch}"))`); },
      L => { const a = [...Array(4)].map(() => R(1, 9)), x = R(1, 9); const b = a.slice(); b.append = 0; b.push(x); const p = b.shift(); const ans = b.reduce((u, v) => u + v, 0);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [ans + p, ans - x, a.reduce((u, v) => u + v, 0)]), `append(${x}) oxiriga qo'shadi, pop(0) birinchisini (${p}) olib tashlaydi → [${b.join(", ")}], yig'indi ${ans}.`, `a = [${a.join(", ")}]\na.append(${x})\na.pop(0)\nprint(sum(a))`); },
      L => { const s = pick(["olma", "kitob", "dasturchi", "maktab", "robot"]), ans = s.split("").sort().join("");
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [s.split("").reverse().join(""), s, ans.split("").reverse().join("")]), "sorted() harflarni alifbo tartibida ro'yxatga yig'adi, join ularni satrga birlashtiradi.", `s = "${s}"\nprint("".join(sorted(s)))`); },
      L => L < 2 ? null : (() => { const w = pick(["kiyik", "radar", "olma", "qazaq", "kitob", "level", "anana"]), ans = w === w.split("").reverse().join("") ? "True" : "False";
        return mk("Ekranga nima chiqadi?", ans, [ans === "True" ? "False" : "True", w.split("").reverse().join(""), "Xato"], `${w} teskarisi ${w.split("").reverse().join("")} → ${ans === "True" ? "palindrom" : "palindrom emas"}.`, `s = "${w}"\nprint(s == s[::-1])`); })()
    ],
    rec: [
      L => { const n = R(3, 8), ans = fact(n);
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [fact(n - 1), n * n, ans / n + n]), `f(${n}) = ${n}·f(${n - 1}) = … = ${[...Array(n)].map((_, i) => n - i).join("·")} = ${ans}.`, `def f(n):\n    if n <= 1:\n        return 1\n    return n * f(n - 1)\nprint(f(${n}))`); },
      L => { const n = R(5, 14), F = [0, 1, 1]; for (let i = 3; i <= n; i++) F[i] = F[i - 1] + F[i - 2];
        return mk("Ekranga nima chiqadi?", F[n], wrongs(F[n], [F[n - 1], F[n + 0] + 1, F[n - 1] + F[n - 3]]), `1, 1, 2, 3, 5, 8, … → f(${n}) = ${F[n]}.`, `def f(n):\n    if n <= 2:\n        return 1\n    return f(n - 1) + f(n - 2)\nprint(f(${n}))`); },
      L => { const n = R(4, 8), c = [0, 1, 1]; for (let i = 3; i <= n; i++) c[i] = 1 + c[i - 1] + c[i - 2];
        return mk(`Oldingi savoldagi f (Fibonachchi, f(1) = f(2) = 1) funksiyasi f(${n}) hisoblanganda jami necha marta chaqiriladi (birinchi chaqiruv ham sanaladi)?`, c[n], wrongs(c[n], [n, 2 ** (n - 1), c[n] - 1]), `C(n) = 1 + C(n−1) + C(n−2), C(1) = C(2) = 1 → C(${n}) = ${c[n]}. Shuning uchun oddiy rekursiv Fibonachchi sekin!`); },
      L => { const n = R(5, 200); let x = n, k = 0; while (x > 1) { x = Math.floor(x / 2); k++; }
        return mk("Ekranga nima chiqadi?", k, wrongs(k, [k + 1, Math.ceil(n / 2), k - 1]), `Har chaqiruvda n ikki baravar kichrayadi: ${n} → … → 1. ${k} ta qadam (⌊log₂ ${n}⌋).`, `def g(n):\n    if n <= 1:\n        return 0\n    return g(n // 2) + 1\nprint(g(${n}))`); },
      L => { const n = R(3, 10), ans = 2 ** n - 1;
        return mk(`Xanoy minorasi: ${n} ta disk. Eng kamida nechta yurish kerak?`, ans, wrongs(ans, [2 ** n, n * n, 2 * n - 1]), `H(n) = 2·H(n−1) + 1 → 2^${n} − 1 = ${ans}.`); },
      L => L < 2 ? null : (() => { const n = R(2, 5); let out = []; const f = k => { if (k === 0) return; out.push(k); f(k - 1); out.push(k); }; f(n); const ans = out.join(" ");
        return mk("Ekranga nima chiqadi?", ans, wrongs(ans, [out.slice(0, n).join(" "), out.slice().reverse().join(" "), [...out.slice(0, n), ...out.slice(0, n)].join(" "), [...out.slice(0, n), 0, ...out.slice(n)].join(" "), out.slice(n).join(" ")]), "Chaqiruvdan oldin print — kamayish, chaqiruvdan keyin print — qaytishda o'sish.", `def f(k):\n    if k == 0:\n        return\n    print(k, end=" ")\n    f(k - 1)\n    print(k, end=" ")\nf(${n})`); })()
    ],
    sort: [
      L => { const a = shuffle([...Array(R(5, 6))].map((_, i) => (i + 1) * R(1, 3) + i)), ans = inv(a);
        return mk(`[${a.join(", ")}] massivini pufakchali saralash (faqat yonma-yon almashtirish) bilan o'sish tartibiga keltirish uchun nechta almashtirish bajariladi?`, ans, wrongs(ans, [a.length * (a.length - 1) / 2, ans + 1, ans - 1]), `Almashtirishlar soni = tartibsiz juftliklar (inversiyalar) soni = ${ans}.`); },
      L => { const a = shuffle([...Array(6)].map(() => R(1, 30))), b = a.slice(); for (let j = 0; j < b.length - 1; j++) if (b[j] > b[j + 1]) [b[j], b[j + 1]] = [b[j + 1], b[j]];
        const ans = b.join(", "), sorted = a.slice().sort((x, y) => x - y).join(", ");
        return mk(`[${a.join(", ")}] massivida pufakchali saralashning BIRINCHI o'tishidan keyin massiv qanday bo'ladi?`, ans, wrongs(ans, [sorted, a.join(", "), b.slice().reverse().join(", "), (() => { const c = a.slice(); for (let j = 0; j < 2; j++) if (c[j] > c[j + 1]) [c[j], c[j + 1]] = [c[j + 1], c[j]]; return c.join(", "); })(), (() => { const c = b.slice(); [c[0], c[1]] = [c[1], c[0]]; return c.join(", "); })()]), "Bir o'tishda chapdan o'ngga yonma-yon juftliklar solishtiriladi; eng katta element oxiriga 'suzib chiqadi'."); },
      L => { const a = shuffle([...Array(6)].map((_, i) => i * 3 + R(1, 2))), b = a.slice(); for (let i = 0; i < 2; i++) { let m = i; for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j; [b[i], b[m]] = [b[m], b[i]]; }
        return mk(`[${a.join(", ")}] massivi tanlash (selection) saralashi bilan saralanmoqda. 2 qadamdan keyin massiv qanday?`, b.join(", "), wrongs(b.join(", "), [a.slice().sort((x, y) => x - y).join(", "), a.join(", "), (() => { const c = a.slice(); [c[0], c[1]] = [c[1], c[0]]; return c.join(", "); })(), (() => { const c = b.slice(); [c[2], c[3]] = [c[3], c[2]]; return c.join(", "); })(), (() => { const c = b.slice(); [c[4], c[5]] = [c[5], c[4]]; return c.join(", "); })()]), "Har qadamda qolgan qismning eng kichigi topilib, navbatdagi o'ringa qo'yiladi."); },
      L => { const a = [...Array(pick([5, 7, 9]))].map(() => R(1, 50)), s = a.slice().sort((x, y) => x - y), ans = s[(s.length - 1) / 2];
        return mk(`[${a.join(", ")}] sonlarining medianasi (saralangandagi o'rtadagi son) nechaga teng?`, ans, wrongs(ans, [a[(a.length - 1) / 2], Math.round(a.reduce((x, y) => x + y, 0) / a.length), s[(s.length + 1) / 2]]), `Saralaymiz: ${s.join(", ")} → o'rtadagi ${ans}.`); },
      L => { const n = R(5, 20), ans = n * (n - 1) / 2;
        return mk(`Pufakchali saralash ${n} ta elementli massivda (optimallashtirishsiz) jami nechta solishtirish bajaradi?`, ans, wrongs(ans, [n * n, n - 1, n * (n + 1) / 2]), `(n−1) + (n−2) + … + 1 = n(n−1)/2 = ${ans}. Murakkablik O(n²).`); }
    ],
    search: [
      L => { const n = pick([7, 15, 31, 63, 100, 127, 500, 1000, 1023, 4096]); let k = 0; while (2 ** k <= n) k++;
        return mk(`Saralangan ${n} ta elementli massivda ikkilik qidiruv eng yomon holda nechta solishtirish qiladi?`, k, wrongs(k, [n, Math.ceil(n / 2), k + 2]), `Har qadamda oraliq ikki baravar qisqaradi: ⌊log₂ ${n}⌋ + 1 = ${k}.`); },
      L => { const n = pick([10, 16, 20, 50, 64, 100, 1000, 1000000]), k = Math.ceil(Math.log2(n));
        return mk(`Men 1 dan ${n} gacha son o'yladim. "Ha/Yo'q" javobli savollar bilan uni albatta topish uchun eng kamida nechta savol kerak?`, k, wrongs(k, [k + 1, k - 1, Math.ceil(n / 2)]), `Har savol variantlarni ikkiga bo'ladi: 2^${k} = ${2 ** k} ≥ ${n} → ${k} ta savol.`); },
      L => { const a = [...new Set([...Array(12)].map(() => R(1, 60)))].sort((x, y) => x - y).slice(0, 9); if (a.length < 7) return null; const t = pick(a); let l = 0, r = a.length - 1; const seen = [];
        while (l <= r) { const m = Math.floor((l + r) / 2); seen.push(a[m]); if (a[m] === t) break; if (a[m] < t) l = m + 1; else r = m - 1; }
        const ans = seen.join(" → ");
        return mk(`Massiv: [${a.join(", ")}]. Ikkilik qidiruvda ${t} sonini izlaganda qaysi elementlar tekshiriladi? (o'rta = (chap+o'ng)//2)`, ans, wrongs(ans, [a.slice(0, a.indexOf(t) + 1).join(" → "), seen.slice().reverse().join(" → "), [a[Math.floor((a.length - 1) / 2)], t].join(" → "), seen.slice(1).join(" → ") || "—", [...seen.slice(0, -1), a[Math.max(0, a.indexOf(t) - 1)], t].join(" → "), [a[0], ...seen].join(" → ")]), `Har qadamda o'rtadagi element solishtiriladi va kerakli yarmi qoldiriladi: ${ans}.`); },
      L => { const n = R(20, 100), k = R(1, n);
        return mk(`Saralanmagan ${n} ta elementli massivda kerakli son ${k}-o'rinda turibdi. Chiziqli qidiruv uni topguncha nechta solishtirish bajaradi?`, k, wrongs(k, [n, n - k, Math.ceil(Math.log2(n))]), `Chiziqli qidiruv boshidan bittalab tekshiradi → ${k} ta solishtirish.`); }
    ],
    num: [
      L => { const g = R(2, 12), a = g * R(2, 15), b = g * R(2, 15), ans = gcd(a, b);
        return mk(`EKUB(${a}, ${b}) = ?`, ans, wrongs(ans, [g === ans ? ans * 2 : g, Math.min(a, b), ans / 2 || 1]), `Yevklid algoritmi: (a, b) → (b, a mod b). EKUB = ${ans}.`); },
      L => { const a = R(4, 24), b = R(4, 24), ans = a * b / gcd(a, b);
        return mk(`EKUK(${a}, ${b}) = ?`, ans, wrongs(ans, [a * b, gcd(a, b), ans * 2]), `EKUK = a·b / EKUB = ${a}·${b} / ${gcd(a, b)} = ${ans}.`); },
      L => { const n = pick([12, 18, 20, 24, 28, 30, 36, 45, 48, 60, 72, 100]); let d = 0; for (let i = 1; i <= n; i++) if (n % i === 0) d++;
        return mk(`${n} sonining nechta natural bo'luvchisi bor?`, d, wrongs(d, [d - 2, d + 1, Math.floor(n / 2)]), `Bo'luvchilar juft-juft: i va ${n}/i. Sanab chiqamiz: ${[...Array(n)].map((_, i) => i + 1).filter(i => n % i === 0).join(", ")} → ${d} ta.`); },
      L => { const n = R(20, 70); let c = 0; for (let i = 2; i <= n; i++) if (isPrime(i)) c++;
        return mk(`1 dan ${n} gacha nechta tub son bor?`, c, wrongs(c, [c + 1, c - 1, Math.floor(n / 3)]), `Eratosfen g'alviri: ${[...Array(n + 1)].map((_, i) => i).filter(isPrime).join(", ")} → ${c} ta.`); },
      L => { const a = R(2, 9), b = R(10, 99); let r = 1; for (let i = 0; i < b; i++) r = r * a % 10;
        return mk(`${a}^${b} sonining oxirgi raqami qaysi?`, r, wrongs(r, [(a * b) % 10, a, (r + 2) % 10]), `Oxirgi raqamlar davriy takrorlanadi: ${[1, 2, 3, 4].map(k => { let x = 1; for (let i = 0; i < k; i++) x = x * a % 10; return x; }).join(", ")}, … Davr bo'yicha ${b}-daraja → ${r}.`); },
      L => L < 2 ? null : (() => { const k = R(3, 9), a = R(10, 100), b = a + R(50, 400), ans = Math.floor(b / k) - Math.floor((a - 1) / k);
        return mk(`${a} dan ${b} gacha (ikkalasi ham kiradi) nechta son ${k} ga bo'linadi?`, ans, wrongs(ans, [Math.floor((b - a) / k), ans + 1, Math.round((b - a) / k) + 2]), `⌊${b}/${k}⌋ − ⌊${a - 1}/${k}⌋ = ${Math.floor(b / k)} − ${Math.floor((a - 1) / k)} = ${ans}.`); })(),
      L => L < 3 ? null : (() => { const a = R(2, 9), b = R(5, 40), m = pick([7, 11, 13]); let r = 1; for (let i = 0; i < b; i++) r = r * a % m;
        return mk(`${a}^${b} mod ${m} = ?`, r, wrongs(r, [(a * b) % m, (r + 1) % m, m - r]), `Har ko'paytirishdan keyin qoldiq olinadi (modul arifmetika) yoki tez darajaga ko'tarish ishlatiladi → ${r}.`); })()
    ],
    cx: [
      L => { const t = pick([
          ["for i in range(n):\n    s += i", "O(n)", "Bitta sikl n marta."], ["for i in range(n):\n    for j in range(n):\n        s += 1", "O(n²)", "Ikki ichma-ich sikl: n·n."],
          ["i = 1\nwhile i < n:\n    i *= 2", "O(log n)", "i har safar ikki baravar oshadi: log₂ n qadam."], ["i = 1\nwhile i * i <= n:\n    i += 1", "O(√n)", "i √n gacha boradi."],
          ["for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2", "O(n log n)", "Tashqi n, ichki log n."], ["s = n * (n + 1) // 2", "O(1)", "Formula — sikl yo'q."]]);
        return mk("Kodning vaqt murakkabligi qanday?", t[1], ["O(1)", "O(n)", "O(n²)", "O(log n)", "O(n log n)", "O(√n)"].filter(x => x !== t[1]).sort(() => Math.random() - .5).slice(0, 3), t[2], t[0]); },
      L => { const n = R(5, 20), ans = n * (n - 1) / 2;
        return mk("Kod necha marta k += 1 bajaradi?", ans, wrongs(ans, [n * n, n * (n + 1) / 2, n - 1]), `j > i juftliklar: n(n−1)/2 = ${ans}.`, `n = ${n}\nk = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        k += 1`); },
      L => { const t = pick([["O(n)", 2], ["O(n²)", 4], ["O(n³)", 8]]), s = R(1, 5);
        return mk(`${t[0]} murakkablikdagi dastur n = 1000 da ${s} soniya ishladi. n = 2000 da taxminan necha soniya ishlaydi?`, s * t[1], wrongs(s * t[1], [s * 2, s * 4, s * 8, s + 1]), `n ikki baravar oshsa, ${t[0]} da vaqt ${t[1]} baravar oshadi: ${s} × ${t[1]} = ${s * t[1]}.`); },
      L => mk("Katta n uchun qaysi biri eng TEZ o'sadi?", "2ⁿ", ["n²", "n log n", "n³"], "Ko'rsatkichli funksiya har qanday ko'phaddan tez o'sadi: log n < n < n log n < n² < n³ < 2ⁿ."),
      L => { const n = pick([10 ** 5, 10 ** 6, 2 * 10 ** 5]), ok = "O(n log n)";
        return mk(`n = ${n.toLocaleString("ru-RU")}, vaqt chegarasi 1 soniya (taxminan 10⁸ amal). Qaysi algoritm ulguradi?`, ok, ["O(n²)", "O(n³)", "O(2ⁿ)"], `${n.toLocaleString("ru-RU")}² = ${(n * n).toExponential(0)} amal — juda ko'p. n log n ≈ ${(n * 17).toExponential(0)} — ulguradi.`); }
    ],
    greedy: [
      L => { const D = [1, 2, 5, 10], s = R(11, 99); let r = s, c = 0, used = []; for (const d of D.slice().reverse()) { while (r >= d) { r -= d; c++; used.push(d); } }
        return mk(`Tangalar: 1, 2, 5, 10 so'm. ${s} so'mni eng kam nechta tanga bilan to'lash mumkin?`, c, wrongs(c, [c + 1, c - 1, Math.ceil(s / 10)]), `Ochko'z usul: har safar eng katta tanga → ${used.join(" + ")} = ${s} (${c} ta).`); },
      L => { const Ds = pick([[1, 3, 4], [1, 5, 6, 9], [1, 4, 6], [1, 7, 10]]), cand = []; for (let s = 2; s < 30; s++) { let r = s, g = 0; for (const d of Ds.slice().reverse()) while (r >= d) { r -= d; g++; }
          const f = Array(s + 1).fill(1e9); f[0] = 0; for (let x = 1; x <= s; x++) for (const d of Ds) if (d <= x) f[x] = Math.min(f[x], f[x - d] + 1); if (f[s] < g) cand.push([s, g, f[s]]); }
        const [s, g, o] = pick(cand), askG = Math.random() < .5;
        return mk(`Tangalar: ${Ds.join(", ")}. ${s} so'm uchun ${askG ? "ochko'z usul (har doim eng katta tanga) nechta tanga beradi" : "eng kam nechta tanga yetarli"}?`, askG ? g : o, wrongs(askG ? g : o, [askG ? o : g, (askG ? g : o) + 1, s]), `Ochko'z usul ${g} ta beradi, lekin eng yaxshisi ${o} ta (dinamik dasturlash bilan topiladi). Ochko'z usul har doim ham to'g'ri emas!`); },
      L => { const iv = [...Array(6)].map(() => { const a = R(1, 14); return [a, a + R(1, 5)]; }).sort((x, y) => x[0] - y[0]); let c = 0, end = -1; iv.slice().sort((x, y) => x[1] - y[1]).forEach(([a, b]) => { if (a >= end) { c++; end = b; } });
        return mk(`Tadbirlar vaqtlari: ${iv.map(([a, b]) => a + "–" + b).join(", ")}. Bir xonada ustma-ust tushmaydigan eng ko'p nechta tadbir o'tkazish mumkin? (biri tugagan vaqtda boshqasi boshlanishi mumkin)`, c, wrongs(c, [c + 1, c - 1, 6]), "Ochko'z usul: eng ERTA TUGAYDIGAN tadbirni olamiz, keyin u bilan ustma-ust tushmaydigan keyingi eng erta tugaydiganini va hokazo."); },
      L => { const t = [...Array(4)].map(() => R(1, 9)), s = t.slice().sort((a, b) => a - b); let acc = 0, tot = 0; s.forEach(x => { tot += acc; acc += x; });
        return mk(`Navbatda 4 kishi, xizmat vaqtlari: ${t.join(", ")} daqiqa. Ularni qanday tartibga qo'yganda jami KUTISH vaqti eng kam bo'ladi va u necha daqiqa?`, tot, wrongs(tot, [t.reduce((a, b) => a + b, 0), tot + s[3], (() => { let a2 = 0, t2 = 0; s.slice().reverse().forEach(x => { t2 += a2; a2 += x; }); return t2; })()]), `Qisqalarini oldinga: ${s.join(", ")}. Kutishlar: 0 + ${s[0]} + ${s[0] + s[1]} + ${s[0] + s[1] + s[2]} = ${tot}.`); }
    ],
    ds: [
      L => { const ops = [], st = [], out = []; let v = 1; for (let i = 0; i < 7; i++) { if (st.length && Math.random() < .4) { out.push(st.pop()); ops.push("pop"); } else { st.push(v); ops.push("push " + v); v++; } }
        const ans = out.length ? out.join(", ") : "—"; if (!out.length) return null;
        return mk(`Bo'sh STEKda amallar: ${ops.join("; ")}. pop amallari qaysi sonlarni qaytaradi (tartibi bilan)?`, ans, wrongs(ans, [out.slice().reverse().join(", "), out.slice().sort((a, b) => a - b).join(", "), (st.concat(out)).slice(0, out.length).join(", "), out.map(x => x + 1).join(", "), [...out.slice(1), v].join(", "), [1, ...out.slice(1)].join(", "), out.slice(0, -1).concat(v).join(", ")]), "Stek — LIFO: oxirgi qo'yilgan birinchi chiqadi."); },
      L => { const ops = [], q = []; let v = R(1, 5), outs = 0; for (let i = 0; i < 7; i++) { if (q.length && Math.random() < .4) { q.shift(); ops.push("dequeue"); outs++; } else { q.push(v); ops.push("enqueue " + v); v += R(1, 3); } }
        if (!q.length) return null;
        return mk(`Bo'sh NAVBATda amallar: ${ops.join("; ")}. Oxirida navbat boshida qaysi son turadi?`, q[0], wrongs(q[0], [q[q.length - 1], q[1], q[0] + 1]), "Navbat — FIFO: birinchi kirgan birinchi chiqadi."); },
      L => { const s = pick(["(()(()))", "((())())()", "(()((())))", "()(())((()))", "((()()))"]); let d = 0, m = 0; for (const c of s) { d += c === "(" ? 1 : -1; m = Math.max(m, d); }
        return mk(`"${s}" qavslar ketma-ketligining eng katta ichma-ich chuqurligi nechaga teng?`, m, wrongs(m, [m + 1, m - 1, s.length / 2]), `Hisoblagich: "(" da +1, ")" da −1. Eng katta qiymat — ${m}. Bu stek bilan tekshiriladi.`); },
      L => { const s = pick(["(()))(", "(()())", "())(()", "((())", "()()()", "(()(()))"]); let d = 0, ok = true; for (const c of s) { d += c === "(" ? 1 : -1; if (d < 0) ok = false; } ok = ok && d === 0;
        return mk(`"${s}" — to'g'ri qavslar ketma-ketligimi?`, ok ? "Ha" : "Yo'q", ok ? ["Yo'q", "Faqat oxirgi qavs ortiqcha", "Aniqlab bo'lmaydi"] : ["Ha", "Faqat oxirgi qavs ortiqcha", "Aniqlab bo'lmaydi"], "Hisoblagich hech qachon manfiy bo'lmasa va oxirida 0 bo'lsa — to'g'ri."); },
      L => L < 2 ? null : (() => { const a = R(2, 9), b = R(2, 9), c = R(2, 9), t = pick([0, 1]); const ex = t ? `${a} ${b} + ${c} *` : `${a} ${b} ${c} * +`, ans = t ? (a + b) * c : a + b * c;
        return mk(`Postfiks (teskari Polyak) yozuvdagi ifoda qiymati: ${ex}`, ans, wrongs(ans, [t ? a + b * c : (a + b) * c, a * b + c, ans + 1]), "Sonlarni stekka qo'yamiz; amal kelsa, ikkita sonni olib, natijani qaytarib qo'yamiz."); })()
    ],
    dp: [
      L => { const n = R(4, 12), k = L < 2 ? 2 : pick([2, 3]); const f = [1]; for (let i = 1; i <= n; i++) { f[i] = 0; for (let s = 1; s <= k; s++) if (i - s >= 0) f[i] += f[i - s]; }
        return mk(`Zinapoyada ${n} ta pog'ona. Har safar ${k === 2 ? "1 yoki 2" : "1, 2 yoki 3"} pog'ona chiqish mumkin. Tepaga necha xil usulda chiqish mumkin?`, f[n], wrongs(f[n], [f[n - 1], n * k, 2 ** (n - 1)]), `f(n) = ${k === 2 ? "f(n−1) + f(n−2)" : "f(n−1) + f(n−2) + f(n−3)"}, f(0) = 1 → f(${n}) = ${f[n]}.`); },
      L => { const r = R(2, 5), c = R(3, 6), ans = C(r + c - 2, r - 1);
        return mk(`${r}×${c} katakli to'rning yuqori chap katagidan pastki o'ng katagiga faqat O'NGGA va PASTGA yurib nechta yo'l bor?`, ans, wrongs(ans, [r * c, (r + c - 2) * 2, ans + c]), `Har katak = yuqoridagi + chapdagi. Yoki formula: C(${r + c - 2}, ${r - 1}) = ${ans}.`); },
      L => { const g = [...Array(3)].map(() => [...Array(4)].map(() => R(1, 9))); const f = g.map(r => r.slice()); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) f[i][j] = g[i][j] + Math.max(i ? f[i - 1][j] : -1e9, j ? f[i][j - 1] : -1e9, i || j ? -1e9 : 0);
        const ans = f[2][3];
        return mk(`Toshbaqa 3×4 jadvalning yuqori chap katagidan pastki o'ngga faqat o'ngga/pastga yurib, kataklardagi sonlarni yig'adi. Eng katta yig'indi qancha?\nJadval:\n${g.map(r => r.join("  ")).join("\n")}`, ans, wrongs(ans, [g.flat().reduce((a, b) => a + b, 0), ans - 3, g[0].reduce((a, b) => a + b, 0) + g[1][3] + g[2][3]]), "Har katak uchun: eng yaxshi = katak + max(yuqoridagi, chapdagi). Jadvalni chapdan o'ngga, yuqoridan pastga to'ldiramiz."); },
      L => { const a = [...Array(8)].map(() => R(1, 20)); const f = a.map(() => 1); for (let i = 0; i < a.length; i++) for (let j = 0; j < i; j++) if (a[j] < a[i]) f[i] = Math.max(f[i], f[j] + 1); const ans = Math.max(...f);
        return mk(`[${a.join(", ")}] ketma-ketligining eng uzun qat'iy o'suvchi qism ketma-ketligi (LIS) uzunligi nechaga teng? (elementlar ketma-ket bo'lishi shart emas)`, ans, wrongs(ans, [ans + 1, ans - 1, new Set(a).size]), `d[i] = 1 + max(d[j]), bunda j < i va a[j] < a[i]. Eng kattasi ${ans}.`); },
      L => { const it = [...Array(4)].map(() => [R(1, 5), R(2, 12)]), W = R(5, 9); let best = 0; for (let m = 0; m < 16; m++) { let w = 0, v = 0; for (let i = 0; i < 4; i++) if (m >> i & 1) { w += it[i][0]; v += it[i][1]; } if (w <= W) best = Math.max(best, v); }
        return mk(`Ryukzak sig'imi ${W} kg. Buyumlar (og'irlik, qiymat): ${it.map(([w, v]) => "(" + w + " kg, " + v + ")").join(", ")}. Har biridan ko'pi bilan bittadan. Eng katta qiymat qancha?`, best, wrongs(best, [it.reduce((a, b) => a + b[1], 0), best - 2, Math.max(...it.map(x => x[1]))]), `Barcha mos to'plamlarni (yoki DP jadvalini) ko'rib chiqamiz → ${best}. Bu "0/1 ryukzak" masalasi.`); },
      L => L < 2 ? null : (() => { const A = pick(["KITOB", "OLMA", "DASTUR", "ROBOT", "MAKTAB"]), B = pick(["KOTIB", "OLAM", "DARS", "BOTIR", "KATTA"]); const f = [...Array(A.length + 1)].map(() => Array(B.length + 1).fill(0));
        for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) f[i][j] = A[i - 1] === B[j - 1] ? f[i - 1][j - 1] + 1 : Math.max(f[i - 1][j], f[i][j - 1]); const ans = f[A.length][B.length]; if (ans < 1) return null;
        return mk(`"${A}" va "${B}" so'zlarining eng uzun umumiy qism ketma-ketligi (LCS) uzunligi?`, ans, wrongs(ans, [ans + 1, ans - 1, Math.min(A.length, B.length)]), `LCS jadvali: harflar teng bo'lsa diagonal + 1, aks holda max(yuqori, chap). Natija ${ans}.`); })()
    ],
    bits: [
      L => { const a = R(5, 60), b = R(5, 60), op = pick(["&", "|", "^"]), ans = op === "&" ? a & b : op === "|" ? a | b : a ^ b;
        return mk(`Python'da ${a} ${op} ${b} natijasi?`, ans, wrongs(ans, [a & b, a | b, a ^ b, a + b]), `${a} = ${toB(a, 2)}, ${b} = ${toB(b, 2)} → bitlar bo'yicha ${op === "&" ? "VA" : op === "|" ? "YOKI" : "XOR"} = ${toB(ans, 2)} = ${ans}.`); },
      L => { const a = R(3, 40), k = R(1, 4), l = Math.random() < .5, ans = l ? a << k : a >> k;
        return mk(`${a} ${l ? "<<" : ">>"} ${k} = ?`, ans, wrongs(ans, [l ? a >> k : a << k, a * k, ans + 1]), l ? `Chapga ${k} bit siljitish = 2^${k} ga ko'paytirish: ${a}·${2 ** k} = ${ans}.` : `O'ngga ${k} bit siljitish = 2^${k} ga butun bo'lish: ${a} // ${2 ** k} = ${ans}.`); },
      L => { const x = R(12, 120), ans = x & (x - 1);
        return mk(`x = ${x}. x & (x − 1) nimaga teng?`, ans, wrongs(ans, [x - 1, x & -x, x >> 1]), `x − 1 eng kichik 1-bitni o'chirib, o'ngidagilarni 1 qiladi. AND natijasida eng kichik 1-bit o'chadi: ${toB(x, 2)} → ${toB(ans, 2)} = ${ans}. Agar natija 0 bo'lsa, x — 2 ning darajasi.`); },
      L => { const u = R(1, 30), p = [...Array(3)].map(() => R(1, 30)); const arr = shuffle([...p, ...p, u]); if (p.includes(u)) return null;
        return mk(`[${arr.join(", ")}] ro'yxatida bitta son juftsiz. Barcha elementlarning XOR'i nimaga teng?`, u, wrongs(u, [arr.reduce((a, b) => a + b, 0) % 31, p[0], u + 1]), "x ^ x = 0 va x ^ 0 = x. Juft sonlar bir-birini yo'qotadi, faqat juftsiz son qoladi."); },
      L => { const n = R(3, 10), ans = 1 << n;
        return mk(`${n} ta elementli to'plamning nechta qism to'plami bor (bo'sh to'plam ham)?`, ans, wrongs(ans, [n * n, ans - 1, 2 * n]), `Har element kiradi yoki kirmaydi: 2^${n} = ${ans}. Har qism to'plam — ${n} bitli maska.`); }
    ],
    net: [
      L => { const t = pick([
          ["Domen nomini (masalan, prostudent.uz) IP manzilga aylantiradigan xizmat qaysi?", "DNS", ["HTTP", "SMTP", "FTP"], "DNS — Domain Name System, internetning \"telefon kitobi\"."],
          ["Veb-sahifalarni shifrlangan holda uzatuvchi protokol qaysi?", "HTTPS", ["HTTP", "FTP", "SMTP"], "HTTPS = HTTP + TLS shifrlash."],
          ["Elektron xat yuborish uchun asosiy protokol qaysi?", "SMTP", ["DNS", "FTP", "HTTP"], "SMTP — Simple Mail Transfer Protocol."],
          ["IPv4 manzil necha bitdan iborat?", "32", ["16", "64", "128"], "4 ta oktet × 8 bit = 32 bit."],
          ["IPv6 manzil necha bitdan iborat?", "128", ["32", "64", "48"], "IPv6 — 128 bit."],
          ["Qaysi IPv4 manzil TO'G'RI yozilgan?", "192.168.10.25", ["256.10.1.1", "192.168.1", "10.0.0.300"], "Har oktet 0–255 oralig'ida va 4 ta bo'lishi kerak."],
          ["Barcha kompyuterlar bitta markaziy qurilmaga (kommutatorga) ulangan tarmoq topologiyasi?", "Yulduz", ["Shina", "Halqa", "To'liq bog'langan"], "Yulduz topologiyasida markaziy tugun bor."],
          ["https://prostudent.uz/index.html manzilida domen nomi qaysi?", "prostudent.uz", ["https", "index.html", "/index.html"], "Protokol://domen/yo'l."],
          ["HTML'da havola (giperhavola) yaratadigan teg qaysi?", "<a>", ["<link>", "<href>", "<p>"], "<a href=\"...\">matn</a>."],
          ["Kompyuterning tarmoqdagi fizik (apparat) manzili qanday ataladi?", "MAC manzil", ["IP manzil", "URL", "DNS"], "MAC — tarmoq kartasining 48 bitli manzili."]]);
        return mk(t[0], t[1], t[2], t[3]); },
      L => { const o = R(1, 254), ans = toB(o, 2).padStart(8, "0");
        return mk(`IP manzil 192.168.${o}.1 dagi uchinchi oktet (${o}) ikkilikda qanday yoziladi?`, ans, wrongs(ans, [toB(o + 1, 2).padStart(8, "0"), toB(o, 2).padStart(8, "0").split("").reverse().join(""), toB(255 - o, 2).padStart(8, "0"), toB(o ^ 1, 2).padStart(8, "0"), toB(o ^ 128, 2).padStart(8, "0"), toB(o ^ 16, 2).padStart(8, "0")]), `${o} = ${pow2sum(o)} → ${ans}.`); },
      L => { const v = [...Array(4)].map(() => R(1, 20)), f = pick([["СУММ(A1:A4)", v.reduce((a, b) => a + b, 0)], ["МАКС(A1:A4)", Math.max(...v)], ["МИН(A1:A4)", Math.min(...v)], ["СЧЁТЕСЛИ(A1:A4;\">10\")", v.filter(x => x > 10).length]]);
        return mk(`Excel: A1 = ${v[0]}, A2 = ${v[1]}, A3 = ${v[2]}, A4 = ${v[3]}. =${f[0]} formulasi natijasi?`, f[1], wrongs(f[1], [v.reduce((a, b) => a + b, 0), Math.max(...v), v.length, Math.min(...v)]), `${f[0].split("(")[0]} funksiyasi A1:A4 oraliq bo'yicha ishlaydi → ${f[1]}.`); },
      L => L < 2 ? null : (() => { const p = R(24, 30), ans = 2 ** (32 - p) - 2;
        return mk(`/${p} maskali tarmoqda qurilmalarga nechta IP manzil berish mumkin?`, ans, wrongs(ans, [2 ** (32 - p), 32 - p, ans + 1]), `Qurilmalar uchun ${32 - p} bit: 2^${32 - p} − 2 = ${ans} (tarmoq va broadcast manzillari olinmaydi).`); })()
    ],
    olymp: [
      L => { const n = R(3, 40); let p = 1; while (p + Math.ceil(p / 2) < n) p++;
        return mk(`Do'konda konfetlar 3 tadan qadoqlangan: har qadoqda 2 ta bir turdagi va 1 ta boshqa turdagi (shokolad yoki karamel) — qaysi biri ko'p ekanini ko'rib bo'lmaydi. Sinfdagi ${n} kishiga BIR XIL turdagi konfet berish uchun kamida nechta qadoq olish kerak?`, p, wrongs(p, [Math.ceil(n / 3), p + 1, p - 1, Math.ceil(n / 2)]), `p qadoqda eng yomon holda ko'p turdagi konfet soni p + ⌈p/2⌉ bo'ladi (qadoqlar teng bo'linganda). ${p} + ${Math.ceil(p / 2)} = ${p + Math.ceil(p / 2)} ≥ ${n}, ${p - 1} qadoq yetmaydi.`); },
      L => { const n = R(20, 500), k = pick([12, 18, 25, 30, 45]), ans = Math.ceil(n / k);
        return mk(`${n} o'quvchini ekskursiyaga olib borish kerak, har avtobusda ${k} o'rin. Eng kamida nechta avtobus kerak?`, ans, wrongs(ans, [Math.floor(n / k), ans + 1, Math.round(n / k) === ans ? ans - 1 : Math.round(n / k)]), `⌈${n} / ${k}⌉ = ${ans}. Butun bo'linmasa, yuqoriga yaxlitlanadi: (n + k − 1) // k.`); },
      L => { const n = R(5, 1000); let k = 0; while (2 ** k <= n) k++;
        return mk(`1 dan ${n} gacha bo'lgan har qanday butun qalinlikni hosil qilish uchun (bir nechta yostiqni ustma-ust qo'yib) eng kamida nechta yostiq kerak?`, k, wrongs(k, [k + 1, k - 1, Math.ceil(Math.sqrt(n))]), `k ta yostiqdan ko'pi bilan 2^k − 1 xil yig'indi chiqadi. 2^${k} − 1 = ${2 ** k - 1} ≥ ${n} → ${k} ta (1, 2, 4, … kabi).`); },
      L => { const n = R(15, 400); let d = 0; for (let i = 1; i <= n; i++) d += String(i).length;
        return mk(`Kitob sahifalari 1 dan ${n} gacha raqamlangan. Jami nechta raqam yozilgan?`, d, wrongs(d, [n, d - 9, String(n).length * n]), `1–9: 9 ta, 10–99: ${Math.max(0, Math.min(n, 99) - 9) * 2}${n > 99 ? ", 100–" + n + ": " + (n - 99) * 3 : ""} → ${d}.`); },
      L => { const n = R(3, 7), m = R(4, 8), k = R(3, 4), c = R(1, k); let cnt = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % k + 1 === c) cnt++;
        return mk(`${n}×${m} jadvalning birinchi qatori ${[...Array(k)].map((_, i) => i + 1).join(", ")}, 1, 2, … ranglar bilan navbatma-navbat bo'yalgan, har keyingi qator oldingisidan chapga 1 katak surilgan (diagonal chiziqlar). ${c}-rangdagi kataklar soni?`, cnt, wrongs(cnt, [Math.floor(n * m / k), Math.ceil(n * m / k) + 1, cnt - 1]), `Katak (i, j) rangi: (i + j) mod ${k} + 1. Sanab chiqamiz → ${cnt}.`); },
      L => { const n = R(4, 30), k = R(1, Math.min(4, n)); const ans = n - k + 1;
        return mk(`${n} katakli tasmada ${k} katakli kema turibdi. Kema nechta har xil holatda turishi mumkin?`, ans, wrongs(ans, [n, n - k, n / k | 0]), `Kemaning chap uchi 1 dan ${n - k + 1} gacha bo'lishi mumkin → ${ans} ta holat.`); }
    ]
  };

  /* ---------------- konspekt kartochkalari ---------------- */
  const CARDS = {
    bases: [
      { h: "Pozitsion sanoq tizimlari", b: `<p>Har bir raqamning qiymati uning <b>o'rniga</b> bog'liq. Asos <i>q</i> bo'lsa, o'rinlar qiymatlari: 1, q, q², q³, …</p><table><tr><th>Asos</th><th>Raqamlar</th></tr><tr><td>2</td><td>0, 1</td></tr><tr><td>8</td><td>0–7</td></tr><tr><td>16</td><td>0–9, A=10 … F=15</td></tr></table><div class="ex">2A₁₆ = 2·16 + 10 = <b>42</b>. 52₈ = 5·8 + 2 = <b>42</b>. 101010₂ = 32 + 8 + 2 = <b>42</b>.</div>` },
      { h: "O'nlikdan boshqa asosga", b: `<p>Sonni asosga ketma-ket bo'lamiz, qoldiqlarni <b>pastdan yuqoriga</b> yozamiz.</p><pre>45 : 2 = 22 qoldiq 1\n22 : 2 = 11 qoldiq 0\n11 : 2 =  5 qoldiq 1\n 5 : 2 =  2 qoldiq 1\n 2 : 2 =  1 qoldiq 0\n 1 : 2 =  0 qoldiq 1   → 101101₂</pre><div class="key">Tez usul: 2 ning darajalaridan yig'ish. 45 = 32 + 8 + 4 + 1.</div>` },
      { h: "2 ↔ 8 ↔ 16 tezkor o'tish", b: `<p>8 = 2³, 16 = 2⁴. Shuning uchun ikkilik yozuvni o'ngdan <b>3 tadan</b> (8 lik) yoki <b>4 tadan</b> (16 lik) guruhlaymiz.</p><div class="ex">1101110₂ → 1 | 101 | 110 → <b>156₈</b>;  110 | 1110 → <b>6E₁₆</b>.</div><div class="trap">Tuzoq: guruhlash har doim <b>o'ngdan</b> boshlanadi, chapda yetmagan joyga 0 qo'shiladi.</div>` },
      { h: "Olimpiada sirlari", b: `<ul><li>Juft son ikkilikda 0 bilan, toq son 1 bilan tugaydi.</li><li>2ⁿ ikkilikda: 1 va n ta nol. 2ⁿ − 1: n ta bir.</li><li>Oxiridagi nollar soni = son 2 ga necha marta bo'linishi.</li><li>xy_q = x·q + y — noma'lum asos shu tenglama bilan topiladi.</li></ul>`, lv: 2 }
    ],
    infoq: [
      { h: "Axborot miqdori: N = 2ⁱ", b: `<p>N ta teng ehtimolli variantdan birini tanlash <b>i bit</b> axborot beradi: <b>N = 2ⁱ</b>.</p><div class="ex">16 rangli palitra → 2⁴ = 16 → har piksel <b>4 bit</b>. 33 harfli alifbo → 2⁵ = 32 &lt; 33 ≤ 64 → <b>6 bit</b>.</div><div class="key">N 2 ning darajasi bo'lmasa — yuqoriga yaxlitlanadi.</div>` },
      { h: "Rasm, matn va fayl hajmi", b: `<table><tr><th>Nima</th><th>Formula</th></tr><tr><td>Rasm</td><td>eni × bo'yi × i (bit)</td></tr><tr><td>Matn</td><td>belgilar soni × i</td></tr><tr><td>Uzatish vaqti</td><td>hajm : tezlik</td></tr></table><div class="ex">64×32 piksel, 256 rang: 64·32·8 = 16384 bit = 2048 bayt = <b>2 KB</b>.</div><div class="trap">Birliklarni tenglashtiring: Kbit/s va KB — 8 marta farq qiladi!</div>` },
      { h: "Birliklar zinasi", b: `<p>1 bayt = 8 bit, 1 KB = 1024 bayt = 2¹⁰, 1 MB = 2¹⁰ KB = 2²⁰ bayt, 1 GB = 2³⁰ bayt.</p><div class="key">Darajalar bilan hisoblash tez: 2 MB = 2·2²⁰·2³ bit = 2²⁴ bit.</div>` }
    ],
    logic: [
      { h: "Mantiqiy amallar", b: `<table><tr><th>A</th><th>B</th><th>A VA B</th><th>A YOKI B</th><th>A XOR B</th><th>A → B</th></tr><tr><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td></tr><tr><td>0</td><td>1</td><td>0</td><td>1</td><td>1</td><td>1</td></tr><tr><td>1</td><td>0</td><td>0</td><td>1</td><td>1</td><td>0</td></tr><tr><td>1</td><td>1</td><td>1</td><td>1</td><td>0</td><td>1</td></tr></table><div class="key">Tartib: EMAS → VA → YOKI → (→). Qavslar hammasidan oldin.</div>` },
      { h: "Rostlik jadvali", b: `<p>n ta o'zgaruvchi — <b>2ⁿ</b> ta satr. Uchta o'zgaruvchi: 000, 001, …, 111 (8 satr).</p><div class="ex">(A YOKI B) VA C: C = 0 bo'lgan 4 satrda 0. C = 1 da A YOKI B: 3 ta rost → jami <b>3</b> ta rost.</div>` },
      { h: "De Morgan qonunlari", b: `<p>EMAS (A VA B) = EMAS A YOKI EMAS B</p><p>EMAS (A YOKI B) = EMAS A VA EMAS B</p><div class="ex">EMAS (x &gt; 3 VA x &lt; 8) = (x ≤ 3) YOKI (x ≥ 8).</div><div class="trap">Inkor qilganda VA ↔ YOKI almashadi va &gt; belgisi ≤ ga aylanadi.</div>` }
    ],
    puzzle: [
      { h: "Qonuniyat topish", b: `<p>Ketma-ketlikda avval <b>farqlarni</b>, keyin <b>nisbatlarni</b> tekshiring.</p><div class="ex">2, 3, 5, 8, 12, ? → farqlar 1, 2, 3, 4 → <b>17</b>. 3, 6, 12, 24 → ×2. 1, 1, 2, 3, 5 → oldingi ikkitasining yig'indisi.</div>` },
      { h: "Dirixle prinsipi", b: `<p>n ta qutiga n + 1 ta narsa solinsa, qaysidir qutida kamida 2 ta bo'ladi.</p><div class="ex">5 rangli paypoqdan bir xil 2 tasi uchun 6 ta olish yetarli; bir xil 3 tasi uchun 5·2 + 1 = <b>11</b>.</div><div class="key">"Albatta", "kafolatli" so'zlari — eng yomon holatni o'ylang.</div>` },
      { h: "Ritsarlar va yolg'onchilar", b: `<p>Taxmin qiling ("A ritsar"), oqibatlarini tekshiring. Qarama-qarshilik chiqsa — taxmin noto'g'ri.</p><div class="ex">A: "Men yolg'onchiman" — bunday gapni hech kim ayta olmaydi (ritsar yolg'on gapirmaydi, yolg'onchi rost gapirmaydi).</div>` },
      { h: "Tortish va ikkiga bo'lish", b: `<p>Ikki pallali tarozi 3 natija beradi → har tortishda variantlar <b>3 baravar</b> kamayadi. 3ᵏ ≥ N.</p><div class="ex">27 tanga → 3 tortish; 28 tanga → 4 tortish.</div>`, lv: 2 }
    ],
    algo: [
      { h: "Ijrochi va buyruqlar", b: `<p>Ijrochi faqat o'z buyruqlarini biladi. Masalan: <b>1) 1 qo'sh, 2) 2 ga ko'paytir</b>.</p><div class="ex">3 → 20 eng qisqa: 3 → 4 → 5 → 10 → 20 (4 buyruq). Teskari yo'l: 20 → 10 → 5 → 4 → 3.</div><div class="key">Eng kam buyruq — oxiridan boshlab teskari amallar bilan.</div>` },
      { h: "Dasturlar soni (dinamika)", b: `<p>K(x) — boshidan x gacha dasturlar soni. K(x) = K(x−1) + K(x/2) (x juft bo'lsa).</p><div class="ex">1 dan 6 gacha: K(1)=1, K(2)=2, K(3)=2, K(4)=4, K(5)=4, K(6)=6.</div>` },
      { h: "Sikllarni tahlil qilish", b: `<pre>s := 0\ni = 1 dan 10 gacha:\n    agar i mod 3 = 0: s := s + i</pre><p>3, 6, 9 → s = <b>18</b>. Ichma-ich sikllarda takrorlar <b>ko'paytiriladi</b>.</p><div class="trap">Raqamlar bilan ishlash: n mod 10 — oxirgi raqam, n div 10 — oxirgi raqamni o'chirish.</div>` }
    ],
    graph: [
      { h: "Graf nima?", b: `<p><b>Graf</b> — uchlar (shaharlar) va qirralar (yo'llar). Yo'nalishli graf — bir tomonlama yo'llar.</p><ul><li>Darajalar yig'indisi = 2 × qirralar soni.</li><li>Daraxt: n uch, n − 1 qirra, sikl yo'q.</li><li>To'liq graf: n(n−1)/2 qirra.</li></ul>` },
      { h: "Eng qisqa yo'l", b: `<p>Boshlang'ich uchdan masofalarni yozamiz, eng yaqin hali ko'rilmagan uchni tanlab, qo'shnilarini yangilaymiz (Deykstra).</p><div class="ex">A–B 4, A–C 1, C–B 2: A→B to'g'ridan 4, lekin A→C→B = <b>3</b>.</div><div class="key">Vaznsiz grafda — BFS (qatlam-qatlam).</div>` },
      { h: "Yo'llar sonini sanash", b: `<p>Yo'nalishli siklsiz grafda: har bir shaharga yo'llar soni = unga kiruvchi yo'llar boshidagi sonlar yig'indisi.</p><div class="ex">A→B, A→C, B→C, C→D: A=1, B=1, C=1+1=2, D=<b>2</b>.</div>` }
    ],
    comb: [
      { h: "Ko'paytirish qoidasi", b: `<p>Birinchi tanlov a usulda, ikkinchisi b usulda bo'lsa — jami <b>a · b</b>.</p><div class="ex">3 harfli so'zlar 4 harfdan (takrorlanishi mumkin): 4·4·4 = <b>64</b>.</div>` },
      { h: "O'rin almashtirish va guruhlash", b: `<table><tr><th>Nima</th><th>Formula</th></tr><tr><td>n kishini qatorga</td><td>n!</td></tr><tr><td>n dan k ta tartib bilan</td><td>n!/(n−k)!</td></tr><tr><td>n dan k ta tartibsiz</td><td>C(n,k) = n!/(k!(n−k)!)</td></tr></table><div class="ex">10 kishi qo'l berishdi: C(10,2) = <b>45</b>.</div>` },
      { h: "Dirixle va kafolat", b: `<p>"Kamida nechta" savollarida eng yomon holatni quramiz va unga 1 qo'shamiz.</p><div class="ex">Bir oyda 3 kishi tug'ilgani aniq bo'lishi uchun: 12·2 + 1 = <b>25</b> kishi.</div>` }
    ],
    py: [
      { h: "Ifodalar va amallar tartibi", b: `<table><tr><th>Amal</th><th>Misol</th><th>Natija</th></tr><tr><td>**</td><td>2 ** 3</td><td>8</td></tr><tr><td>//</td><td>17 // 5</td><td>3</td></tr><tr><td>%</td><td>17 % 5</td><td>2</td></tr></table><div class="key">Tartib: ** → * / // % → + −. Bir xil darajadagilar chapdan o'ngga (** — o'ngdan chapga).</div>` },
      { h: "Sikllar", b: `<pre>for i in range(2, 10, 3):   # 2, 5, 8\n    print(i)\n\nn = 100\nk = 0\nwhile n > 1:\n    n //= 2\n    k += 1               # k = 6</pre><div class="trap">range oxirgi sonni olmaydi. while da shart har aylanish boshida tekshiriladi.</div>` },
      { h: "Funksiya va ro'yxat", b: `<pre>def kv(x):\n    return x * x\n\na = [kv(i) for i in range(5)]   # [0, 1, 4, 9, 16]\nprint(sum(a), max(a), len(a))  # 30 16 5</pre>`, lv: 2 }
    ],
    str: [
      { h: "Indeks va kesma", b: `<pre>s = "olimpiada"\ns[0]     # 'o'\ns[-1]    # 'a'\ns[2:5]   # 'imp'  (5 kirmaydi)\ns[::-1]  # 'adaipmilo'\ns[::2]   # 'oipaa'</pre><div class="key">s[a:b] uzunligi b − a.</div>` },
      { h: "Satr metodlari", b: `<table><tr><th>Metod</th><th>Natija</th></tr><tr><td>s.count("a")</td><td>nechta</td></tr><tr><td>s.find("a")</td><td>birinchi indeks yoki −1</td></tr><tr><td>s.upper()</td><td>katta harflar</td></tr><tr><td>s.split()</td><td>so'zlar ro'yxati</td></tr><tr><td>"".join(L)</td><td>birlashtirish</td></tr></table>` },
      { h: "Ro'yxatlar", b: `<pre>a = [3, 1, 2]\na.append(5)   # [3, 1, 2, 5]\na.pop(0)      # 3 ni olib tashlaydi → [1, 2, 5]\na.sort()      # o'zini saralaydi\nsorted(a)     # yangi ro'yxat qaytaradi</pre><div class="trap">Palindrom tekshiruvi: s == s[::-1].</div>` }
    ],
    rec: [
      { h: "Rekursiya", b: `<p>Funksiya o'zini chaqiradi. Ikki qism shart: <b>to'xtash sharti</b> va <b>kichikroq masalaga</b> chaqiruv.</p><pre>def f(n):\n    if n <= 1:        # to'xtash\n        return 1\n    return n * f(n - 1)  # 5! = 120</pre>` },
      { h: "Chaqiruvlar daraxti", b: `<p>f(n) = f(n−1) + f(n−2) har chaqiruvda ikkiga tarmoqlanadi — chaqiruvlar soni juda tez o'sadi.</p><div class="ex">fib(5): chaqiruvlar soni C(5) = 1 + C(4) + C(3) = 1 + 5 + 3 = <b>9</b>.</div><div class="key">Yechim: natijalarni eslab qolish (memoizatsiya) yoki sikl.</div>` },
      { h: "Rekursiv formulalar", b: `<ul><li>Xanoy minorasi: H(n) = 2H(n−1) + 1 = 2ⁿ − 1.</li><li>g(n) = g(n//2) + 1 → ⌊log₂ n⌋.</li><li>Print chaqiruvdan oldin — to'g'ri tartib, keyin — teskari tartib.</li></ul>` }
    ],
    sort: [
      { h: "Pufakchali saralash", b: `<p>Yonma-yon juftliklarni solishtirib, kerak bo'lsa almashtiramiz. Har o'tishda eng katta element oxiriga chiqadi.</p><div class="ex">[4, 2, 5, 1] → 1-o'tish: [2, 4, 1, 5].</div><div class="key">Almashtirishlar soni = inversiyalar soni (i &lt; j, a[i] &gt; a[j] juftliklar).</div>` },
      { h: "Tanlash va qo'yish saralashlari", b: `<p><b>Tanlash</b>: qolganining eng kichigini topib, oldinga qo'yamiz. <b>Qo'yish</b>: navbatdagi elementni saralangan qismga to'g'ri joyiga qo'yamiz.</p><p>Ikkalasi O(n²). Tezkor usullar (merge, quick) — O(n log n).</p>` },
      { h: "Saralash qachon yordam beradi?", b: `<ul><li>Median — saralangandagi o'rtadagi element.</li><li>Takrorlarni topish — qo'shnilarni solishtirish.</li><li>Ikkilik qidiruv faqat saralangan massivda ishlaydi.</li></ul>` }
    ],
    search: [
      { h: "Chiziqli va ikkilik qidiruv", b: `<p><b>Chiziqli</b>: boshidan bittalab — O(n). <b>Ikkilik</b>: saralangan massivda o'rtani tekshirib, yarmini tashlaymiz — O(log n).</p><div class="ex">1 000 000 element: chiziqli — 1 000 000 qadam, ikkilik — <b>20</b> qadam.</div>` },
      { h: "Ikkilik qidiruv kodi", b: `<pre>l, r = 0, len(a) - 1\nwhile l <= r:\n    m = (l + r) // 2\n    if a[m] == x: break\n    if a[m] < x: l = m + 1\n    else: r = m - 1</pre><div class="trap">m = (l + r) // 2 — pastga yaxlitlanadi.</div>` },
      { h: "Javob bo'yicha qidiruv", b: `<p>"Eng kichik x, shunday ki shart bajarilsin" — agar shart x oshgan sari buzilmasa, x ni ikkilik qidiruv bilan topamiz.</p><div class="ex">Son o'ylandi 1…100: har savol variantlarni ikkiga bo'ladi → 7 savol (2⁷ = 128).</div>`, lv: 2 }
    ],
    num: [
      { h: "EKUB va EKUK", b: `<p>Yevklid: EKUB(a, b) = EKUB(b, a mod b), EKUB(a, 0) = a.</p><div class="ex">EKUB(48, 18): (48,18) → (18,12) → (12,6) → (6,0) → <b>6</b>. EKUK = 48·18/6 = <b>144</b>.</div>` },
      { h: "Tub sonlar va bo'luvchilar", b: `<p>Tub son faqat 1 ga va o'ziga bo'linadi. Tekshirish: 2 dan √n gacha bo'luvchi izlash.</p><p><b>Eratosfen g'alviri</b>: 2 dan boshlab har tub sonning karralilarini o'chiramiz.</p><div class="key">Bo'luvchilar juft: d va n/d. Shuning uchun √n gacha tekshirish yetarli.</div>` },
      { h: "Qoldiqlar (modul)", b: `<ul><li>(a + b) mod m = ((a mod m) + (b mod m)) mod m — ko'paytirish uchun ham.</li><li>Oxirgi raqam = son mod 10. Darajalarning oxirgi raqamlari davriy: 2, 4, 8, 6, 2, …</li><li>[a; b] dagi k ga karralilar: ⌊b/k⌋ − ⌊(a−1)/k⌋.</li></ul>` }
    ],
    cx: [
      { h: "Murakkablik (Big-O)", b: `<table><tr><th>Kod</th><th>Murakkablik</th></tr><tr><td>Formula</td><td>O(1)</td></tr><tr><td>Ikkiga bo'lish sikli</td><td>O(log n)</td></tr><tr><td>Bitta sikl</td><td>O(n)</td></tr><tr><td>Saralash</td><td>O(n log n)</td></tr><tr><td>Ikki ichma-ich sikl</td><td>O(n²)</td></tr></table>` },
      { h: "Vaqt chegarasi", b: `<p>1 soniyada taxminan <b>10⁸</b> oddiy amal.</p><table><tr><th>n</th><th>Yetarli</th></tr><tr><td>≤ 20</td><td>O(2ⁿ)</td></tr><tr><td>≤ 5000</td><td>O(n²)</td></tr><tr><td>≤ 10⁶</td><td>O(n log n)</td></tr><tr><td>≤ 10⁸</td><td>O(n)</td></tr></table>` },
      { h: "Optimallashtirish", b: `<ul><li>Ikki sikl o'rniga prefiks yig'indi: yig'indi(l..r) = P[r] − P[l−1].</li><li>Takror hisoblash o'rniga eslab qolish.</li><li>Formula bo'lsa — sikl kerak emas: 1 + … + n = n(n+1)/2.</li></ul>`, lv: 2 }
    ],
    greedy: [
      { h: "Ochko'z (greedy) algoritm", b: `<p>Har qadamda <b>hozir eng yaxshi</b> ko'ringan tanlovni qilamiz.</p><div class="ex">Tangalar 1, 2, 5, 10: 28 = 10 + 10 + 5 + 2 + 1 (5 ta) — bu optimal.</div><div class="trap">Tangalar 1, 3, 4 va 6 so'm: ochko'z 4 + 1 + 1 (3 ta), optimal 3 + 3 (2 ta). Ochko'z usulni isbotlash kerak!</div>` },
      { h: "Tadbirlarni tanlash", b: `<p>Eng ko'p ustma-ust tushmaydigan tadbir: <b>eng erta tugaydiganini</b> olamiz, keyin u bilan to'qnashmaydigan navbatdagisini.</p><div class="key">Navbatda kutish vaqti eng kam bo'lishi uchun — qisqa ishlarni oldinga.</div>` },
      { h: "Qachon ochko'z, qachon DP?", b: `<p>Agar mahalliy eng yaxshi tanlov keyingi tanlovlarni "buzmasa" — ochko'z. Aks holda dinamik dasturlash (barcha variantlarni jadvalda saqlash).</p>`, lv: 2 }
    ],
    ds: [
      { h: "Stek (LIFO)", b: `<p>Oxirgi qo'yilgan birinchi olinadi: <b>push</b>, <b>pop</b>, <b>top</b>.</p><div class="ex">push 1, push 2, pop → 2, push 3, pop → 3, pop → 1.</div><div class="key">Qo'llanishi: qavslarni tekshirish, rekursiya, "orqaga" tugmasi.</div>` },
      { h: "Navbat (FIFO)", b: `<p>Birinchi kirgan birinchi chiqadi: <b>enqueue</b>, <b>dequeue</b>. Python'da <code>collections.deque</code>.</p><p>BFS (kenglik bo'yicha qidiruv) navbat bilan ishlaydi.</p>` },
      { h: "Qavslar va postfiks", b: `<p>Qavslar to'g'riligi: "(" da +1, ")" da −1; hech qachon manfiy emas va oxirida 0.</p><p>Postfiks <code>3 4 + 2 *</code>: 3, 4 stekka → + → 7 → 2 → * → <b>14</b>.</p>` }
    ],
    dp: [
      { h: "Dinamik dasturlash g'oyasi", b: `<p>Katta masalani kichik qism masalalarga bo'lamiz va javoblarni <b>jadvalda</b> saqlaymiz.</p><div class="ex">Zinapoya (1 yoki 2 qadam): f(n) = f(n−1) + f(n−2): 1, 1, 2, 3, 5, 8, …</div><div class="key">DP uchun: holat, o'tish formulasi, boshlang'ich qiymat, javob qayerda.</div>` },
      { h: "To'rdagi yo'llar", b: `<p>Faqat o'ngga va pastga: har katak = yuqoridagi + chapdagi. Devorli katak = 0.</p><pre>1  1  1  1\n1  2  3  4\n1  3  6  10</pre><p>Eng katta yig'indi: katak + max(yuqori, chap).</p>` },
      { h: "Klassik DP masalalari", b: `<ul><li><b>LIS</b>: d[i] = 1 + max d[j] (j &lt; i, a[j] &lt; a[i]).</li><li><b>Ryukzak</b>: dp[w] = max(dp[w], dp[w − og'irlik] + qiymat).</li><li><b>LCS</b>: teng harflar → diagonal + 1, aks holda max(yuqori, chap).</li></ul>`, lv: 2 }
    ],
    bits: [
      { h: "Bit amallari", b: `<table><tr><th>Amal</th><th>Python</th><th>12, 10</th></tr><tr><td>VA</td><td>a &amp; b</td><td>8</td></tr><tr><td>YOKI</td><td>a | b</td><td>14</td></tr><tr><td>XOR</td><td>a ^ b</td><td>6</td></tr><tr><td>Chapga siljitish</td><td>a &lt;&lt; k</td><td>a·2ᵏ</td></tr><tr><td>O'ngga siljitish</td><td>a &gt;&gt; k</td><td>a // 2ᵏ</td></tr></table>` },
      { h: "Foydali hiylalar", b: `<ul><li>x &amp; 1 — x toqmi?</li><li>x &amp; (x−1) — eng kichik 1-bitni o'chiradi; 0 bo'lsa x = 2ᵏ.</li><li>x ^ x = 0 → juftsiz elementni XOR bilan topish.</li><li>n elementli to'plamning qism to'plamlari — 0 dan 2ⁿ−1 gacha maskalar.</li></ul>` }
    ],
    net: [
      { h: "Internet va protokollar", b: `<table><tr><th>Protokol</th><th>Vazifasi</th></tr><tr><td>HTTP/HTTPS</td><td>veb-sahifalar (S — shifrlangan)</td></tr><tr><td>DNS</td><td>domen → IP</td></tr><tr><td>SMTP</td><td>xat yuborish</td></tr><tr><td>FTP</td><td>fayl uzatish</td></tr><tr><td>TCP/IP</td><td>ma'lumotni paketlarga bo'lib yetkazish</td></tr></table>` },
      { h: "IP manzil va maska", b: `<p>IPv4: 4 ta oktet, har biri 0–255 (8 bit), jami 32 bit. IPv6 — 128 bit.</p><div class="ex">/26 maska: qurilmalarga 32 − 26 = 6 bit → 2⁶ − 2 = <b>62</b> manzil.</div>` },
      { h: "Excel formulalari (rus tilida)", b: `<table><tr><th>Formula</th><th>Ma'nosi</th></tr><tr><td>=СУММ(A1:A4)</td><td>yig'indi</td></tr><tr><td>=МАКС / =МИН</td><td>eng katta / kichik</td></tr><tr><td>=СРЗНАЧ</td><td>o'rtacha</td></tr><tr><td>=СЧЁТЕСЛИ(A1:A4;"&gt;10")</td><td>shart bo'yicha sanash</td></tr></table>` }
    ],
    olymp: [
      { h: "Olimpiada masalasini o'qish", b: `<ol><li>Kichik misollarni qo'lda yeching (n = 1, 2, 3, …).</li><li>Jadval tuzib, qonuniyat qidiring.</li><li>Formula toping va misollarda tekshiring.</li><li>Katta n uchun: formula yoki O(log n) / O(1) yechim.</li></ol>` },
      { h: "Yaxlitlash va kafolat", b: `<p>⌈n/k⌉ = (n + k − 1) // k — "kamida nechta avtobus/quti".</p><div class="ex">Konfet qadoqlari (2+1): p qadoqda eng yomon holda ko'p tur p + ⌈p/2⌉ ta. n = 4 → p = 3.</div><div class="key">"Albatta" — eng yomon holat uchun yeching.</div>` },
      { h: "Ikkilik g'oyalar", b: `<p>1, 2, 4, 8, … qalinlikdagi k ta yostiqdan 1 dan 2ᵏ − 1 gacha istalgan son yig'iladi.</p><p>Sahifalardagi raqamlar: 1–9 → 1 tadan, 10–99 → 2 tadan, 100–999 → 3 tadan.</p>` }
    ]
  };

  const NAMES = { bases: "Sanoq tizimlari", infoq: "Axborot", logic: "Mantiq", puzzle: "Jumboqlar", algo: "Algoritm", graph: "Graflar", comb: "Kombinatorika", py: "Python", str: "Satrlar", rec: "Rekursiya",
    sort: "Saralash", search: "Qidiruv", num: "Sonlar", cx: "Murakkablik", greedy: "Ochko'z", ds: "Stek/navbat", dp: "DP", bits: "Bitlar", net: "Tarmoq/IT", olymp: "Olimpiada" };

  /* Sinf sozlamasidan WORLDS va QB quriladi */
  window.OLY_BUILD = function (GR) {
    const lv = {};
    window.WORLDS = GR.worlds.map((w, i) => { lv[w.id] = w.lv || 1; return {
      id: w.id, n: i + 1, name: w.name, short: w.short || NAMES[w.id], color: w.color, lab: w.lab, goal: w.goal,
      cards: (CARDS[w.id] || []).filter(c => (!c.lv || c.lv <= (w.lv || 1)) && (!c.mx || (w.lv || 1) <= c.mx)).concat(w.cards || [])
    }; });
    const TOPICS = {}; GR.worlds.forEach(w => { TOPICS[w.id] = w.short || NAMES[w.id]; });
    function gen(topic, up) {
      const t = topic && G[topic] && TOPICS[topic] ? topic : pick(Object.keys(TOPICS)), L = Math.min(3, lv[t] + (up || 0));
      for (let i = 0; i < 40; i++) { TOP = t; let q = null; try { q = pick(G[t])(L); } catch (e) { q = null; }
        if (q && q.opts.length === 4 && new Set(q.opts).size === 4 && q.a >= 0) return q; }
      TOP = t; return mk("Tayyormisan? Keyingi savolga o'tamiz.", "Ha", ["Yo'q", "Keyinroq", "Bilmayman"], "");
    }
    function set(topic, n, up) { const out = [], seen = new Set(); let g = 0; while (out.length < n && g++ < n * 25) { const q = gen(topic, up), k = q.q + q.code; if (!seen.has(k)) { seen.add(k); out.push(q); } } return out; }
    const PLAN = GR.plan || (() => { const p = {}; GR.worlds.forEach((w, i) => { p[w.id] = i < 2 ? 5 : 4; }); return p; })();
    function exam() { let out = []; for (const t in PLAN) out = out.concat(set(t, PLAN[t])); return out.slice(0, 30); }
    window.QB = { gen, set, exam, TOPICS, PLAN, G, LV: lv };
  };
  window.OLY_BANK = { G, CARDS, NAMES, H: { R, pick, shuffle, wrongs, mk: (...x) => mk(...x), setTop: t => { TOP = t; }, SUB, toB, gcd, fact, C, isPrime, inv, DAYS } };
})();
