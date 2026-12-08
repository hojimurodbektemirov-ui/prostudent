/* Qo'shimcha darslar va savol generatorlari. lv — kartochka shu darajadan boshlab ko'rinadi, mx — shu darajagacha.
   Shu sababli bir xil mavzu 6-sinfda boshlang'ich, 9–11-sinflarda chuqurroq va olimpiada darajasida o'qitiladi. */
(function () {
  const B = window.OLY_BANK, { R, pick, shuffle, wrongs, mk, toB, gcd, fact, C, isPrime } = B.H;
  const add = (t, cards) => { B.CARDS[t] = (B.CARDS[t] || []).concat(cards); };
  const gen = (t, fs) => { B.G[t] = (B.G[t] || []).concat(fs); };
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ========== KARTOCHKALAR ========== */
  add("bases", [
    { h: "Ikkilik arifmetika", b: `<p>Ikkilikda qo'shish: 0+0=0, 0+1=1, 1+1=<b>10</b> (0 yoziladi, 1 ko'chadi), 1+1+1=<b>11</b>.</p><pre>  1011   (11)\n+  110   (6)\n------\n 10001   (17)</pre><div class="key">Tekshiruv: natijani o'nlikka o'tkazib solishtiring.</div>`, mx: 2 },
    { h: "Mashq: o'zing hisobla", b: `<ol><li>77 ni ikkilikka o'tkazing. <i>(1001101)</i></li><li>3F₁₆ o'nlikda nechaga teng? <i>(63)</i></li><li>101101₂ ni 8 likka o'tkazing. <i>(55₈)</i></li></ol><div class="key">Javoblarni yopib turing, avval o'zingiz yeching.</div>`, mx: 1 },
    { h: "Olimpiada masalasi: asosni top", b: `<p><b>Masala.</b> Qaysi asosda 23 + 14 = 41 tengligi to'g'ri?</p><p><b>Yechim.</b> (2q+3) + (q+4) = 4q+1 → 3q + 7 = 4q + 1 → <b>q = 6</b>. Tekshiruv: raqamlar 6 dan kichik.</p><div class="trap">Har doim asos eng katta raqamdan katta bo'lishini tekshiring.</div>`, lv: 2 },
    { h: "Ikkilik yozuvdagi birlar", b: `<p>2ⁿ dan kichik barcha sonlarda (0 … 2ⁿ−1) jami <b>n·2ⁿ⁻¹</b> ta birlik bor — har bir razryadda yarmi 1.</p><div class="ex">0…7 (n=3): 3·4 = <b>12</b> ta birlik.</div><p>Qo'shni sonlar: x va x+1 ning birlar soni farqi = 1 − (x oxiridagi birlar soni).</p>`, lv: 3 }
  ]);
  add("infoq", [
    { h: "Ovoz va video hajmi", b: `<p>Ovoz: <b>chastota × chuqurlik × kanallar × vaqt</b>.</p><div class="ex">44 100 Gs, 16 bit, stereo, 1 daqiqa: 44100·16·2·60 = 84 672 000 bit ≈ <b>10,1 MB</b>.</div><p>Video: kadr hajmi × kadrlar soni (soniyada 25–30 kadr).</p>`, lv: 2 },
    { h: "Mashq: hajmlar", b: `<ol><li>128×128 rasm, 64 rang. Necha KB? <i>(128·128·6 bit = 12 KB)</i></li><li>1 MB fayl 512 Kbit/s da necha soniyada uzatiladi? <i>(16 s)</i></li><li>Alifboda 40 belgi. Belgi necha bit? <i>(6)</i></li></ol>` },
    { h: "Siqish g'oyasi (RLE)", b: `<p>Takrorlanuvchi belgilarni "soni + belgi" ko'rinishida yozish: <code>AAAABBBCC</code> → <code>4A3B2C</code> (9 → 6 belgi).</p><div class="trap">Takror bo'lmasa, RLE hajmni oshiradi: ABC → 1A1B1C.</div>`, lv: 2 }
  ]);
  add("logic", [
    { h: "Ifodani soddalashtirish", b: `<table><tr><th>Qonun</th><th>Formula</th></tr><tr><td>Yutilish</td><td>A YOKI (A VA B) = A</td></tr><tr><td>Ikki inkor</td><td>EMAS EMAS A = A</td></tr><tr><td>Implikatsiya</td><td>A → B = EMAS A YOKI B</td></tr><tr><td>Ziddiyat</td><td>A VA EMAS A = 0</td></tr><tr><td>Uchinchisi istisno</td><td>A YOKI EMAS A = 1</td></tr></table>`, lv: 2 },
    { h: "Olimpiada masalasi: tenglamalar sistemasi", b: `<p><b>Masala.</b> (x₁ → x₂) VA (x₂ → x₃) = 1 tenglamaning nechta yechimi bor?</p><p><b>Yechim.</b> Bir marta 1 bo'lsa, keyingilari ham 1: 000, 001, 011, 111 → <b>4</b> ta. Umuman n o'zgaruvchi — <b>n + 1</b> yechim.</p>`, lv: 3 },
    { h: "Mashq: hisobla", b: `<p>A=1, B=0, C=1.</p><ol><li>A VA EMAS B <i>(1)</i></li><li>(A YOKI B) VA EMAS C <i>(0)</i></li><li>EMAS (A VA B) YOKI C <i>(1)</i></li></ol>`, mx: 2 }
  ]);
  add("puzzle", [
    { h: "Bebras uslubi: qunduzlar qatori", b: `<p>Bebras masalalari matematikasiz, lekin informatik fikrlash bilan yechiladi: <b>tartib, qonuniyat, graf, saralash</b>.</p><div class="ex">Qatorda bo'yi 3, 1, 2 bo'lgan qunduzlar turibdi. Faqat yonma-yon ikkitasini almashtirish mumkin. Bo'yi bo'yicha tizish uchun kamida nechta almashtirish kerak? Tartibsiz juftlar (3, 1) va (3, 2) → <b>2</b>.</div><div class="key">Avval kichik misolni qo'lda bajaring, keyin qoidani toping.</div>` },
    { h: "Invariant g'oyasi", b: `<p><b>Invariant</b> — amallar davomida o'zgarmaydigan xossa.</p><div class="ex">Doskada 1, 2, …, 10. Ikki sonni o'chirib, ularning yig'indisi yoki ayirmasini yozamiz. Oxirida 0 qolishi mumkinmi? Yig'indi juftligi o'zgarmaydi: 55 — toq → <b>yo'q</b>.</div>`, lv: 2 },
    { h: "Mashq: o'yla", b: `<ol><li>10 ta tanga, bittasi og'irroq. Necha tortish? <i>(3)</i></li><li>4 xil rang, bir xil rangdan 3 ta paypoq uchun? <i>(9)</i></li><li>1, 4, 9, 16, ? <i>(25)</i></li></ol>`, mx: 2 }
  ]);
  add("algo", [
    { h: "Blok-sxema va ijro jadvali", b: `<p>Algoritmni tekshirishning eng ishonchli usuli — <b>ijro jadvali</b>: har qadamda o'zgaruvchilarni yozib borish.</p><table><tr><th>qadam</th><th>n</th><th>s</th></tr><tr><td>0</td><td>123</td><td>0</td></tr><tr><td>1</td><td>12</td><td>3</td></tr><tr><td>2</td><td>1</td><td>5</td></tr><tr><td>3</td><td>0</td><td>6</td></tr></table>` },
    { h: "Olimpiada masalasi: eng kam buyruq", b: `<p><b>Masala.</b> Buyruqlar: +1, ×2. 1 dan 100 ga eng kam nechta buyruq?</p><p><b>Yechim.</b> Teskari: 100 → 50 → 25 → 24 → 12 → 6 → 3 → 2 → 1. Jami <b>8</b> ta. Ikkilikda: 100 = 1100100₂ → (uzunlik − 1) + (birlar − 1) = 6 + 2 = 8.</p>`, lv: 2 },
    { h: "Trayektoriya shartlari", b: `<p>"Dastur 10 orqali o'tsin, lekin 15 orqali o'tmasin" — sonlarni ikki qismga bo'lamiz: K(1→10) × K(10→X), 15 ni jadvalda 0 deb olamiz.</p>`, lv: 3 }
  ]);
  add("graph", [
    { h: "Qo'shnilik matritsasi", b: `<p>Graf jadval bilan beriladi: M[i][j] — i va j orasidagi yo'l uzunligi (bo'sh — yo'l yo'q).</p><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr><tr><th>A</th><td></td><td>3</td><td>7</td></tr><tr><th>B</th><td>3</td><td></td><td>2</td></tr><tr><th>C</th><td>7</td><td>2</td><td></td></tr></table><div class="ex">A→C: to'g'ri 7, A→B→C = <b>5</b>.</div>` },
    { h: "BFS va DFS", b: `<p><b>BFS</b> (kenglik) — navbat bilan, qatlam-qatlam; vaznsiz grafda eng qisqa yo'l. <b>DFS</b> (chuqurlik) — stek/rekursiya bilan, iloji boricha chuqurga; bog'lanish komponentlari, sikl topish.</p><pre>from collections import deque\nq = deque([s]); d = {s: 0}\nwhile q:\n    v = q.popleft()\n    for u in g[v]:\n        if u not in d:\n            d[u] = d[v] + 1; q.append(u)</pre>`, lv: 2 },
    { h: "Olimpiada g'oyalari: graflar", b: `<ul><li>Eyler yo'li: toq darajali uchlar 0 yoki 2 ta bo'lsa — har qirradan bir marta o'tib bo'ladi.</li><li>Komponentlar soni k bo'lsa, bog'lash uchun k − 1 ta qirra yetarli.</li><li>Minimal ostov daraxt (Kruskal): qirralarni saralab, sikl hosil qilmaydiganlarini olamiz.</li></ul>`, lv: 3 }
  ]);
  add("comb", [
    { h: "Qo'shish qoidasi va 'kamida bitta'", b: `<p>Holatlar ustma-ust tushmasa — qo'shamiz. "Kamida bitta" — <b>hammasi minus hech qaysi</b>.</p><div class="ex">3 xonali kodlar (0–9), kamida bitta 7 bilan: 1000 − 9³ = 1000 − 729 = <b>271</b>.</div>` },
    { h: "Paskal uchburchagi", b: `<pre>        1\n       1 1\n      1 2 1\n     1 3 3 1\n    1 4 6 4 1</pre><p>C(n, k) = C(n−1, k−1) + C(n−1, k). Satr yig'indisi 2ⁿ.</p>`, lv: 2 },
    { h: "Olimpiada masalasi: so'zlar", b: `<p><b>Masala.</b> A, B, C harflaridan 5 harfli nechta so'z bor, unda A aynan 2 marta?</p><p><b>Yechim.</b> A ning o'rinlari: C(5, 2) = 10; qolgan 3 o'ringa B yoki C: 2³ = 8. Jami <b>80</b>.</p>`, lv: 2 }
  ]);
  add("py", [
    { h: "Shartlar va mantiqiy amallar", b: `<pre>x = 15\nif x % 3 == 0 and x % 5 == 0:\n    print("FizzBuzz")\nelif x % 3 == 0:\n    print("Fizz")\nelse:\n    print(x)</pre><div class="trap">= — qiymat berish, == — solishtirish.</div>`, mx: 2 },
    { h: "Kiritish va chiqarish (olimpiadada)", b: `<pre>n = int(input())\na = list(map(int, input().split()))\nprint(sum(a), max(a))\nprint(*sorted(a))      # bo'sh joy bilan</pre><div class="key">Katta kirishda: import sys; input = sys.stdin.readline</div>`, lv: 2 },
    { h: "Lug'at (dict) va to'plam (set)", b: `<pre>s = "olimpiada"\nd = {}\nfor c in s:\n    d[c] = d.get(c, 0) + 1\nprint(d["i"])        # 3\nprint(len(set(s)))   # 6 xil harf</pre><p>dict va set da qidiruv o'rtacha O(1).</p>`, lv: 2 },
    { h: "List comprehension va slicing", b: `<pre>kv = [x * x for x in range(6) if x % 2]   # [1, 9, 25]\nm = [[0] * 3 for _ in range(2)]           # 2×3 matritsa\na = [1, 2, 3, 4, 5]\nprint(a[::-1], a[1:4], a[-2:])</pre><div class="trap">[[0]*3]*2 — ikki qator bitta obyekt bo'lib qoladi!</div>`, lv: 3 }
  ]);
  add("str", [
    { h: "Belgi kodlari: ord va chr", b: `<pre>ord("A")    # 65\nchr(97)     # 'a'\nchr(ord("c") + 1)   # 'd'</pre><p>Sezar shifri: <code>chr((ord(c) - 65 + k) % 26 + 65)</code>.</p>` },
    { h: "Olimpiada masalasi: palindrom", b: `<p><b>Masala.</b> Satrdan eng kamida nechta harf o'chirilsa palindrom bo'ladi?</p><p><b>Yechim.</b> Javob = n − LPS, bunda LPS — eng uzun palindromik qism ketma-ketlik = LCS(s, s[::-1]).</p><div class="ex">"abca": LPS = 3 ("aba") → 1 harf.</div>`, lv: 2 },
    { h: "Prefiks-funksiya va xeshlar", b: `<p>Satrda namunani tez qidirish: KMP (prefiks-funksiya) — O(n + m). Polinomial xesh: h = Σ s[i]·pⁱ mod M — ikki qism satrni O(1) da solishtirish.</p>`, lv: 3 }
  ]);
  add("rec", [
    { h: "Rekursiyani kuzatish", b: `<pre>def f(n):\n    if n == 0: return 0\n    return f(n - 1) + n % 3</pre><p>Chaqiruvlar: f(5) → f(4) → … → f(0). Qaytishda yig'iladi: 0 + 1 + 2 + 0 + 1 + 2 = <b>6</b>.</p><div class="key">Jadval: n | f(n) — pastdan yuqoriga to'ldiriladi.</div>` },
    { h: "Memoizatsiya", b: `<pre>from functools import lru_cache\n@lru_cache(None)\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\nprint(fib(90))   # bir zumda</pre><p>Har qiymat bir marta hisoblanadi: O(2ⁿ) → O(n).</p>`, lv: 2 },
    { h: "Ikki funksiyali rekursiya", b: `<p>F(n) = G(n−1) + 1, G(n) = F(n−1)·2 kabi masalalarda ikkala funksiyani bitta jadvalda yonma-yon hisoblang.</p>`, lv: 3 }
  ]);
  add("sort", [
    { h: "Qo'yish (insertion) saralashi", b: `<pre>for i in range(1, n):\n    x = a[i]; j = i - 1\n    while j >= 0 and a[j] > x:\n        a[j + 1] = a[j]; j -= 1\n    a[j + 1] = x</pre><p>Deyarli saralangan massivda juda tez — O(n + inversiyalar).</p>` },
    { h: "Birlashtirish (merge) va sanab saralash", b: `<p><b>Merge sort</b>: ikkiga bo'lib, alohida saralab, birlashtirish — O(n log n), barqaror.</p><p><b>Sanab saralash</b>: qiymatlar kichik bo'lsa (masalan 0–100), har birini sanaymiz — O(n + k).</p>`, lv: 2 },
    { h: "Python'da saralash kaliti", b: `<pre>a = ["olma", "nok", "anor", "uzum"]\nprint(sorted(a, key=len))             # uzunlik bo'yicha\nprint(sorted(a, key=lambda s: (-len(s), s)))</pre>`, lv: 2 }
  ]);
  add("search", [
    { h: "Ikkilik qidiruv tuzoqlari", b: `<ul><li>Cheksiz sikl: l = m (m + 1 emas) bo'lsa oraliq qisqarmasligi mumkin.</li><li>"Birinchi ≥ x" va "oxirgi ≤ x" — har xil shartlar.</li><li>Python: <code>bisect_left(a, x)</code>, <code>bisect_right(a, x)</code>.</li></ul>`, lv: 2 },
    { h: "Ikki ko'rsatkich", b: `<p>Saralangan massivda yig'indisi S ga teng juftlik: chap va o'ng ko'rsatkichlar bir-biriga qarab yuradi — O(n).</p><pre>l, r = 0, n - 1\nwhile l < r:\n    s = a[l] + a[r]\n    if s == S: break\n    if s < S: l += 1\n    else: r -= 1</pre>`, lv: 2 }
  ]);
  add("num", [
    { h: "Tub ko'paytuvchilarga ajratish", b: `<p>360 = 2³ · 3² · 5. Bo'luvchilar soni: (3+1)(2+1)(1+1) = <b>24</b>.</p><pre>d = 2\nwhile d * d <= n:\n    while n % d == 0:\n        print(d); n //= d\n    d += 1\nif n > 1: print(n)</pre>` },
    { h: "Tez darajaga ko'tarish", b: `<p>aⁿ: n juft bo'lsa (a^(n/2))², toq bo'lsa a·aⁿ⁻¹ — O(log n). Python: <code>pow(a, n, m)</code>.</p><div class="ex">3¹³ = 3⁸ · 3⁴ · 3¹ (13 = 1101₂).</div>`, lv: 2 },
    { h: "Olimpiada masalasi: oxirgi nollar", b: `<p><b>Masala.</b> 100! nechta nol bilan tugaydi?</p><p><b>Yechim.</b> 5 lar soni: ⌊100/5⌋ + ⌊100/25⌋ = 20 + 4 = <b>24</b>.</p>`, lv: 2 },
    { h: "Modul bo'yicha teskari va Ferma", b: `<p>p tub bo'lsa: a^(p−1) ≡ 1 (mod p), shuning uchun a⁻¹ ≡ a^(p−2). Python: <code>pow(a, p - 2, p)</code> yoki <code>pow(a, -1, p)</code>.</p>`, lv: 3 }
  ]);
  add("cx", [
    { h: "Amallarni sanash", b: `<pre>for i in range(n):\n    for j in range(i):\n        ...</pre><p>0 + 1 + … + (n−1) = n(n−1)/2 → O(n²). <code>j = j * 2</code> bo'lsa — O(n log n).</p>` },
    { h: "Xotira murakkabligi", b: `<p>int ro'yxati 10⁶ element ≈ 8 MB (havolalar) + obyektlar. Olimpiadada xotira chegarasi odatda 256 MB.</p><div class="key">10⁸ ta bool kerak bo'lsa — bytearray yoki bitset.</div>`, lv: 2 }
  ]);
  add("greedy", [
    { h: "Olimpiada masalasi: kemalar", b: `<p><b>Masala.</b> Har qayiqqa ko'pi bilan 2 kishi va og'irlik ≤ W. Eng kam qayiq?</p><p><b>Yechim.</b> Saralaymiz; eng og'ir kishini eng yengili bilan juftlashga urinamiz (ikki ko'rsatkich). Isbot: almashish argumenti.</p>` },
    { h: "Almashish argumenti", b: `<p>Ochko'z usulni isbotlash: optimal yechimda tanlovimiz bilan farq qiladigan birinchi joyni topib, almashtirsak natija yomonlashmasligini ko'rsatamiz.</p>`, lv: 2 }
  ]);
  add("ds", [
    { h: "Deque va prioritet navbat", b: `<pre>from collections import deque\nd = deque([1, 2]); d.appendleft(0); d.pop()\nimport heapq\nh = [5, 1, 4]; heapq.heapify(h)\nprint(heapq.heappop(h))   # 1</pre><p>heapq — har doim eng kichigini O(log n) da beradi (Deykstra).</p>`, lv: 2 },
    { h: "Monoton stek", b: `<p>Har element uchun "o'ngdagi birinchi kattaroq"ni O(n) da topish: stekda kamayuvchi ketma-ketlik saqlanadi.</p><pre>st = []\nfor i, x in enumerate(a):\n    while st and a[st[-1]] < x:\n        ans[st.pop()] = x\n    st.append(i)</pre>`, lv: 2 },
    { h: "Prefiks yig'indi va DSU", b: `<p><b>Prefiks yig'indi</b>: oraliq yig'indisi O(1). <b>DSU</b> (birlashuvchi to'plamlar): "bir guruhdami?" savollariga deyarli O(1).</p>`, lv: 3 }
  ]);
  add("dp", [
    { h: "Zinapoya: narxli variant", b: `<p>Har pog'onaning narxi c[i]. Eng arzon chiqish: f[i] = c[i] + min(f[i−1], f[i−2]).</p><div class="ex">c = 1, 100, 1, 1, 100, 1 → 1 → 3 → 4 → 6: jami <b>4</b>.</div>` },
    { h: "Tangalar DP", b: `<pre>f = [0] + [10**9] * S\nfor x in range(1, S + 1):\n    for d in coins:\n        if d <= x:\n            f[x] = min(f[x], f[x - d] + 1)</pre><p>Usullar soni uchun: <code>f[x] += f[x - d]</code> (tashqi sikl — tangalar bo'yicha).</p>`, lv: 2 },
    { h: "Olimpiada g'oyalari: DP", b: `<ul><li>Bitmask DP: kichik n (≤ 20) uchun holat — to'plam maskasi.</li><li>Oraliq DP: dp[l][r] — qavslar, matritsalar zanjiri.</li><li>Xotirani tejash: faqat oldingi qatorni saqlash.</li></ul>`, lv: 3 }
  ]);
  add("bits", [
    { h: "Maskalar bilan qism to'plamlar", b: `<pre>a = [3, 5, 7]\nfor m in range(1 << len(a)):\n    s = sum(a[i] for i in range(len(a)) if m >> i & 1)\n    print(bin(m), s)</pre><p>n ≤ 20 da 2ⁿ ≈ 10⁶ — tekshirib chiqsa bo'ladi.</p>` },
    { h: "Grey kodi va XOR xossalari", b: `<p>Grey kodi: g = n ^ (n >> 1) — qo'shnilari bitta bitga farq qiladi. XOR: a ^ b ^ b = a; 1 dan n gacha XOR davri 4.</p>`, lv: 2 }
  ]);
  add("net", [
    { h: "Tarmoq manzili va maska", b: `<p>IP AND maska = tarmoq manzili.</p><div class="ex">192.168.5.77 / 255.255.255.192 → 77 AND 192 = 64 → <b>192.168.5.64</b>.</div><table><tr><th>Maska</th><th>Prefiks</th></tr><tr><td>255.255.255.0</td><td>/24</td></tr><tr><td>255.255.255.192</td><td>/26</td></tr><tr><td>255.255.255.240</td><td>/28</td></tr></table>`, lv: 2 },
    { h: "Ma'lumotlar bazasi va so'rovlar", b: `<p>Jadval — yozuvlar (qatorlar) va maydonlar (ustunlar). Kalit maydon yozuvni yagona aniqlaydi.</p><pre>SELECT ism FROM oquvchi\nWHERE sinf = 9 AND ball >= 80\nORDER BY ball DESC;</pre>` }
  ]);
  add("olymp", [
    { h: "Olimpiada strategiyasi", b: `<ol><li>Hamma masalalarni o'qing, osonidan boshlang.</li><li>Avval sekin, lekin to'g'ri yechim (qisman ball).</li><li>O'z testlaringiz: chegaraviy holatlar (n = 1, hamma bir xil, eng katta n).</li><li>Vaqtni nazorat qiling.</li></ol>` },
    { h: "Ixcham formulalar", b: `<table><tr><th>Masala</th><th>Formula</th></tr><tr><td>Diagonallar soni</td><td>n(n−3)/2</td></tr><tr><td>Turnirda o'yinlar</td><td>n(n−1)/2</td></tr><tr><td>Olimpiya tizimi</td><td>n − 1 o'yin</td></tr><tr><td>Panjara ustunlari</td><td>uzunlik/qadam + 1</td></tr></table>` },
    { h: "Haqiqiy masala: rasm qirqish", b: `<p><b>Masala</b> (IOI uslubi, soddalashtirilgan). n×m to'rtburchakni 1×1 kataklarga qirqish uchun eng kamida nechta to'g'ri qirqim kerak (bo'laklarni ustma-ust qo'yish mumkin emas)?</p><p><b>Yechim.</b> Har qirqim bo'laklar sonini 1 ga oshiradi: 1 → nm, demak <b>nm − 1</b>.</p>`, lv: 2 }
  ]);


  add("py", [
    { h: "O'zgaruvchilar va turlar", b: `<table><tr><th>Tur</th><th>Misol</th></tr><tr><td>int</td><td>42</td></tr><tr><td>float</td><td>3.14</td></tr><tr><td>str</td><td>"salom"</td></tr><tr><td>bool</td><td>True / False</td></tr><tr><td>list</td><td>[1, 2, 3]</td></tr></table><pre>a = "5"; b = 2\nprint(int(a) + b)   # 7\nprint(a * b)        # 55</pre>`, mx: 1 },
    { h: "Mashq: kod natijasi", b: `<pre>s = 0\nfor i in range(1, 11):\n    if i % 3 == 0:\n        s += i\nprint(s)</pre><p>Javob: 3 + 6 + 9 = <b>18</b>. Avval o'zingiz hisoblang, keyin laboratoriyada tekshiring.</p>`, mx: 2 }
  ]);
  add("search", [
    { h: "Mashq: qidiruv", b: `<ol><li>1024 element, ikkilik qidiruv — eng ko'pi bilan nechta qadam? <i>(11)</i></li><li>1…200 oralig'idagi sonni topish uchun nechta "ha/yo'q" savol? <i>(8)</i></li><li>Saralanmagan massivda ikkilik qidiruv ishlaydimi? <i>(Yo'q)</i></li></ol>` },
    { h: "Qidiruv turlari jadvali", b: `<table><tr><th>Usul</th><th>Shart</th><th>Vaqt</th></tr><tr><td>Chiziqli</td><td>yo'q</td><td>O(n)</td></tr><tr><td>Ikkilik</td><td>saralangan</td><td>O(log n)</td></tr><tr><td>Xesh (set/dict)</td><td>xotira</td><td>O(1) o'rtacha</td></tr></table>` }
  ]);
  add("cx", [
    { h: "Mashq: murakkablik", b: `<ol><li>while n > 0: n //= 3 → <i>O(log n)</i></li><li>Ikki ichma-ich sikl, ichkisi i dan n gacha → <i>O(n²)</i></li><li>sorted(a) → <i>O(n log n)</i></li></ol>` },
    { h: "Olimpiada masalasi: tezlashtirish", b: `<p><b>Masala.</b> Massivda q ta so'rov: l dan r gacha yig'indi. n, q ≤ 10⁵.</p><p><b>Sekin:</b> har so'rovga sikl — O(nq) = 10¹⁰. <b>Tez:</b> prefiks yig'indi — O(n + q).</p>`, lv: 2 }
  ]);
  add("greedy", [
    { h: "Mashq: ochko'z usul", b: `<ol><li>Tangalar 1, 2, 5, 10: 37 so'm → <i>10+10+10+5+2 (5 ta)</i></li><li>Tadbirlar 1–3, 2–5, 4–6, 6–8 → eng ko'pi <i>3 ta</i></li><li>Tangalar 1, 3, 4: 6 so'm — ochko'z <i>3 ta</i>, optimal <i>2 ta</i></li></ol>` },
    { h: "Kasr ryukzak", b: `<p>Buyumni bo'laklash mumkin bo'lsa — ochko'z usul to'g'ri: <b>qiymat/og'irlik</b> nisbati bo'yicha kamayish tartibida olamiz.</p><div class="trap">Bo'laklash mumkin bo'lmasa (0/1 ryukzak) — faqat DP.</div>`, lv: 2 }
  ]);
  add("dp", [
    { h: "Mashq: DP jadvali", b: `<p>Zinapoya (1 yoki 2 qadam) uchun jadvalni to'ldiring:</p><table><tr><th>n</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td></tr><tr><th>f</th><td>1</td><td>1</td><td>2</td><td>3</td><td>5</td><td>?</td><td>?</td></tr></table><p><i>Javob: 8, 13.</i></p>`, mx: 2 }
  ]);
  add("bits", [
    { h: "Mashq: bitlar", b: `<ol><li>13 &amp; 7 = <i>5</i></li><li>13 | 2 = <i>15</i></li><li>1 &lt;&lt; 10 = <i>1024</i></li><li>bin(37).count("1") = <i>3</i></li></ol>` }
  ]);

  /* ========== QO'SHIMCHA GENERATORLAR ========== */
  gen("bases", [
    L => { const a = R(5, 31), b = R(5, 31), s = a + b, A = toB(a, 2), Bb = toB(b, 2), S = toB(s, 2);
      return mk(`${A}₂ + ${Bb}₂ = ?₂`, S, wrongs(S, [toB(s + 1, 2), toB(s - 1, 2), toB(a | b, 2), toB(a ^ b, 2)]), `${a} + ${b} = ${s} = ${S}₂.`); },
    L => { const n = R(2, 8); return mk(`n = ${n} bitli ikkilik sonlarning eng kattasi o'nlikda nechaga teng?`, 2 ** n - 1, wrongs(2 ** n - 1, [2 ** n, 2 ** (n - 1), n * 2]), `${"1".repeat(n)}₂ = 2^${n} − 1 = ${2 ** n - 1}.`); },
    L => L < 3 ? null : (() => { const n = R(3, 6), ans = n * 2 ** (n - 1); return mk(`0 dan ${2 ** n - 1} gacha barcha sonlarning ikkilik yozuvlarida jami nechta birlik bor?`, ans, wrongs(ans, [2 ** n, ans / 2, n * 2 ** n]), `Har bir ${n} razryadda yarmi 1: ${n} · 2^${n - 1} = ${ans}.`); })()
  ]);
  gen("infoq", [
    L => { const f = pick([8000, 16000, 22050, 44100]), b = pick([8, 16]), ch = pick([1, 2]), t = pick([1, 2, 4, 8]), by = f * b / 8 * ch * t;
      return mk(`Ovoz: ${f} Gs, ${b} bit, ${ch === 1 ? "mono" : "stereo"}, ${t} soniya. Fayl hajmi necha bayt?`, by, wrongs(by, [by * 8, by / ch, by * 2]), `${f} · ${b} · ${ch} · ${t} = ${by * 8} bit = ${by} bayt.`); },
    L => { const s = pick(["AAAABBBCCD", "WWWWWWBBBW", "AAAAAAAAAB", "XXYYYYZZZZ"]); let out = "", i = 0; while (i < s.length) { let j = i; while (s[j] === s[i]) j++; out += (j - i) + s[i]; i = j; }
      return mk(`"${s}" satrini RLE usulida siqsak, natija qanday?`, out, wrongs(out, [out.replace(/\d/g, d => +d + 1), s.length + "", out.split("").reverse().join("")]), "Ketma-ket takrorlanuvchi belgilar: soni + belgi."); }
  ]);
  gen("logic", [
    L => L < 3 ? null : (() => { const n = R(3, 7); return mk(`(x₁ → x₂) VA (x₂ → x₃) VA … VA (x${n - 1} → x${n}) = 1 tenglamaning nechta yechimi bor?`, n + 1, wrongs(n + 1, [2 ** n, n, 2 * n]), `Bir marta 1 bo'lgach, keyingilar ham 1: 00…0, 00…01, …, 11…1 — jami ${n} + 1 ta.`); })(),
    L => { const t = pick([["A YOKI (A VA B)", "A"], ["A VA (A YOKI B)", "A"], ["EMAS (EMAS A)", "A"], ["A YOKI EMAS A", "1"], ["A VA EMAS A", "0"]]);
      return mk(`"${t[0]}" ifodasini soddalashtiring.`, t[1], ["A", "B", "1", "0", "A VA B", "EMAS A"].filter(x => x !== t[1]).slice(0, 3), "Mantiq algebrasi qonunlari: yutilish, ikki inkor, ziddiyat, uchinchisi istisno."); }
  ]);
  gen("puzzle", [
    L => { const n = R(5, 12), s = n * (n + 1) / 2; return mk(`Doskada 1 dan ${n} gacha sonlar. Har safar ikkita sonni o'chirib, ularning ayirmasi yoziladi. Oxirida qolgan son juftmi yoki toqmi?`, s % 2 ? "Toq" : "Juft", [s % 2 ? "Juft" : "Toq", "Aniqlab bo'lmaydi", "Har doim 0"], `Yig'indining juftligi o'zgarmaydi (invariant). 1 + … + ${n} = ${s} — ${s % 2 ? "toq" : "juft"}.`); },
    L => { const a = R(2, 6), b = R(2, 6); return mk(`${a}×${b} shokolad plitkasini 1×1 bo'laklarga sindirish uchun eng kamida nechta sindirish kerak? (Bir safarda bitta bo'lak sindiriladi)`, a * b - 1, wrongs(a * b - 1, [a + b - 2, a * b, (a - 1) * (b - 1)]), `Har sindirish bo'laklarni 1 taga ko'paytiradi: 1 → ${a * b}, ya'ni ${a * b - 1} ta.`); }
  ]);
  gen("algo", [
    L => { const n = R(2, 9) * 10 + R(1, 9); let a = n, k = 0; while (a !== 1) { a = a % 2 ? a - 1 : a / 2; k++; }
      return mk(`Buyruqlar: "1 ayir" va "2 ga bo'l" (faqat juft sonni). ${n} ni 1 ga aylantirish uchun eng kamida nechta buyruq kerak?`, k, wrongs(k, [k + 1, k - 1, toB(n, 2).length]), `Toq bo'lsa 1 ayiramiz, juft bo'lsa ikkiga bo'lamiz: ${k} ta. (Ikkilikda: uzunlik − 1 + birlar − 1.)`); }
  ]);
  gen("graph", [
    L => { const n = R(4, 12); return mk(`${n} burchakli qavariq ko'pburchakda nechta diagonal bor?`, n * (n - 3) / 2, wrongs(n * (n - 3) / 2, [n * (n - 1) / 2, n * (n - 3), n - 3]), `Har uchdan n − 3 diagonal, har biri ikki marta sanaladi: ${n}·${n - 3}/2.`); },
    L => L < 2 ? null : (() => { const c = R(2, 7); return mk(`Graf ${c} ta bog'lanmagan qismdan (komponentdan) iborat. Hammasini bog'lash uchun eng kamida nechta yangi qirra kerak?`, c - 1, wrongs(c - 1, [c, c + 1, c * (c - 1) / 2]), `Har yangi qirra komponentlarni ko'pi bilan 1 taga kamaytiradi: ${c} − 1.`); })(),
    L => L < 3 ? null : (() => { const d = [...Array(6)].map(() => R(1, 4)); const odd = d.filter(x => x % 2).length; if (odd % 2) d[0]++; const o2 = d.filter(x => x % 2).length;
      return mk(`Bog'langan grafda uchlar darajalari: ${d.join(", ")}. Har bir qirradan aynan bir marta o'tadigan yo'l (Eyler yo'li) bormi?`, o2 <= 2 ? "Ha" : "Yo'q", [o2 <= 2 ? "Yo'q" : "Ha", "Faqat sikl bo'lsa", "Aniqlab bo'lmaydi"], `Toq darajali uchlar soni: ${o2}. Eyler yo'li uchun 0 yoki 2 bo'lishi kerak.`); })()
  ]);
  gen("comb", [
    L => { const n = R(3, 4); const ans = 10 ** n - 9 ** n; return mk(`${n} xonali raqamli kodlar (0000 kabi boshidagi nol mumkin) ichida kamida bitta 7 raqami bo'lganlari nechta?`, ans, wrongs(ans, [10 ** n - 9, 9 ** n, n * 10 ** (n - 1)]), `Hammasi 10^${n}, 7 siz 9^${n}: ${10 ** n} − ${9 ** n} = ${ans}.`); },
    L => L < 2 ? null : (() => { const n = R(4, 7), k = R(1, n - 2), ans = C(n, k) * 2 ** (n - k); return mk(`A, B, C harflaridan ${n} harfli nechta so'z bor, unda A aynan ${k} marta?`, ans, wrongs(ans, [C(n, k), 3 ** n, C(n, k) * 2 ** k]), `A o'rinlari C(${n}, ${k}) = ${C(n, k)}, qolganlari 2^${n - k}: ${ans}.`); })(),
    L => { const n = R(4, 16); return mk(`Olimpiya tizimidagi turnirda ${n} ishtirokchi (yutqazgan chiqib ketadi). G'olibni aniqlash uchun nechta o'yin kerak?`, n - 1, wrongs(n - 1, [n, n * (n - 1) / 2, Math.ceil(Math.log2(n))]), `Har o'yinda bitta odam chiqadi, ${n - 1} kishi chiqishi kerak.`); }
  ]);
  gen("py", [
    L => { const a = R(10, 99); const t = a % 15 === 0 ? "FizzBuzz" : a % 3 === 0 ? "Fizz" : a % 5 === 0 ? "Buzz" : String(a);
      return mk("Ekranga nima chiqadi?", t, ["FizzBuzz", "Fizz", "Buzz", String(a)].filter(x => x !== t).slice(0, 3), `${a} % 3 = ${a % 3}, ${a} % 5 = ${a % 5}.`, `x = ${a}\nif x % 3 == 0 and x % 5 == 0:\n    print("FizzBuzz")\nelif x % 3 == 0:\n    print("Fizz")\nelif x % 5 == 0:\n    print("Buzz")\nelse:\n    print(x)`); },
    L => L < 2 ? null : (() => { const s = pick(["olimpiada", "informatika", "matematika", "dasturlash"]), c = pick([...new Set(s)]), cnt = s.split(c).length - 1;
      return mk("Ekranga nima chiqadi?", `${cnt} ${new Set(s).size}`, wrongs(`${cnt} ${new Set(s).size}`, [`${cnt} ${s.length}`, `${cnt + 1} ${new Set(s).size}`, `${new Set(s).size} ${cnt}`]), `"${c}" ${cnt} marta; xil harflar soni ${new Set(s).size}.`, `s = "${s}"\nd = {}\nfor c in s:\n    d[c] = d.get(c, 0) + 1\nprint(d["${c}"], len(d))`); })(),
    L => L < 3 ? null : (() => { const n = R(3, 6); const m = [...Array(n)].map((_, i) => i * i).filter(x => x % 2); const ans = "[" + m.join(", ") + "]";
      return mk("Ekranga nima chiqadi?", ans, wrongs(ans, ["[" + [...Array(n)].map((_, i) => i * i).join(", ") + "]", "[" + [...Array(n)].map((_, i) => i).filter(x => x % 2).join(", ") + "]", "[" + [...Array(n)].map((_, i) => i * i).filter(x => x % 2 === 0).join(", ") + "]"]), "Toq i lar kvadratlari ro'yxati.", `print([x * x for x in range(${n}) if x % 2])`); })()
  ]);
  gen("str", [
    L => { const w = pick(["ABC", "XYZ", "KOD", "PYTHON", "SINF"]), k = R(1, 5), out = w.split("").map(c => String.fromCharCode((c.charCodeAt(0) - 65 + k) % 26 + 65)).join("");
      return mk("Ekranga nima chiqadi?", out, wrongs(out, [w, w.split("").map(c => String.fromCharCode((c.charCodeAt(0) - 65 - k + 26) % 26 + 65)).join(""), out.split("").reverse().join("")]), `Har harf ${k} ta oldinga suriladi (Sezar shifri).`, `s = "${w}"\nprint("".join(chr((ord(c) - 65 + ${k}) % 26 + 65) for c in s))`); },
    L => { const ws = shuffle(["olma", "nok", "uzum", "anor", "behi", "o'rik"]).slice(0, 4), t = pick(["len", "max"]); const ans = t === "len" ? ws.length : ws.slice().sort().pop();
      return mk("Ekranga nima chiqadi?", ans, t === "len" ? wrongs(ans, [ws.join(" ").length, 1, ws.length + 1]) : ws.filter(x => x !== ans).slice(0, 3), t === "len" ? "split() so'zlar ro'yxatini qaytaradi." : "max() satrlarni alifbo bo'yicha solishtiradi.", `s = "${ws.join(" ")}"\nprint(${t}(s.split()))`); },
    L => L < 2 ? null : (() => { const w = pick(["abca", "racecar", "abcba", "abcd", "aabb", "kayak", "banana"]); const n = w.length, r = w.split("").reverse().join("");
      const f = [...Array(n + 1)].map(() => Array(n + 1).fill(0)); for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) f[i][j] = w[i - 1] === r[j - 1] ? f[i - 1][j - 1] + 1 : Math.max(f[i - 1][j], f[i][j - 1]);
      const ans = n - f[n][n]; return mk(`"${w}" satridan eng kamida nechta harfni o'chirsak, u palindrom bo'ladi?`, ans, wrongs(ans, [ans + 1, n - 1, Math.floor(n / 2)]), `Eng uzun palindromik qism ketma-ketlik ${f[n][n]} → ${n} − ${f[n][n]} = ${ans}.`); })()
  ]);
  gen("rec", [
    L => { const n = R(4, 9); let s = 0; for (let k = 1; k <= n; k++) s += k % 3; return mk("Ekranga nima chiqadi?", s, wrongs(s, [s + 1, n, n % 3]), `f(n) = f(n−1) + n % 3 → ${[...Array(n)].map((_, i) => (i + 1) % 3).join(" + ")} = ${s}.`, `def f(n):\n    if n == 0:\n        return 0\n    return f(n - 1) + n % 3\nprint(f(${n}))`); },
    L => L < 2 ? null : (() => { const n = R(3, 7); const F = [1], G = [1]; for (let i = 1; i <= n; i++) { F[i] = G[i - 1] + 1; G[i] = F[i - 1] * 2; }
      return mk(`F(0) = G(0) = 1, F(n) = G(n−1) + 1, G(n) = 2·F(n−1). F(${n}) = ?`, F[n], wrongs(F[n], [G[n], F[n] + 1, F[n - 1]]), `Jadval: ${[...Array(n + 1)].map((_, i) => `F${i}=${F[i]}, G${i}=${G[i]}`).join("; ")}.`); })()
  ]);
  gen("sort", [
    L => { const a = shuffle([...Array(5)].map(() => R(1, 30))), b = a.slice(); for (let i = 1; i < 3; i++) { const x = b[i]; let j = i - 1; while (j >= 0 && b[j] > x) { b[j + 1] = b[j]; j--; } b[j + 1] = x; }
      return mk(`[${a.join(", ")}] massivida qo'yish (insertion) saralashining 2 qadamidan keyin (i = 1 va i = 2) massiv qanday?`, b.join(", "), wrongs(b.join(", "), [a.slice().sort((x, y) => x - y).join(", "), a.join(", "), (() => { const c = b.slice(); [c[3], c[4]] = [c[4], c[3]]; return c.join(", "); })(), (() => { const c = b.slice(); [c[0], c[1]] = [c[1], c[0]]; return c.join(", "); })()]), "Har qadamda a[i] chapdagi saralangan qismga o'z joyiga suriladi."); },
    L => L < 2 ? null : (() => { const ws = shuffle(["nok", "olma", "anor", "uzum", "behi", "gilos"]).slice(0, 4), s = ws.slice().sort((x, y) => x.length - y.length || (x < y ? -1 : 1));
      return mk(`sorted(a, key=lambda s: (len(s), s)) natijasi qanday? a = [${ws.map(x => '"' + x + '"').join(", ")}]`, s.join(", "), wrongs(s.join(", "), [ws.slice().sort().join(", "), s.slice().reverse().join(", "), ws.join(", ")]), "Avval uzunlik, teng bo'lsa alifbo bo'yicha."); })()
  ]);
  gen("search", [
    L => L < 2 ? null : (() => { const a = [...new Set([...Array(9)].map(() => R(1, 20)))].sort((x, y) => x - y); const s = a[R(0, a.length - 1)] + a[R(0, a.length - 1)]; let c = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === s) c++;
      return mk(`[${a.join(", ")}] massivida yig'indisi ${s} ga teng nechta juftlik (i < j) bor?`, c, wrongs(c, [c + 1, c - 1 < 0 ? 3 : c - 1, c * 2]), "Ikki ko'rsatkich: chap va o'ng uchlardan yuramiz, yig'indi katta bo'lsa o'ngni, kichik bo'lsa chapni suramiz."); })(),
    L => { const a = [...Array(8)].map(() => R(1, 9)).sort((x, y) => x - y), x = pick(a); const l = a.indexOf(x), r = a.lastIndexOf(x);
      return mk(`a = [${a.join(", ")}]. bisect_right(a, ${x}) − bisect_left(a, ${x}) = ?`, r - l + 1, wrongs(r - l + 1, [r - l, l, r + 1]), `Bu ${x} soni massivda necha marta uchrashini beradi: ${r - l + 1}.`); }
  ]);
  gen("num", [
    L => { const n = pick([12, 18, 24, 36, 48, 60, 72, 90, 100, 120, 144, 180, 360]); const f = {}; let m = n; for (let d = 2; m > 1; d++) while (m % d === 0) { f[d] = (f[d] || 0) + 1; m /= d; }
      const s = Object.entries(f).map(([p, e]) => e > 1 ? p + "^" + e : p).join(" · ");
      return mk(`${n} sonining tub ko'paytuvchilarga yoyilmasi qanday?`, s, wrongs(s, [Object.keys(f).join(" · "), Object.entries(f).map(([p, e]) => e > 1 ? p + "^" + (e + 1) : p).join(" · "), Object.entries(f).map(([p, e]) => e > 1 ? p + "^" + (e - 1) : p + "^2").join(" · ")]), `${n} ni 2, 3, 5, … ga ketma-ket bo'lamiz.`); },
    L => L < 2 ? null : (() => { const n = R(20, 200); let z = 0, p = 5; while (p <= n) { z += Math.floor(n / p); p *= 5; }
      return mk(`${n}! soni nechta nol bilan tugaydi?`, z, wrongs(z, [Math.floor(n / 5), Math.floor(n / 10), z + 1]), `5 ko'paytuvchilar soni: ⌊${n}/5⌋ + ⌊${n}/25⌋${n >= 125 ? ` + ⌊${n}/125⌋` : ""} = ${z}.`); })()
  ]);
  gen("cx", [
    L => { const n = pick([8, 16, 32, 64, 128]); let c = 0; for (let i = 0; i < n; i++) for (let j = 1; j < n; j *= 2) c++;
      return mk(`n = ${n} da ichki buyruq necha marta bajariladi?`, c, wrongs(c, [n * n, n, c + n]), `Tashqi ${n} marta, ichki log₂ ${n} = ${Math.log2(n)} marta: ${c}.`, `for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2   # shu qator`); }
  ]);
  gen("greedy", [
    L => { const w = [...Array(6)].map(() => R(30, 90)).sort((a, b) => a - b), W = 100; let l = 0, r = 5, c = 0; while (l <= r) { if (w[l] + w[r] <= W) l++; r--; c++; }
      return mk(`Qayiqqa ko'pi bilan 2 kishi va jami ≤ ${W} kg sig'adi. Vaznlar: ${shuffle(w).join(", ")}. Eng kamida nechta qayiq kerak?`, c, wrongs(c, [6, 3, c - 1, c + 1]), "Saralab, eng og'irini eng yengili bilan juftlashga urinamiz."); }
  ]);
  gen("ds", [
    L => { const a = [...Array(6)].map(() => R(1, 9)); const ans = a.map((x, i) => { for (let j = i + 1; j < a.length; j++) if (a[j] > x) return a[j]; return -1; }).join(" ");
      return mk(`[${a.join(", ")}] uchun har elementning o'ngidagi birinchi kattaroq element (yo'q bo'lsa −1) qanday?`, ans, wrongs(ans, [a.map(() => -1).join(" "), ans.split(" ").reverse().join(" "), a.map((x, i) => Math.max(-1, ...a.slice(i + 1))).join(" ")]), "Monoton stek bilan O(n) da topiladi."); },
    L => L < 2 ? null : (() => { const a = [...Array(5)].map(() => R(1, 9)); const h = a.slice().sort((x, y) => x - y); const ans = h.slice(0, 2).join(", ");
      return mk(`heapq: a = [${a.join(", ")}]; heapify(a); ikki marta heappop(a) qanday qiymatlar qaytaradi?`, ans, wrongs(ans, [a.slice(0, 2).join(", "), h.slice(-2).reverse().join(", "), [h[0], h[2]].join(", "), [h[1], h[0]].join(", "), [h[0], h[1] + 1].join(", "), [h[0] + 1, h[1]].join(", ")]), "Min-uyum har doim eng kichigini beradi."); })()
  ]);
  gen("dp", [
    L => { const c = [...Array(6)].map(() => pick([1, 1, 2, 5, 10, 50])); const f = [c[0], c[1]]; for (let i = 2; i < 6; i++) f[i] = c[i] + Math.min(f[i - 1], f[i - 2]); const ans = Math.min(f[4], f[5]);
      return mk(`Pog'onalar narxi: ${c.join(", ")}. Yerdan boshlab 1 yoki 2 pog'ona sakrab, tepaga (oxirgi pog'onadan keyin) chiqish eng arzon narxi?`, ans, wrongs(ans, [sum(c), ans + 1, Math.min(...c) * 3]), "f[i] = c[i] + min(f[i−1], f[i−2]); javob min(f[n−1], f[n−2])."); },
    L => L < 2 ? null : (() => { const D = pick([[1, 2, 5], [1, 3, 4], [2, 3, 5]]), S = R(6, 12); const f = Array(S + 1).fill(0); f[0] = 1; for (const d of D) for (let x = d; x <= S; x++) f[x] += f[x - d];
      return f[S] < 1 ? null : mk(`Tangalar ${D.join(", ")} (cheksiz). ${S} so'mni nechta xil usulda yig'ish mumkin (tartib muhim emas)?`, f[S], wrongs(f[S], [f[S] + 1, f[S] * 2, S]), "f[x] += f[x − d], tashqi sikl tangalar bo'yicha."); })()
  ]);
  gen("bits", [
    L => { const n = R(1, 30), g = n ^ (n >> 1); return mk(`Grey kodi: ${n} ^ (${n} >> 1) = ?`, g, wrongs(g, [n >> 1, n ^ 1, g + 1]), `${toB(n, 2)} XOR ${toB(n >> 1, 2)} = ${toB(g, 2)} = ${g}.`); },
    L => { const n = R(5, 40); let x = 0; for (let i = 1; i <= n; i++) x ^= i; return mk(`1 ^ 2 ^ 3 ^ … ^ ${n} = ?`, x, wrongs(x, [n, 0, x + 1, n * (n + 1) / 2]), `Davr 4: n mod 4 = 0 → n, 1 → 1, 2 → n+1, 3 → 0. ${n} mod 4 = ${n % 4} → ${x}.`); }
  ]);
  gen("net", [
    L => L < 2 ? null : (() => { const o = R(10, 250), m = pick([128, 192, 224, 240]), ans = `192.168.5.${o & m}`;
      return mk(`IP 192.168.5.${o}, maska 255.255.255.${m}. Tarmoq manzili qanday?`, ans, wrongs(ans, [`192.168.5.${o}`, `192.168.5.${m}`, `192.168.5.${(o & m) + 1}`, "192.168.5.0"]), `${o} AND ${m} = ${toB(o, 2).padStart(8, "0")} AND ${toB(m, 2)} = ${o & m}.`); })(),
    L => { const t = pick([["WHERE", "shart bo'yicha yozuvlarni tanlash"], ["ORDER BY", "saralash"], ["SELECT", "maydonlarni tanlash"], ["COUNT(*)", "yozuvlar sonini hisoblash"]]);
      return mk(`SQL so'rovida "${t[0]}" nima vazifani bajaradi?`, t[1], ["shart bo'yicha yozuvlarni tanlash", "saralash", "maydonlarni tanlash", "yozuvlar sonini hisoblash", "jadvalni o'chirish"].filter(x => x !== t[1]).slice(0, 3), `${t[0]} — ${t[1]}.`); }
  ]);
  gen("olymp", [
    L => { const n = R(4, 12), m = R(4, 12); return mk(`${n}×${m} qog'ozni 1×1 kataklarga qirqish uchun eng kamida nechta qirqim kerak (bo'laklarni ustma-ust qo'yish mumkin emas)?`, n * m - 1, wrongs(n * m - 1, [n + m - 2, n * m, (n - 1) * (m - 1)]), `Har qirqim bo'laklar sonini 1 taga oshiradi: ${n * m} − 1.`); },
    L => { const d = R(2, 9) * 10, s = pick([2, 4, 5, 10]); return mk(`${d} m uzunlikdagi to'g'ri panjarada har ${s} m da ustun bor (ikki uchida ham). Nechta ustun?`, d / s + 1, wrongs(d / s + 1, [d / s, d / s + 2, d / s - 1]), `Oraliqlar ${d / s} ta, ustunlar bittaga ko'p: ${d / s + 1}.`); },
    L => L < 2 ? null : (() => { const n = R(5, 30); const k = n % 3 === 0 ? "Ikkinchi" : "Birinchi"; return mk(`Uyumda ${n} tosh. Navbat bilan 1 yoki 2 tosh olinadi; oxirgi toshni olgan yutadi. To'g'ri o'ynalsa kim yutadi?`, k, [k === "Birinchi" ? "Ikkinchi" : "Birinchi", "Durang", "Tosh soniga bog'liq emas"], `3 ga karrali holatlar yutqazuvchi. ${n} mod 3 = ${n % 3} → ${k.toLowerCase()} o'yinchi yutadi.`); })()
  ]);
})();
