// Darslar: 7 orol. Har bir orolda kartochkalar, laboratoriya va sinov bor.
window.WORLDS = [
{
  id: "comp", n: 1, name: "Kompyuter oroli", short: "Kompyuter", color: "#2f7cf6", lab: "sort",
  goal: "Kompyuter qismlarini va xavfsiz internet qoidalarini bilib olasan.",
  cards: [
    { h: "Kompyuter 4 ta ish qiladi", b: `<p>Kompyuter xuddi oshxonaga o'xshaydi: mahsulot <b>kiradi</b>, oshpaz <b>pishiradi</b>, muzlatkich <b>saqlaydi</b>, ovqat <b>chiqadi</b>.</p>
      <div class="flow"><span>Kiritish</span><i></i><span>Hisoblash</span><i></i><span>Saqlash</span><i></i><span>Chiqarish</span></div>
      <div class="ex">Klaviaturada harf bosding (kiritish) → protsessor uni tushundi (hisoblash) → xotirada turdi (saqlash) → ekranda ko'rindi (chiqarish).</div>` },
    { h: "Kiritish va chiqarish qurilmalari", b: `<table><tr><th>Kiritish (Input)</th><th>Chiqarish (Output)</th></tr>
      <tr><td>Klaviatura</td><td>Monitor</td></tr><tr><td>Sichqoncha</td><td>Printer</td></tr><tr><td>Mikrofon</td><td>Karnay, quloqchin</td></tr><tr><td>Skaner, veb-kamera</td><td>Proyektor</td></tr></table>
      <div class="key">Sirli savol: qurilma kompyuterga <b>beradimi</b> yoki kompyuterdan <b>oladimi</b>? Beradi — kiritish. Oladi — chiqarish.</div>` },
    { h: "Miya va xotira", b: `<ul><li><b>CPU</b> (protsessor) — kompyuterning miyasi, hamma hisobni shu qiladi.</li>
      <li><b>RAM</b> — tezkor, vaqtinchalik xotira. Tok o'chsa, ichidagi narsa <b>o'chib ketadi</b>.</li>
      <li><b>HDD, SSD, fleshka</b> — doimiy xotira. Tok o'chsa ham fayllar saqlanib qoladi.</li></ul>
      <div class="trap">Tuzoq: "Kompyuter o'chganda nima o'chib ketadi?" — javob RAM, qattiq disk emas.</div>` },
    { h: "Internetda xavfsizlik", b: `<ul><li>Kuchli parol: 10+ belgi, katta va kichik harf, raqam, belgi. Masalan <code>K7#mP9!qR2</code>.</li>
      <li>Zaif parol: ism, tug'ilgan yil, <code>12345678</code>, <code>password</code>.</li>
      <li>"Telefon yutding, havolaga kirib parolni yoz" — bu <b>aldov</b> (phishing). Havolaga kirma, kattalarga ayt.</li>
      <li>Parol, manzil, telefon raqamini notanishlarga hech qachon berma.</li></ul>` }
  ]
},
{
  id: "info", n: 2, name: "Bayt vodiysi", short: "Axborot", color: "#ff8a1f", lab: "bytes",
  goal: "Bit, bayt, KB, MB, GB ni bir-biriga aylantirishni o'rganasan.",
  cards: [
    { h: "Eng kichik g'isht — bit", b: `<p><b>Bit</b> — bitta 0 yoki 1. Xuddi chiroq: o'chiq (0) yoki yoniq (1).</p>
      <p><b>8 bit = 1 bayt.</b> Bitta harf, raqam yoki bo'sh joy 1 bayt joy oladi.</p>
      <div class="ex">"IT" so'zi = 2 belgi = 2 bayt = 2 × 8 = <b>16 bit</b>.</div>` },
    { h: "Katta birliklar", b: `<table><tr><th>Birlik</th><th>Nechta</th></tr><tr><td>1 bayt</td><td>8 bit</td></tr><tr><td>1 KB</td><td>1024 bayt</td></tr><tr><td>1 MB</td><td>1024 KB</td></tr><tr><td>1 GB</td><td>1024 MB</td></tr><tr><td>1 TB</td><td>1024 GB</td></tr></table>
      <div class="key">Zinapoya: Bit → Bayt → KB → MB → GB → TB. Pastga tushsang ko'paytirasan, yuqoriga chiqsang bo'lasan.</div>` },
    { h: "Matn necha bit?", b: `<p>Belgilarni sanab, 8 ga ko'paytir. <b>Bo'sh joy ham belgi!</b> Undov va nuqta ham.</p>
      <div class="ex">"IT CODING 5" → I, T, ␣, C, O, D, I, N, G, ␣, 5 = 11 belgi → 11 × 8 = <b>88 bit</b>.</div>
      <div class="trap">Tuzoq: bo'sh joyni sanamasang 72 bit chiqadi — bu xato javob variantlarda albatta bo'ladi.</div>` },
    { h: "Qaysi biri katta?", b: `<p>Avval birliklarga qara, keyin sonlarga. 1 GB video 2 MB qo'shiqdan katta, chunki GB MB dan 1024 marta katta.</p>
      <div class="ex">500 KB &lt; 2 MB &lt; 1 GB. 1000 bayt esa eng kichigi (1 KB dan ham kichik).</div>` }
  ]
},
{
  id: "bin", n: 3, name: "Ikkilik chiroqlar oroli", short: "Ikkilik", color: "#ffbf00", lab: "bulbs",
  goal: "Ikkilik sonlarni o'qish va yozishni o'yin kabi o'rganasan.",
  cards: [
    { h: "Kompyuter faqat 0 va 1 ni biladi", b: `<p>Ikkilik sonda har bir o'rinning o'z qiymati bor. <b>O'ngdan</b> boshlab har safar 2 marta oshadi:</p>
      <div class="places"><span>128</span><span>64</span><span>32</span><span>16</span><span>8</span><span>4</span><span>2</span><span>1</span></div>
      <div class="key">1 turgan o'rinlarning qiymatini qo'shsang — o'nlik son chiqadi.</div>` },
    { h: "Ikkilikdan o'nlikka", b: `<div class="ex"><b>1011</b>: o'ngdan qiymatlar 1, 2, 4, 8. Birlar turgan joylar: 8, 2, 1 → 8 + 2 + 1 = <b>11</b>.</div>
      <div class="ex"><b>101001</b> = 32 + 8 + 1 = <b>41</b>.</div>
      <div class="trap">Tuzoq: qiymatlarni chapdan 1, 2, 4 deb boshlama. Har doim o'ngdan!</div>` },
    { h: "O'nlikdan ikkilikka", b: `<p>"Eng katta bo'lak" usuli: songa sig'adigan eng katta qiymatni ol, qolganiga yana shuni qil.</p>
      <div class="ex">14 = 8 + 4 + 2 → 8-o'rin 1, 4-o'rin 1, 2-o'rin 1, 1-o'rin 0 → <b>1110</b>.</div>
      <div class="ex">9 = 8 + 1 → <b>1001</b>. 25 = 16 + 8 + 1 → <b>11001</b>.</div>
      <div class="key">Juft son ikkilikda 0 bilan, toq son 1 bilan tugaydi — javobni tez tekshirish usuli.</div>` },
    { h: "Qo'shish va piksel rasm", b: `<p>Ikkilik sonlarni qo'shishning eng oson yo'li: ikkalasini o'nlikka o'tkaz, qo'sh, kerak bo'lsa qayta ikkilikka o'tkaz. 1010 + 0111 = 10 + 7 = <b>17</b> = 10001.</p>
      <p><b>4 bit</b> bilan eng katta son 1111 = <b>15</b>, <b>8 bit</b> bilan 255.</p>
      <p>Piksel rasmda 1 — qora, 0 — oq katak. "101, 010, 101" → qora 5 ta, oq 4 ta. Tekshir: 5 + 4 = 9 = 3×3.</p>` }
  ]
},
{
  id: "algo", n: 4, name: "Robot ko'rfazi", short: "Algoritm", color: "#2ec4b6", lab: "robot",
  goal: "Robotni buyruqlar bilan boshqarish va shartli algoritmlarni yechishni o'rganasan.",
  cards: [
    { h: "Algoritm nima?", b: `<p><b>Algoritm</b> — maqsadga yetish uchun aniq, ketma-ket buyruqlar. Choy damlash ham algoritm!</p>
      <ul><li><b>Chiziqli</b>: buyruqlar birin-ketin.</li><li><b>Shartli</b>: AGAR … BO'LSA / AKS HOLDA.</li><li><b>Takrorlanuvchi (sikl)</b>: bir ishni necha marta qilish.</li></ul>
      <p>Inglizcha: algorithm, loop (sikl), condition (shart), bug (xato), <b>debugging</b> (xatoni topish va tuzatish).</p>` },
    { h: "Robot qayerga boradi?", b: `<p>Katakni (ustun; qator) deb yozamiz. Sharqqa (o'ngga) yursa 1-son oshadi, shimolga (yuqoriga) yursa 2-son oshadi.</p>
      <div class="key">"O'ngga buril" — robotning <b>o'ziga</b> nisbatan: shimol → sharq → janub → g'arb.</div>
      <div class="ex">(1;1), shimolga. 2 qadam → (1;3). O'ngga buril → sharqqa. 3 qadam → <b>(4;3)</b>.</div>
      <div class="trap">Har doim qoralamaga katak chizib, robotni strelka bilan yurgiz. Boshda hisoblama!</div>` },
    { h: "Shartlar zinasi", b: `<pre>AGAR ball >= 80: "A'lo"
AKS HOLDA AGAR ball >= 60: "Yaxshi"
AKS HOLDA: "Qayta urin"</pre>
      <p>Shartlar <b>yuqoridan pastga</b> tekshiriladi. <b>Birinchi</b> to'g'ri kelgani bajariladi, qolganlari tashlanadi. ball = 75 → 80 dan kichik → 60 dan katta → <b>Yaxshi</b>.</p>
      <div class="trap">VA bo'lsa ikkala shart ham bajarilishi kerak: yosh = 11, ball = 85 → "yosh ≥ 10 VA ball ≥ 90" yolg'on.</div>` },
    { h: "Sikl va blok-sxema", b: `<div class="ex">S = 0. "S = S + 3" ni 4 marta takrorla → 3, 6, 9, <b>12</b>.</div>
      <p><b>Blok-sxema shakllari:</b> oval — boshlanish/tugash, to'g'ri to'rtburchak — amal, <b>romb</b> — shart (Ha/Yo'q), parallelogramm — kiritish/chiqarish.</p>` }
  ]
},
{
  id: "logic", n: 5, name: "Mantiq qal'asi", short: "Mantiq", color: "#e5484d", lab: "cipher",
  goal: "Shifrlar, saralash va VA/YOKI/EMAS jumboqlarini yechasan.",
  cards: [
    { h: "VA, YOKI, EMAS", b: `<table><tr><th>Amal</th><th>Qoida</th></tr><tr><td>VA (and)</td><td>Ikkalasi ham rost bo'lsa — rost</td></tr><tr><td>YOKI (or)</td><td>Bittasi rost bo'lsa yetadi</td></tr><tr><td>EMAS (not)</td><td>Teskarisiga aylantiradi</td></tr></table>
      <div class="ex">a = 8, b = 5: ((a > 10) YOKI (b == 5)) VA (EMAS (a &lt; b)) → (Y YOKI R) = R; EMAS(Y) = R; R VA R = <b>Rost</b>.</div>
      <div class="key">Qavslardan boshla va har bo'lak ostiga R yoki Y yoz.</div>` },
    { h: "Sezar shifri", b: `<p>Har bir harf alifboda bir necha qadam suriladi. 2 qadam: A → C, B → D.</p>
      <div class="ex">CODE → C+2 = E, O+2 = Q, D+2 = F, E+2 = G → <b>EQFG</b>.</div>
      <p>Alifbo oxiridan keyin yana boshiga qaytadi: Y + 2 = A, Z + 3 = C. Ochish uchun teskari tomonga surasan.</p>` },
    { h: "Saralash jumbog'i", b: `<p>Faqat yonma-yon turganlarni almashtirsa bo'ladi. Eng kam almashtirishlar soni = <b>noto'g'ri tartibdagi juftliklar soni</b>.</p>
      <div class="ex">[30, 10, 40, 20]: (30,10), (30,20), (40,20) — 3 juftlik → <b>3 ta</b> almashtirish.</div>` },
    { h: "Qonuniyat topish", b: `<div class="ex">1, 2, 4, 7, 11, ? → farqlar +1, +2, +3, +4, +5 → <b>16</b>.</div>
      <div class="ex">3, 6, 12, 24, ? → har safar ×2 → <b>48</b>.</div>
      <div class="key">Avval farqlarni yoz. Farq o'zgarmasa — qo'shish, farq o'sib borsa — o'sayotgan qadam, ko'paysa — ko'paytirish.</div>` }
  ]
},
{
  id: "scratch", n: 6, name: "Scratch o'rmoni", short: "Scratch", color: "#9b5de5", lab: "turtle",
  goal: "Scratch bloklarini boshda bajarib, natijani oldindan aytishni o'rganasan.",
  cards: [
    { h: "Sahna va koordinata", b: `<p>Markaz (0; 0). <b>x</b> — chapdan o'ngga (−240…240), <b>y</b> — pastdan yuqoriga (−180…180).</p>
      <table><tr><th>Blok</th><th>Nima qiladi</th></tr><tr><td>x ni 15 ga <b>o'zgartir</b></td><td>bor qiymatga qo'shadi: 10 → 25</td></tr><tr><td>x ni 15 ga <b>o'rnat</b></td><td>almashtiradi: 10 → 15</td></tr></table>
      <div class="trap">"O'zgartir" — qo'sh. "O'rnat / sozla" — yangisini qo'y. Eng ko'p xato shu yerda!</div>` },
    { h: "Blok bo'limlari", b: `<ul><li><b>Harakat (Motion)</b>: yur, buril, x/y</li><li><b>Ko'rinish (Looks)</b>: libos, "de", o'lcham</li><li><b>Hodisalar (Events)</b>: bayroq bosilganda, tugma bosilganda</li><li><b>Boshqaruv (Control)</b>: takrorla, agar, kut</li><li><b>O'zgaruvchilar</b>: sozla, o'zgartir</li><li><b>Operatorlar</b>: +, −, ×, va/yoki</li><li><b>Qalam (Pen)</b>: chizish</li></ul>` },
    { h: "Ichma-ich sikl — ko'paytir!", b: `<pre>3 marta takrorla
   4 marta takrorla
      5 qadam yur</pre>
      <p>Ichki blok 3 × 4 = 12 marta bajariladi → 12 × 5 = <b>60 qadam</b>.</p>
      <div class="trap">3 + 4 qilma! Ichma-ich sikllarda sonlar ko'paytiriladi.</div>
      <div class="ex">hisob = 2; 3 marta [hisob = hisob × 2] → 4, 8, <b>16</b>.</div>` },
    { h: "Qalam bilan shakl chizish", b: `<p>Muntazam shakl uchun burilish = <b>360 : tomonlar soni</b>.</p>
      <table><tr><th>Shakl</th><th>Takrorla</th><th>Buril</th></tr><tr><td>Uchburchak</td><td>3</td><td>120°</td></tr><tr><td>Kvadrat</td><td>4</td><td>90°</td></tr><tr><td>Beshburchak</td><td>5</td><td>72°</td></tr><tr><td>Oltiburchak</td><td>6</td><td>60°</td></tr><tr><td>Sakkizburchak</td><td>8</td><td>45°</td></tr></table>
      <p>Perimetr = tomonlar × qadam. Oltiburchak, 40 qadam → 240.</p>` },
    { h: "Iz jadvali — oltin medal siri", b: `<p>Murakkab siklda har aylanishdan keyin o'zgaruvchilarni jadvalga yoz.</p>
      <pre>jami = 0, i = 1
4 marta takrorla
   agar i > 2 bo'lsa: jami ni i ga o'zgartir
   i ni 1 ga o'zgartir</pre>
      <table><tr><th>Aylanish</th><th>i (boshida)</th><th>jami</th></tr><tr><td>1</td><td>1</td><td>0</td></tr><tr><td>2</td><td>2</td><td>0</td></tr><tr><td>3</td><td>3</td><td>3</td></tr><tr><td>4</td><td>4</td><td><b>7</b></td></tr></table>` }
  ]
},
{
  id: "py", n: 7, name: "Python vulqoni", short: "Python", color: "#16a34a", lab: "tracer",
  goal: "Python kodini o'qib, ekranga nima chiqishini aniq aytasan.",
  cards: [
    { h: "print va o'zgaruvchi", b: `<pre>ism = "Azizbek"
yosh = 11
print(ism, yosh)    # Azizbek 11</pre>
      <p>Matn qo'shtirnoqda yoziladi. <code>=</code> qiymat beradi, <code>==</code> solishtiradi.</p>` },
    { h: "Amallar va tartib", b: `<table><tr><th>Amal</th><th>Misol</th><th>Natija</th></tr><tr><td>ko'paytirish *</td><td>6 + 4 * 2</td><td>14</td></tr><tr><td>qavs</td><td>(5 + 3) * 2</td><td>16</td></tr><tr><td>butun qism //</td><td>17 // 5</td><td>3</td></tr><tr><td>qoldiq %</td><td>17 % 5</td><td>2</td></tr><tr><td>daraja **</td><td>2 ** 3</td><td>8</td></tr></table>
      <div class="trap">Avval * / // %, keyin + −. 6 + 4 * 2 = 20 emas, 14!</div>` },
    { h: "Matn sehrlari", b: `<ul><li><code>"IT" * 3</code> → <code>ITITIT</code> (bo'sh joysiz)</li><li><code>"5" + "2"</code> → <code>52</code> (yopishtiradi, qo'shmaydi)</li><li><code>"3" * 3</code> → <code>333</code></li><li><code>len("salom")</code> → 5</li><li><code>int("5") + 2</code> → 7</li></ul>` },
    { h: "for va range", b: `<table><tr><th>Yozuv</th><th>Sonlar</th></tr><tr><td>range(5)</td><td>0, 1, 2, 3, 4</td></tr><tr><td>range(1, 6)</td><td>1, 2, 3, 4, 5</td></tr><tr><td>range(2, 11, 2)</td><td>2, 4, 6, 8, 10</td></tr></table>
      <div class="trap">Oxirgi son kirmaydi! range(1, 6) da 6 yo'q.</div>
      <pre>s = 0
for i in range(1, 6):
    if i % 2 == 1:
        s = s + i
print(s)      # 1 + 3 + 5 = 9</pre>` },
    { h: "Ro'yxat va while", b: `<pre>sonlar = [4, 7, 2, 9]
sonlar[0]    # 4  (sanash 0 dan!)
sonlar[-1]   # 9  (oxirgisi)
len(sonlar)  # 4</pre>
      <pre>n = 1
while n &lt; 30:
    n = n * 3
print(n)     # 1 → 3 → 9 → 27 → 81</pre>
      <p>Ichma-ich for: <code>for i in range(3)</code> ichida <code>for j in range(4)</code> → 3 × 4 = 12 marta.</p>` }
  ]
}
];
