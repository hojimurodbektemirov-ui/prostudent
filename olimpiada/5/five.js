/* 5-sinf "Kod Qahramoni" uchun qo'shimchalar: yangi darslar, savollar va toj sinovi uchun qiyinroq savollar. */
(function () {
  const W = window.WORLDS, QB = window.QB, B = window.OLY_BANK;
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const wr = (ans, c) => { const s = new Set([String(ans)]), o = []; for (const x of c) { const v = String(x); if (!s.has(v) && v !== "NaN" && o.length < 3) { s.add(v); o.push(v); } } let d = 1; while (o.length < 3 && typeof ans === "number") { for (const v of [ans + d, ans - d]) if (v >= 0 && !s.has(String(v)) && o.length < 3) { s.add(String(v)); o.push(String(v)); } d++; } return o; };
  const mk = t => (q, ans, w, ex, code) => { const opts = shuffle([String(ans), ...w.slice(0, 3)]); return { topic: t, q, code: code || "", opts, a: opts.indexOf(String(ans)), ex }; };

  /* ---------- yangi darslar ---------- */
  const CARDS = {
    comp: [
      { h: "Fayllar va papkalar", b: `<p>Kompyuterdagi ma'lumot <b>fayl</b>larda saqlanadi, fayllar <b>papka</b>larga joylanadi. Fayl nomi: <code>insho.docx</code> — nuqtadan keyingi qism <b>kengaytma</b>, u fayl turini bildiradi.</p><table><tr><th>Kengaytma</th><th>Tur</th></tr><tr><td>.txt, .docx</td><td>matn</td></tr><tr><td>.jpg, .png</td><td>rasm</td></tr><tr><td>.mp3</td><td>ovoz</td></tr><tr><td>.mp4</td><td>video</td></tr><tr><td>.py</td><td>Python dasturi</td></tr></table>` },
      { h: "Mashq: qurilmani top", b: `<ol><li>Matnni qog'ozga chiqaradi → <i>printer</i></li><li>Qog'ozdagi rasmni kompyuterga kiritadi → <i>skaner</i></li><li>Dasturlarni bajaradi, "miya" → <i>protsessor</i></li><li>Kompyuter o'chsa ham ma'lumotni saqlaydi → <i>SSD / qattiq disk</i></li></ol><div class="key">Avval javobni yopib, o'zing o'yla!</div>` }
    ],
    info: [
      { h: "Axborot turlari va tashuvchilari", b: `<p>Axborot <b>matn, son, rasm, ovoz, video</b> ko'rinishida bo'ladi. Uni tashiydigan narsalar: kitob, fleshka, disk, bulut (internet).</p><div class="ex">Svetofor — rang orqali, qo'ng'iroq — ovoz orqali, xarita — rasm orqali axborot beradi.</div>` },
      { h: "Mashq: hajmni hisobla", b: `<ol><li>"SALOM DUNYO" — necha bayt? <i>(11, bo'sh joy ham sanaladi)</i></li><li>3 bayt necha bit? <i>(24)</i></li><li>2 KB necha bayt? <i>(2048)</i></li></ol>` }
    ],
    bin: [
      { h: "Ikkilikda sanash", b: `<p>Ikkilikda faqat 0 va 1 bor. Sanash: 0, 1, 10, 11, 100, 101, 110, 111, 1000 …</p><div class="key">Oxiri 1 bo'lsa — son toq, 0 bo'lsa — juft.</div><div class="ex">1, 2, 4, 8, 16 — ikkilikda 1, 10, 100, 1000, 10000 (bitta 1 va nollar).</div>` },
      { h: "Mashq: chiroqlar", b: `<ol><li>101₂ = ? <i>(5)</i></li><li>1111₂ = ? <i>(15)</i></li><li>10 sonini ikkilikda yoz <i>(1010)</i></li><li>3 ta chiroq bilan eng katta son? <i>(7)</i></li></ol>` }
    ],
    algo: [
      { h: "Kundalik algoritmlar", b: `<p>Algoritm — aniq qadamlar ketma-ketligi. Choy damlash, maktabga borish, kalkulyatorda hisoblash — hammasi algoritm.</p><div class="flow"><span>Boshlash</span><i></i><span>Choynakni to'ldir</span><i></i><span>Qaynat</span><i></i><span>Choy sol</span><i></i><span>Tugash</span></div><div class="trap">Qadamlar tartibi buzilsa, natija noto'g'ri chiqadi!</div>` },
      { h: "Mashq: robot yo'li", b: `<p>Robot (1;1) da sharqqa qarab turibdi. Buyruqlar: <b>Oldinga, Oldinga, Chapga buril, Oldinga</b>.</p><p>Robot qayerda? <i>(3;2) — shimolga qarab.</i></p>` }
    ],
    logic: [
      { h: "Shart bilan o'ylash: agar … bo'lsa", b: `<p>"<b>Agar</b> yomg'ir yog'sa, <b>unda</b> soyabon olaman, <b>aks holda</b> kepka kiyaman."</p><pre>agar yomg'ir:\n    soyabon ol\naks holda:\n    kepka kiy</pre><div class="key">Shart Rost bo'lsa birinchi yo'l, Yolg'on bo'lsa ikkinchi yo'l.</div>` },
      { h: "Mashq: kim kim?", b: `<p>Ali, Vali va Soli — biri futbolchi, biri shaxmatchi, biri suzuvchi. Ali futbolchi emas. Vali shaxmatchi ham, futbolchi ham emas.</p><p>Kim kim? <i>Vali — suzuvchi, Ali — shaxmatchi, Soli — futbolchi.</i></p><div class="key">Jadval chizib, "yo'q" larni belgilang.</div>` }
    ],
    scratch: [
      { h: "Hodisalar va sprite'lar", b: `<p>Scratch'da dastur <b>hodisa</b> bilan boshlanadi: "yashil bayroq bosilganda", "probel bosilganda", "sprite bosilganda".</p><p>Har bir qahramon — <b>sprite</b>. Uning o'z skriptlari, kostyumlari va ovozlari bor.</p>` }
    ],
    py: [
      { h: "Mashq: Python natijasi", b: `<pre>a = 7\nb = 3\nprint(a + b, a * b, a // b, a % b)</pre><p>Javob: <b>10 21 2 1</b>.</p><pre>for i in range(3):\n    print("Salom")</pre><p>"Salom" <b>3</b> marta chiqadi (i = 0, 1, 2).</p>` }
    ]
  };
  W.forEach(w => { if (CARDS[w.id]) w.cards = w.cards.concat(CARDS[w.id]); });

  /* ---------- yangi savollar ---------- */
  const add = (t, fs) => { QB.G[t] = (QB.G[t] || []).concat(fs.map(f => () => f(mk(t)))); };
  add("comp", [
    m => { const f = pick([["rasm.png", "rasm"], ["qoshiq.mp3", "ovoz"], ["kino.mp4", "video"], ["insho.docx", "matn"], ["oyin.py", "Python dasturi"]]); return m(`"${f[0]}" fayli qaysi turga kiradi?`, f[1], ["rasm", "ovoz", "video", "matn", "Python dasturi"].filter(x => x !== f[1]).sort(() => Math.random() - .5), `Kengaytma (${f[0].split(".")[1]}) fayl turini bildiradi.`); },
    m => { const q = pick([["Qaysi qurilma ma'lumotni CHIQARADI?", "Monitor", ["Klaviatura", "Sichqoncha", "Skaner"]], ["Qaysi qurilma ma'lumotni KIRITADI?", "Mikrofon", ["Karnay", "Printer", "Monitor"]], ["Kompyuter o'chsa, nima o'chib ketadi?", "RAM dagi ma'lumot", ["SSD dagi fayllar", "Fleshkadagi fayllar", "Hech narsa"]]]); return m(q[0], q[1], q[2], q[1] === "RAM dagi ma'lumot" ? "RAM — vaqtinchalik xotira." : "Qurilmalarni vazifasi bo'yicha ajrating."); }
  ]);
  add("info", [
    m => { const w = pick(["KOD", "SALOM", "IT CODING", "5-SINF", "OLTIN MEDAL"]); return m(`"${w}" yozuvi necha bayt? (Har belgi 1 bayt)`, w.length, wr(w.length, [w.replace(/ /g, "").length, w.length * 8, w.length + 1]), `${w.length} ta belgi (bo'sh joy va chiziqcha ham belgi).`); },
    m => { const k = R(2, 6); return m(`${k} KB necha bayt?`, k * 1024, wr(k * 1024, [k * 1000, k * 8, k * 8192]), `1 KB = 1024 bayt → ${k} × 1024 = ${k * 1024}.`); }
  ]);
  add("bin", [
    m => { const n = R(2, 6); return m(`${n} ta chiroq (har biri yoniq/o'chiq) bilan nechta har xil holat ko'rsatish mumkin?`, 2 ** n, wr(2 ** n, [2 * n, n * n, 2 ** n - 1]), `Har chiroq 2 holat: 2 × 2 × … = 2^${n} = ${2 ** n}.`); },
    m => { const n = R(1, 31); const b = n.toString(2); return m(`${b}₂ soni juftmi yoki toqmi?`, n % 2 ? "Toq" : "Juft", [n % 2 ? "Juft" : "Toq", "Aniqlab bo'lmaydi", "Nol"], "Ikkilik sonning oxirgi raqami 1 bo'lsa toq, 0 bo'lsa juft."); }
  ]);
  add("algo", [
    m => { const a = R(2, 5), b = R(2, 4); return m(`"${a} marta takrorla: [${b} qadam yur]" — robot jami necha qadam yuradi?`, a * b, wr(a * b, [a + b, a * b + 1, b]), `${a} × ${b} = ${a * b}.`); },
    m => { const s = shuffle(["Choynakni to'ldir", "Choynakni qaynat", "Piyolaga quy"]); const ok = "Choynakni to'ldir → Choynakni qaynat → Piyolaga quy"; return m("Qaysi tartib to'g'ri algoritm?", ok, [s.join(" → ") === ok ? "Piyolaga quy → Choynakni to'ldir → Choynakni qaynat" : s.join(" → "), "Choynakni qaynat → Choynakni to'ldir → Piyolaga quy", "Piyolaga quy → Choynakni qaynat → Choynakni to'ldir"], "Algoritmda qadamlar tartibi muhim."); }
  ]);
  add("logic", [
    m => { const x = R(1, 20), t = R(5, 15); return m(`x = ${x}. "agar x > ${t} bo'lsa 'Katta', aks holda 'Kichik'" — natija?`, x > t ? "Katta" : "Kichik", [x > t ? "Kichik" : "Katta", "Teng", "Xato"], `${x} > ${t} — ${x > t ? "Rost" : "Yolg'on"}.`); }
  ]);
  add("scratch", [
    m => { const n = pick([3, 4, 5, 6, 8, 10]); return m(`Scratch: "${n} marta takrorla [10 qadam yur, ? daraja buril]". Muntazam ko'pburchak chizilishi uchun necha daraja burilish kerak?`, 360 / n, wr(360 / n, [180 / n, 90, 360 / n + 10]), `To'liq aylana 360°: 360 : ${n} = ${360 / n}.`); }
  ]);
  add("py", [
    m => { const a = R(5, 20), b = R(2, 6); return m("Ekranga nima chiqadi?", a % b, wr(a % b, [Math.floor(a / b), a - b, b]), `% — bo'lishdagi qoldiq: ${a} = ${b}·${Math.floor(a / b)} + ${a % b}.`, `print(${a} % ${b})`); },
    m => { const n = R(2, 5); return m("Ekranga necha qator chiqadi?", n, wr(n, [n + 1, n - 1, n * 2]), `range(${n}) — ${n} ta qiymat: 0 … ${n - 1}.`, `for i in range(${n}):\n    print("IT")`); }
  ]);

  /* ---------- toj sinovi: qiyinroq (6-sinf darajasidagi) savollar ---------- */
  const MAP = { info: "infoq", bin: "bases", algo: "algo", logic: "logic", py: "py", comp: "puzzle", scratch: "algo" };
  const gen0 = QB.gen;
  QB.gen = function (topic, up) {
    const t = topic || pick(Object.keys(QB.TOPICS));
    if (up && B && MAP[t] && Math.random() < .6) {
      for (let i = 0; i < 20; i++) { B.H.setTop(t); let q = null; try { q = pick(B.G[MAP[t]])(1); } catch (e) {} if (q && new Set(q.opts).size === 4 && q.a >= 0) { q.topic = t; return q; } }
    }
    return gen0(t);
  };
  QB.set = function (topic, n, up) { const out = [], seen = new Set(); let g = 0; while (out.length < n && g++ < n * 25) { const q = QB.gen(topic, up), k = q.q + q.code; if (!seen.has(k)) { seen.add(k); out.push(q); } } return out; };
  QB.PLAN = window.GRADE.plan;
})();
