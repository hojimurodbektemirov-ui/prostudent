/* Office bo'limi: Excel, 22–42-darslar (office-excel.js davomi). */
{
const M = KM.md, Q = (q, a, w, why) => [q, [a].concat(w), 0, why || ''];
const { eq, F, allF } = KM.excelHelpers;
const X = KM.tracks.find(t => t.n === 'excel');
const NAMES = ['Aliyev Bobur', 'Karimova Laylo', 'Saidov Jasur', 'Rahimova Malika', 'Toshev Sardor', 'Nazarova Dilnoza', 'Umarov Aziz', 'Yusupova Zarina', 'Ergashev Nodir', 'Qodirova Sevara'];
X.lessons.push(
{
  t: `СЧЁТЕСЛИ: shart bo'yicha sanash`, min: 30,
  key: `=СЧЁТЕСЛИ(oraliq; shart) shartga mos kataklarni sanaydi. Shart qo'shtirnoqda: "7-A", ">=4", "A*".`,
  theory: M(`**СЧЁТЕСЛИ** (COUNTIF) shartga mos kataklarni sanaydi:

**=СЧЁТЕСЛИ(диапазон; критерий)**

| Shart (критерий) | Ma'nosi |
| "7-A" | aynan 7-A ga teng |
| 5 | 5 ga teng |
| ">=4" | 4 va undan katta |
| "<>5" | 5 ga teng emas |
| "A*" | A harfi bilan boshlanadi (* istalgan belgilar) |
| "*ov" | «ov» bilan tugaydi |

**Taqqoslash belgili shart qo'shtirnoq ichida** yoziladi: ">=4".

Shart katakdan olinishi ham mumkin:
- =СЧЁТЕСЛИ(B2:B11;F1): F1 dagi qiymatga teng.
- =СЧЁТЕСЛИ(C2:C11;">="&F2): F2 dan katta yoki teng. Bu yerda **&** belgisi matnni birlashtiradi.

> Katta-kichik harf farqlanmaydi: "7-a" ham "7-A" ni topadi.`),
  quiz: [
    Q(`5 baholar sonini topish formulasi?`, `=СЧЁТЕСЛИ(C2:C11;5)`, [`=СЧЁТ(C2:C11;5)`, `=СУММЕСЛИ(C2:C11;5)`, `=СЧЁТЕСЛИ(5;C2:C11)`]),
    Q(`4 va undan yuqori baholar sharti?`, `">=4"`, [`>=4 (qo'shtirnoqsiz)`, `"=>4"`, `">4"`]),
    Q(`"A*" sharti nimani topadi?`, `A bilan boshlanadigan matnlarni`, [`Faqat «A*» yozuvining o'zini`, `A bilan tugaydigan matnlarni`, `Ichida yulduzcha bor kataklarni`]),
    Q(`СЧЁТЕСЛИ nechta argumentga ega?`, `2: oraliq va shart`, [`1: faqat oraliq`, `3: oraliq, shart, natija`, `2: shart va natija`]),
    Q(`F2 dagi sondan katta qiymatlarni sanash?`, `=СЧЁТЕСЛИ(C2:C11;">"&F2)`, [`=СЧЁТЕСЛИ(C2:C11;">F2")`, `=СЧЁТЕСЛИ(C2:C11;>F2)`, `=СЧЁТ(C2:C11>F2)`]),
    Q(`"<>5" nimani bildiradi?`, `5 ga teng emas`, [`5 dan kichik`, `5 dan katta`, `5 yoki undan katta`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, E: 190 },
    task: `<p>Ikki sinf o'quvchilarining choraklik baholari. F ustuniga СЧЁТЕСЛИ formulalarini yozing.</p>`,
    grid: [['O\'quvchi', 'Sinf', 'Baho', '', 'Savol', 'Javob'], [NAMES[0], '7-A', 5, '', '7-A sinfida nechta o\'quvchi?'], [NAMES[1], '7-B', 5, '', '«5» baholar soni'], [NAMES[2], '7-A', 3, '', '4 va undan yuqori baholar'], [NAMES[3], '7-A', 4, '', 'Familiyasi «-ova» bilan tugaydiganlar'], [NAMES[4], '7-B', 4], [NAMES[5], '7-B', 5], [NAMES[6], '7-A', 2], [NAMES[7], '7-B', 4], [NAMES[8], '7-A', 5], [NAMES[9], '7-B', 3]],
    fmt: { 'E2:E5': { b: 1 } },
    checks: [
      ['<code>F2</code>: 7-A sinfidagilar soni → 5', s => F(s, 'F2', 'СЧЁТЕСЛИ') && s.n('F2') === 5],
      ['<code>F3</code>: «5» baholar soni → 4', s => F(s, 'F3', 'СЧЁТЕСЛИ') && s.n('F3') === 4],
      ['<code>F4</code>: 4 va undan yuqori (">=4") → 7', s => F(s, 'F4', 'СЧЁТЕСЛИ') && s.n('F4') === 7],
      ['<code>F5</code>: <code>"*ova *"</code> shabloni bilan → 5', s => F(s, 'F5', 'СЧЁТЕСЛИ') && s.n('F5') === 5]
    ],
    sol: { F2: '=СЧЁТЕСЛИ(B2:B11;"7-A")', F3: '=СЧЁТЕСЛИ(C2:C11;5)', F4: '=СЧЁТЕСЛИ(C2:C11;">=4")', F5: '=СЧЁТЕСЛИ(A2:A11;"*ova *")' },
    tip: `Familiya va ism orasida bo'sh joy bor: «Aliyev Bobur». Shuning uchun «ova» dan keyin bo'sh joy va yana yulduzcha: <code>"*ova *"</code>. Shu shablon «Karimova Laylo» kabilarni topadi.` }
},
{
  t: `СУММЕСЛИ va СРЗНАЧЕСЛИ`, min: 30,
  key: `=СУММЕСЛИ(shart_oralig'i; shart; yig'indi_oralig'i) faqat shartga mos qatorlarning sonlarini qo'shadi. СРЗНАЧЕСЛИ shu tarzda o'rtacha oladi.`,
  theory: M(`**СУММЕСЛИ** (SUMIF): shartga mos qatorlardagi sonlarni qo'shadi.

**=СУММЕСЛИ(диапазон; критерий; диапазон_суммирования)**
- birinchi oraliq: **shart qayerda tekshiriladi** (masalan kategoriya ustuni);
- shart: masalan "Meva";
- uchinchi oraliq: **nima qo'shiladi** (masalan summa ustuni).

**Misol:** =СУММЕСЛИ(B2:B10;"Meva";C2:C10): mevalardan tushgan jami pul.

Agar uchinchi argument bo'lmasa, birinchi oraliqning o'zi qo'shiladi: =СУММЕСЛИ(C2:C10;">100000"): 100 000 dan katta summalar yig'indisi.

**СРЗНАЧЕСЛИ** (AVERAGEIF) xuddi shunday, lekin o'rtacha oladi:
=СРЗНАЧЕСЛИ(B2:B10;"Meva";C2:C10)

**Shartni katakdan olish** qulay: E2 da «Meva» yozilgan bo'lsa,
=СУММЕСЛИ($B$2:$B$10;E2;$C$2:$C$10). Uni pastga torting, E3 dagi «Sabzavot» uchun ham ishlaydi.`),
  quiz: [
    Q(`СУММЕСЛИ ning uchinchi argumenti nima?`, `Qo'shiladigan oraliq`, [`Shart`, `Natija katagi`, `Kataklar soni`]),
    Q(`=СУММЕСЛИ(B2:B10;"Meva";C2:C10) nima qiladi?`, `B ustunida «Meva» bo'lgan qatorlarning C qiymatlarini qo'shadi`, [`C ustunida «Meva» bo'lgan qatorlarning B qiymatlarini qo'shadi`, `B ustunida «Meva» so'zi necha marta uchraganini sanaydi`, `B va C ustunlaridagi barcha sonlarni qo'shib chiqadi`]),
    Q(`Shart bo'yicha o'rtacha funksiyasi?`, `СРЗНАЧЕСЛИ`, [`СРЗНАЧ`, `СУММЕСЛИ`, `СЧЁТЕСЛИ`]),
    Q(`Formulani pastga tortishda oraliqlar qanday yoziladi?`, `$ bilan: $B$2:$B$10`, [`Oddiy: B2:B10`, `Qo'shtirnoqda: "B2:B10"`, `Qavsda: (B2:B10)`]),
    Q(`Uchinchi argument yozilmasa nima qo'shiladi?`, `Birinchi oraliqning o'zi`, [`Shartdagi sonning o'zi`, `Eng oxirgi ustun`, `Butun varaqdagi sonlar`]),
    Q(`Inglizcha SUMIF bizda?`, `СУММЕСЛИ`, [`СУММЕСЛИМН`, `СУММПРОИЗВ`, `ЕСЛИСУММ`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, B: 100, E: 100, F: 110, G: 120 },
    task: `<p>Do'kon savdosi. F ustuni: har bir kategoriya bo'yicha jami summa (СУММЕСЛИ). G ustuni: o'rtacha summa (СРЗНАЧЕСЛИ). Shartni E ustunidan oling va oraliqlarni $ bilan qotiring.</p>`,
    grid: [['Mahsulot', 'Kategoriya', 'Summa', '', 'Kategoriya', 'Jami', 'O\'rtacha'], ['Olma', 'Meva', 84000, '', 'Meva'], ['Kartoshka', 'Sabzavot', 52000, '', 'Sabzavot'], ['Sharbat', 'Ichimlik', 36000, '', 'Ichimlik'], ['Banan', 'Meva', 120000], ['Sabzi', 'Sabzavot', 18000], ['Suv', 'Ichimlik', 12000], ['Uzum', 'Meva', 96000], ['Piyoz', 'Sabzavot', 26000], ['Kola', 'Ichimlik', 30000]],
    checks: [
      ['<code>F2:F4</code>: СУММЕСЛИ', s => allF(s, 'F2:F4', 'СУММЕСЛИ')],
      ['Jami: Meva 300 000, Sabzavot 96 000, Ichimlik 78 000', s => s.n('F2') === 300000 && s.n('F3') === 96000 && s.n('F4') === 78000],
      ['<code>G2:G4</code>: СРЗНАЧЕСЛИ → 100 000; 32 000; 26 000', s => allF(s, 'G2:G4', 'СРЗНАЧЕСЛИ') && s.n('G2') === 100000 && s.n('G3') === 32000 && s.n('G4') === 26000]
    ],
    sol: { 'F2:F4': '=СУММЕСЛИ($B$2:$B$10;E2;$C$2:$C$10)', 'G2:G4': '=СРЗНАЧЕСЛИ($B$2:$B$10;E2;$C$2:$C$10)' } }
},
{
  t: `СЧЁТЕСЛИМН va СУММЕСЛИМН: bir nechta shart`, min: 30,
  key: `«-МН» bilan tugaydigan funksiyalar bir nechta shartni bir vaqtda tekshiradi: =СУММЕСЛИМН(summa; oraliq1; shart1; oraliq2; shart2).`,
  theory: M(`Ikki va undan ko'p shart kerak bo'lsa, **-МН** (ko'plik) funksiyalari ishlatiladi:

**=СЧЁТЕСЛИМН(диапазон1; условие1; диапазон2; условие2; …)**

**=СУММЕСЛИМН(диапазон_суммирования; диапазон1; условие1; диапазон2; условие2; …)**

**Diqqat:** СУММЕСЛИМН da **qo'shiladigan oraliq birinchi** yoziladi, СУММЕСЛИ da esa oxirida edi.

**Misollar** (A: hudud, B: mahsulot, C: soni):
- Toshkentda sotilgan olma soni: =СУММЕСЛИМН(C2:C13;A2:A13;"Toshkent";B2:B13;"Olma")
- Toshkentda 100 tadan ko'p sotilgan savdolar soni: =СЧЁТЕСЛИМН(A2:A13;"Toshkent";C2:C13;">100")

Barcha shartlar **bir vaqtda** bajarilishi kerak (И kabi). Oraliqlar bir xil o'lchamda bo'lishi shart.`),
  quiz: [
    Q(`СУММЕСЛИМН da qo'shiladigan oraliq qayerda yoziladi?`, `Birinchi argumentda`, [`Oxirgi argumentda`, `Ikkinchi argumentda`, `Yozilmaydi`]),
    Q(`«-МН» qo'shimchasi nimani bildiradi?`, `Bir nechta shart`, [`Manfiy sonlar`, `Matnli natija`, `Eng katta qiymat`]),
    Q(`СЧЁТЕСЛИМН da shartlar qanday bog'langan?`, `Hammasi bir vaqtda bajarilishi kerak`, [`Kamida bittasi bajarilsa yetarli`, `Faqat birinchisi hisobga olinadi`, `Hech biri bajarilmasligi kerak`]),
    Q(`Toshkentdagi olma savdolari sonini sanash?`, `=СЧЁТЕСЛИМН(A2:A13;"Toshkent";B2:B13;"Olma")`, [`=СЧЁТЕСЛИ(A2:A13;"Toshkent";B2:B13;"Olma")`, `=СЧЁТЕСЛИМН("Toshkent";A2:A13;"Olma";B2:B13)`, `=СУММЕСЛИ(A2:B13;"Toshkent";"Olma")`]),
    Q(`Oraliqlar o'lchami qanday bo'lishi kerak?`, `Bir xil`, [`Har xil bo'lishi mumkin`, `Faqat bitta ustun`, `Faqat 10 qator`]),
    Q(`Inglizcha SUMIFS bizda?`, `СУММЕСЛИМН`, [`СУММЕСЛИ`, `СУММПРОИЗВ`, `СУММКВ`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 100, F: 250 },
    task: `<p>Hududlar bo'yicha savdo. G ustuniga ko'p shartli formulalar yozing.</p>`,
    grid: [['Hudud', 'Mahsulot', 'Soni', '', '', 'Savol', 'Javob'], ['Toshkent', 'Olma', 120, '', '', 'Toshkentda sotilgan olma (soni)'], ['Samarqand', 'Olma', 80, '', '', 'Samarqandda sotilgan nok (soni)'], ['Toshkent', 'Nok', 60, '', '', 'Toshkentda 100 dan ko\'p savdolar soni'], ['Toshkent', 'Olma', 150, '', '', 'Olma savdolari: 100 dan ko\'p bo\'lganlari soni'], ['Samarqand', 'Nok', 95], ['Buxoro', 'Olma', 70], ['Toshkent', 'Nok', 130], ['Samarqand', 'Olma', 110], ['Buxoro', 'Nok', 40], ['Toshkent', 'Olma', 90], ['Samarqand', 'Nok', 105], ['Buxoro', 'Olma', 125]],
    fmt: { 'F2:F5': { b: 1 } },
    checks: [
      ['<code>G2</code>: СУММЕСЛИМН → 360', s => F(s, 'G2', 'СУММЕСЛИМН') && s.n('G2') === 360],
      ['<code>G3</code>: СУММЕСЛИМН → 200', s => F(s, 'G3', 'СУММЕСЛИМН') && s.n('G3') === 200],
      ['<code>G4</code>: СЧЁТЕСЛИМН → 3', s => F(s, 'G4', 'СЧЁТЕСЛИМН') && s.n('G4') === 3],
      ['<code>G5</code>: СЧЁТЕСЛИМН → 4', s => F(s, 'G5', 'СЧЁТЕСЛИМН') && s.n('G5') === 4]
    ],
    sol: { G2: '=СУММЕСЛИМН(C2:C13;A2:A13;"Toshkent";B2:B13;"Olma")', G3: '=СУММЕСЛИМН(C2:C13;A2:A13;"Samarqand";B2:B13;"Nok")', G4: '=СЧЁТЕСЛИМН(A2:A13;"Toshkent";C2:C13;">100")', G5: '=СЧЁТЕСЛИМН(B2:B13;"Olma";C2:C13;">100")' } }
},
{
  t: `Xatolar va ЕСЛИОШИБКА`, min: 30,
  key: `#ДЕЛ/0! nolga bo'lish, #ИМЯ? noto'g'ri funksiya nomi, #ЗНАЧ! noto'g'ri tur, #Н/Д topilmadi. ЕСЛИОШИБКА xato o'rniga boshqa qiymat chiqaradi.`,
  theory: M(`Formula xato bo'lsa, katakda **xato kodi** chiqadi:

| Xato | Sababi | Misol |
| **#ДЕЛ/0!** | nolga bo'lish | =A1/0 |
| **#ИМЯ?** | funksiya nomi noto'g'ri yoki matn qo'shtirnoqsiz | =СУМ(A1:A5) |
| **#ЗНАЧ!** | matn bilan arifmetika | ="olma"*2 |
| **#Н/Д** | qiymat topilmadi (ВПР) | |
| **#ССЫЛКА!** | o'chirilgan katakka havola | |
| **#ЧИСЛО!** | noto'g'ri son | =КОРЕНЬ(-4) |
| **#####** | xato emas: ustun tor | |

**ЕСЛИОШИБКА** (IFERROR) xato chiqsa, uning o'rniga boshqa narsa yozadi:

**=ЕСЛИОШИБКА(формула; значение_если_ошибка)**

Misol: =ЕСЛИОШИБКА(B2/C2;0). Agar C2 = 0 bo'lsa, #ДЕЛ/0! o'rniga **0** chiqadi.

> Avval xatoning sababini tushuning. ЕСЛИОШИБКА bilan haqiqiy xatoni yashirib qo'ymang!`),
  quiz: [
    Q(`#ДЕЛ/0! nimani bildiradi?`, `Nolga bo'lish`, [`Funksiya nomi xato`, `Ustun tor`, `Qiymat topilmadi`]),
    Q(`=СУМ(A1:A5) qanday xato beradi?`, `#ИМЯ?`, [`#ЗНАЧ!`, `#ДЕЛ/0!`, `#Н/Д`]),
    Q(`##### chiqsa nima qilish kerak?`, `Ustunni kengaytirish`, [`Formulani o'chirish`, `ЕСЛИОШИБКА qo'yish`, `Faylni qayta ochish`]),
    Q(`=ЕСЛИОШИБКА(B2/C2;0) C2 = 0 bo'lsa?`, `0`, [`#ДЕЛ/0!`, `B2`, `Bo'sh`]),
    Q(`="olma"*2 natijasi?`, `#ЗНАЧ!`, [`olmaolma`, `0`, `#ИМЯ?`]),
    Q(`#Н/Д ko'pincha qaysi funksiyada chiqadi?`, `ВПР`, [`СУММ`, `ЕСЛИ`, `ОКРУГЛ`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, D: 120, F: 150 },
    task: `<p>Jadvalda xatolar bor. D ustunida 1 dona narxi = Summa / Soni, lekin ba'zi mahsulot sotilmagan (soni 0). <code>D2</code> ga ЕСЛИОШИБКА bilan formula yozing, xato o'rniga 0 chiqsin. <code>G2</code> dagi formulada funksiya nomi xato yozilgan, uni tuzating.</p>`,
    grid: [['Mahsulot', 'Summa', 'Soni', '1 dona narxi', '', 'Jami summa:', '=СУМ(B2:B7)'], ['Daftar', 15000, 5], ['Ruchka', 0, 0], ['Qalam', 9000, 6], ['Chizg\'ich', 0, 0], ['O\'chirg\'ich', 4000, 2], ['Albom', 24000, 3]],
    fmt: { F1: { b: 1 } },
    checks: [
      ['<code>D2:D7</code>: ЕСЛИОШИБКА bilan bo\'lish', s => allF(s, 'D2:D7', 'ЕСЛИОШИБКА')],
      ['D ustunida xato yo\'q, sotilmaganlarda 0', s => s.all('D2:D7', a => typeof s.v(a) === 'number') && s.n('D3') === 0 && s.n('D2') === 3000 && s.n('D7') === 8000],
      ['<code>G1</code> tuzatildi: =СУММ(B2:B7) → 52 000', s => F(s, 'G1', 'СУММ') && s.n('G1') === 52000]
    ],
    sol: { 'D2:D7': '=ЕСЛИОШИБКА(B2/C2;0)', G1: '=СУММ(B2:B7)' } }
},
{
  t: `Matnni birlashtirish: & va СЦЕПИТЬ`, min: 30,
  key: `& belgisi yoki СЦЕПИТЬ matnlarni birlashtiradi: =A2&" "&B2. ЛЕВСИМВ chapdan, ПРАВСИМВ o'ngdan belgilar oladi, ДЛСТР uzunlikni beradi.`,
  theory: M(`**Birlashtirish** (сцепление):
- **&** belgisi: =A2&" "&B2 → «Bobur Aliyev».
- **СЦЕПИТЬ** funksiyasi: =СЦЕПИТЬ(A2;" ";B2), natija xuddi shunday.

So'zlar orasidagi **bo'sh joyni** qo'shtirnoq ichida qo'shishni unutmang: " ".

**Matndan bir qismini olish:**

| Funksiya | Nima qiladi | Misol | Natija |
| **ЛЕВСИМВ**(matn; n) | chapdan n ta belgi | =ЛЕВСИМВ("Bobur";1) | B |
| **ПРАВСИМВ**(matn; n) | o'ngdan n ta belgi | =ПРАВСИМВ("2026";2) | 26 |
| **ДЛСТР**(matn) | uzunlik (belgilar soni) | =ДЛСТР("Salom") | 5 |

**Misol: qisqa ism** «B. Aliyev»:
=ЛЕВСИМВ(A2;1)&". "&B2

Son bilan matnni ham birlashtirish mumkin: ="Jami: "&B10&" so'm".`),
  quiz: [
    Q(`A2 = «Ali», B2 = «Valiyev». =A2&" "&B2 natijasi?`, `Ali Valiyev`, [`AliValiyev`, `Ali&Valiyev`, `A2 B2`]),
    Q(`=ЛЕВСИМВ("Toshkent";4)?`, `Tosh`, [`kent`, `T`, `8`]),
    Q(`=ДЛСТР("Excel")?`, `5`, [`4`, `6`, `Excel`]),
    Q(`=ПРАВСИМВ("12345";2)?`, `45`, [`12`, `5`, `2`]),
    Q(`Matnlarni birlashtiruvchi funksiya?`, `СЦЕПИТЬ`, [`СОЕДИНИТЬ`, `СУММ`, `ПСТР`]),
    Q(`Bo'sh joy qanday qo'shiladi?`, `" " (qo'shtirnoq ichida bo'sh joy)`, [`_ (pastki chiziq belgisi)`, `&& (ikki marta & belgisi)`, `Avtomatik, & o'zi qo'shadi`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 90, B: 100, C: 150, D: 120, E: 110 },
    task: `<p>C: to'liq ism («Ism Familiya»). D: qisqa ko'rinish «B. Aliyev» (ismning birinchi harfi, nuqta, bo'sh joy, familiya). E: to'liq ismning uzunligi (ДЛСТР).</p>`,
    grid: [['Ism', 'Familiya', 'To\'liq ism', 'Qisqa', 'Uzunligi'], ['Bobur', 'Aliyev'], ['Laylo', 'Karimova'], ['Jasur', 'Saidov'], ['Malika', 'Rahimova'], ['Sardor', 'Toshev']],
    checks: [
      ['<code>C2:C6</code>: & yoki СЦЕПИТЬ bilan «Bobur Aliyev»', s => allF(s, 'C2:C6') && eq(s, 'C2', 'Bobur Aliyev') && eq(s, 'C6', 'Sardor Toshev')],
      ['<code>D2:D6</code>: ЛЕВСИМВ bilan «B. Aliyev»', s => allF(s, 'D2:D6', 'ЛЕВСИМВ') && eq(s, 'D2', 'B. Aliyev') && eq(s, 'D4', 'J. Saidov')],
      ['<code>E2:E6</code>: ДЛСТР bilan uzunlik', s => allF(s, 'E2:E6', 'ДЛСТР') && s.n('E2') === 12 && s.n('E3') === 14]
    ],
    sol: { 'C2:C6': '=A2&" "&B2', 'D2:D6': '=ЛЕВСИМВ(A2;1)&". "&B2', 'E2:E6': '=ДЛСТР(C2)' } }
},
{
  t: `ПРОПИСН, СТРОЧН, ПРОПНАЧ, СЖПРОБЕЛЫ`, min: 25,
  key: `ПРОПИСН hammasini KATTA, СТРОЧН kichik harf qiladi, ПРОПНАЧ har so'zni bosh harf bilan boshlaydi, СЖПРОБЕЛЫ ortiqcha bo'sh joylarni olib tashlaydi.`,
  theory: M(`Ro'yxatlar ko'pincha **tartibsiz** yoziladi: «  aLi   VALIYEV ». Ularni tozalash uchun quyidagi funksiyalar bor:

| Funksiya | Nima qiladi | Natija |
| **ПРОПИСН**("ali") | KATTA harflar | ALI |
| **СТРОЧН**("ALI") | kichik harflar | ali |
| **ПРОПНАЧ**("ali valiyev") | Har So'z Bosh Harfda | Ali Valiyev |
| **СЖПРОБЕЛЫ**("  ali   v ") | ortiqcha bo'sh joylarni olib tashlaydi | ali v |

**Funksiyalarni birlashtirish**:
=ПРОПНАЧ(СЖПРОБЕЛЫ(A2)): avval bo'sh joylarni tozalaydi, keyin bosh harflarni to'g'rilaydi.

Login yasash: =СТРОЧН(B2)&"."&СТРОЧН(A2), natija: valiyev.ali

> Tozalangan natija formula bo'lib qoladi. Kerak bo'lsa nusxa olib, **Вставить → Значения** bilan faqat qiymatlarni qo'yish mumkin.`),
  quiz: [
    Q(`=ПРОПИСН("toshkent")?`, `TOSHKENT`, [`Toshkent`, `toshkent`, `tOSHKENT`]),
    Q(`Har so'zni bosh harf bilan boshlovchi funksiya?`, `ПРОПНАЧ`, [`ПРОПИСН`, `СТРОЧН`, `ЗАГЛАВ`]),
    Q(`Ortiqcha bo'sh joylarni olib tashlovchi?`, `СЖПРОБЕЛЫ`, [`ПОДСТАВИТЬ`, `УДАЛИТЬ`, `ДЛСТР`]),
    Q(`=СТРОЧН("ALI")?`, `ali`, [`ALI`, `Ali`, `3`]),
    Q(`=ПРОПНАЧ(СЖПРОБЕЛЫ("  bobur   aliyev "))?`, `Bobur Aliyev`, [`BOBUR ALIYEV`, `  Bobur   Aliyev `, `bobur aliyev`]),
    Q(`СЖПРОБЕЛЫ so'zlar orasida nechta bo'sh joy qoldiradi?`, `Bitta`, [`Hech qancha`, `Ikkita`, `O'zgartirmaydi`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 180, B: 150, C: 150, D: 150 },
    task: `<p>Ro'yxat tartibsiz yozilgan. B: to'g'ri ko'rinish (ПРОПНАЧ + СЖПРОБЕЛЫ). C: KATTA harflarda (ПРОПИСН + СЖПРОБЕЛЫ). D: login, ya'ni hammasi kichik harf (СТРОЧН + СЖПРОБЕЛЫ).</p>`,
    grid: [['Asl yozuv', 'To\'g\'ri', 'KATTA', 'kichik'], ['  bobur   ALIYEV'], ['LAYLO karimova  '], ['jasur  saidov'], [' MALIKA rahimova'], ['sardor    TOSHEV ']],
    checks: [
      ['<code>B2:B6</code>: ПРОПНАЧ va СЖПРОБЕЛЫ', s => s.all('B2:B6', a => s.uses(a, 'ПРОПНАЧ') && s.uses(a, 'СЖПРОБЕЛЫ'))],
      ['«Bobur Aliyev», «Sardor Toshev» kabi', s => s.v('B2') === 'Bobur Aliyev' && s.v('B6') === 'Sardor Toshev'],
      ['<code>C2:C6</code>: ПРОПИСН → «LAYLO KARIMOVA»', s => allF(s, 'C2:C6', 'ПРОПИСН') && s.v('C3') === 'LAYLO KARIMOVA'],
      ['<code>D2:D6</code>: СТРОЧН → «jasur saidov»', s => allF(s, 'D2:D6', 'СТРОЧН') && s.v('D4') === 'jasur saidov']
    ],
    sol: { 'B2:B6': '=ПРОПНАЧ(СЖПРОБЕЛЫ(A2))', 'C2:C6': '=ПРОПИСН(СЖПРОБЕЛЫ(A2))', 'D2:D6': '=СТРОЧН(СЖПРОБЕЛЫ(A2))' } }
},
{
  t: `ПСТР, НАЙТИ, ПОДСТАВИТЬ`, min: 30,
  key: `ПСТР matn o'rtasidan belgilar oladi, НАЙТИ belgining o'rnini topadi, ПОДСТАВИТЬ bir matnni boshqasiga almashtiradi.`,
  theory: M(`**ПСТР(matn; boshlanish; soni)**: matn o'rtasidan belgilar oladi.
=ПСТР("+998 90 123 45 67";6;2) → **90** (operator kodi).

**НАЙТИ(nima; qayerdan)**: belgi yoki so'z nechanchi o'rinda turganini topadi.
=НАЙТИ("@";"ali@mail.uz") → **4**.

**ПОДСТАВИТЬ(matn; eski; yangi)**: matn ichidagi eski qismni yangisiga almashtiradi.
=ПОДСТАВИТЬ("90 123 45 67";" ";"") → **901234567** (bo'sh joylarni olib tashlaydi).

**Birgalikda ishlatish.** Email'dan login olish (@ gacha bo'lgan qism):

=ЛЕВСИМВ(E2;НАЙТИ("@";E2)-1)

Bu yerda НАЙТИ @ ning o'rnini topadi. Undan 1 ayiramiz va shuncha belgini chapdan olamiz.

> НАЙТИ katta-kichik harfni farqlaydi. Farqlamaydigan varianti **ПОИСК**.`),
  quiz: [
    Q(`=ПСТР("Toshkent";2;3)?`, `osh`, [`Tos`, `ken`, `osk`]),
    Q(`=НАЙТИ("k";"Toshkent")?`, `5`, [`4`, `6`, `1`]),
    Q(`=ПОДСТАВИТЬ("a-b-c";"-";"/")?`, `a/b/c`, [`a-b/c`, `abc`, `a/b-c`]),
    Q(`Email'dan @ gacha qismni olish?`, `=ЛЕВСИМВ(E2;НАЙТИ("@";E2)-1)`, [`=ПРАВСИМВ(E2;НАЙТИ("@";E2)-1)`, `=ЛЕВСИМВ(E2;НАЙТИ("@";E2))`, `=ПСТР(E2;"@";1)`]),
    Q(`Bo'sh joylarni butunlay olib tashlash?`, `=ПОДСТАВИТЬ(A2;" ";"")`, [`=СЖПРОБЕЛЫ(A2)`, `=ДЛСТР(A2)`, `=ПСТР(A2;" ")`]),
    Q(`Harf kattaligini farqlamaydigan qidiruv funksiyasi?`, `ПОИСК`, [`НАЙТИ`, `ПСТР`, `ВПР`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 160, B: 90, C: 130, D: 150, E: 110 },
    task: `<p>B: operator kodi (ПСТР, 6-belgidan 2 ta). C: bo'sh joysiz raqam (ПОДСТАВИТЬ). E: email'dan login, ya'ni @ gacha bo'lgan qism (ЛЕВСИМВ + НАЙТИ).</p>`,
    grid: [['Telefon', 'Kod', 'Bo\'sh joysiz', 'Email', 'Login'], ['+998 90 123 45 67', '', '', 'bobur@mail.uz'], ['+998 93 555 12 34', '', '', 'laylo.k@gmail.com'], ['+998 97 700 00 11', '', '', 'jasur2012@inbox.uz'], ['+998 88 432 10 98', '', '', 'malika@zis.uz']],
    checks: [
      ['<code>B2:B5</code>: ПСТР bilan kod (90, 93, 97, 88)', s => allF(s, 'B2:B5', 'ПСТР') && String(s.v('B2')) === '90' && String(s.v('B5')) === '88'],
      ['<code>C2:C5</code>: ПОДСТАВИТЬ bilan «+998901234567»', s => allF(s, 'C2:C5', 'ПОДСТАВИТЬ') && s.v('C2') === '+998901234567'],
      ['<code>E2:E5</code>: ЛЕВСИМВ + НАЙТИ bilan login', s => s.all('E2:E5', a => s.uses(a, 'ЛЕВСИМВ') && s.uses(a, 'НАЙТИ')) && s.v('E2') === 'bobur' && s.v('E3') === 'laylo.k' && s.v('E4') === 'jasur2012']
    ],
    sol: { 'B2:B5': '=ПСТР(A2;6;2)', 'C2:C5': '=ПОДСТАВИТЬ(A2;" ";"")', 'E2:E5': '=ЛЕВСИМВ(D2;НАЙТИ("@";D2)-1)' } }
},
{
  t: `Sanalar bilan ishlash`, min: 30,
  key: `Sana Excel ichida son: 01.01.1900 dan beri o'tgan kunlar. Sanalarni ayirish mumkin. СЕГОДНЯ, ДАТА, ГОД, МЕСЯЦ, ДЕНЬ, РАЗНДАТ asosiy funksiyalar.`,
  theory: M(`Excel uchun sana bu **son**, ya'ni 1900-yildan beri o'tgan kunlar soni. Shuning uchun:
- =B2-A2: ikki sana orasidagi **kunlar**.
- =A2+30: 30 kundan keyingi sana.

| Funksiya | Natija |
| **СЕГОДНЯ**() | bugungi sana (har kuni yangilanadi) |
| **ДАТА**(2026;9;1) | 01.09.2026 |
| **ГОД**(sana) | yil, masalan 2026 |
| **МЕСЯЦ**(sana) | oy raqami (1–12) |
| **ДЕНЬ**(sana) | kun (1–31) |
| **ДЕНЬНЕД**(sana;2) | hafta kuni (dushanba = 1) |
| **РАЗНДАТ**(boshi; oxiri; "y") | to'liq yillar (yosh) |

**Yoshni hisoblash:** =РАЗНДАТ(B2;СЕГОДНЯ();"y")
- "y": yillar, "m": oylar, "d": kunlar.

> РАЗНДАТ «yashirin» funksiya: funksiya ustasida chiqmaydi, lekin qo'lda yozilsa ishlaydi.`),
  quiz: [
    Q(`Bugungi sanani beruvchi funksiya?`, `СЕГОДНЯ()`, [`ДАТА()`, `ТДАТА(1)`, `ДЕНЬ()`]),
    Q(`10.09.2026 − 01.09.2026 natijasi?`, `9 (kun)`, [`10`, `1`, `Xato`]),
    Q(`=ГОД(ДАТА(2012;5;20))?`, `2012`, [`20`, `5`, `2026`]),
    Q(`Yoshni yillarda hisoblash?`, `=РАЗНДАТ(B2;СЕГОДНЯ();"y")`, [`=РАЗНДАТ(B2;СЕГОДНЯ();"d")`, `=ГОД(B2)-СЕГОДНЯ()`, `=СЕГОДНЯ()-B2`]),
    Q(`Excel sanani ichida nima sifatida saqlaydi?`, `Son (kunlar soni)`, [`Matn (oddiy yozuv)`, `Formula (hisob)`, `Mantiqiy (ИСТИНА)`]),
    Q(`=МЕСЯЦ("15.03.2025")?`, `3`, [`15`, `2025`, `Март`])
  ],
  prac: { type: 'sheet', w: { A: 150, B: 110, C: 70, D: 70, E: 110 },
    task: `<p>O'quvchilarning tug'ilgan kunlari. Hisoblash sanasi <code>B1</code> da (01.09.2026). C: tug'ilgan yil (ГОД). D: oy (МЕСЯЦ). E: 01.09.2026 holatiga yoshi (РАЗНДАТ, <code>$B$1</code> bilan). Va <code>G1</code> ga bugungi sanani СЕГОДНЯ bilan chiqaring.</p>`,
    grid: [['Hisob sanasi:', '01.09.2026', '', '', '', 'Bugun:'], [], ['O\'quvchi', 'Tug\'ilgan', 'Yil', 'Oy', 'Yoshi'], [NAMES[0], '20.05.2012'], [NAMES[1], '01.09.2011'], [NAMES[2], '15.11.2012'], [NAMES[3], '02.09.2012']],
    fmt: { 'A3:E3': { b: 1 }, A1: { b: 1 }, F1: { b: 1 } },
    checks: [
      ['<code>C4:C7</code>: ГОД', s => allF(s, 'C4:C7', 'ГОД') && s.n('C4') === 2012 && s.n('C5') === 2011],
      ['<code>D4:D7</code>: МЕСЯЦ', s => allF(s, 'D4:D7', 'МЕСЯЦ') && s.n('D4') === 5 && s.n('D6') === 11],
      ['<code>E4:E7</code>: РАЗНДАТ(…;$B$1;"y") → 14; 15; 13; 13', s => allF(s, 'E4:E7', 'РАЗНДАТ') && s.n('E4') === 14 && s.n('E5') === 15 && s.n('E6') === 13 && s.n('E7') === 13],
      ['<code>G1</code>: =СЕГОДНЯ()', s => F(s, 'G1', 'СЕГОДНЯ') && s.n('G1') === s.today()]
    ],
    sol: { 'C4:C7': '=ГОД(B4)', 'D4:D7': '=МЕСЯЦ(B4)', 'E4:E7': '=РАЗНДАТ(B4;$B$1;"y")', G1: '=СЕГОДНЯ()' } }
},
{
  t: `ВПР: jadvaldan qidirish`, min: 35,
  key: `=ВПР(nima; jadval; ustun_raqami; ЛОЖЬ) jadvalning birinchi ustunidan qiymatni topib, o'sha qatordagi kerakli ustunni qaytaradi. ЛОЖЬ aniq moslikni bildiradi.`,
  theory: M(`**ВПР** (вертикальный просмотр, inglizcha VLOOKUP) Excel'ning eng mashhur funksiyalaridan biri. U boshqa jadvaldan ma'lumot olib keladi.

**=ВПР(искомое_значение; таблица; номер_столбца; ЛОЖЬ)**

1. **nima qidiriladi**: masalan mahsulot nomi (D3);
2. **qayerdan**: jadval, masalan $A$3:$B$8. Qidirish shu jadvalning **birinchi ustunida** bo'ladi;
3. **nechanchi ustun qaytariladi**: 2, ya'ni narx;
4. **ЛОЖЬ** (yoki 0): **aniq moslik**.

**Misol:** =ВПР(D3;$A$3:$B$8;2;ЛОЖЬ): D3 dagi mahsulotni narxlar jadvalidan topib, narxini qaytaradi.

**Muhim:**
- Jadval oralig'ini **$** bilan qotiring, chunki formula pastga tortiladi.
- To'rtinchi argumentni **ЛОЖЬ** qilib yozing. Aks holda ВПР taxminiy qidiradi va noto'g'ri javob berishi mumkin.
- Topilmasa **#Н/Д** chiqadi. Uni ЕСЛИОШИБКА bilan «topilmadi» ga almashtirish mumkin.`),
  quiz: [
    Q(`ВПР qidiruvni jadvalning qaysi ustunida qiladi?`, `Birinchi ustunida`, [`Oxirgi ustunida`, `Istalgan ustunida`, `3-chi ustunida`]),
    Q(`Aniq moslik uchun 4-argument?`, `ЛОЖЬ (yoki 0)`, [`ИСТИНА (yoki 1)`, `"Non" (qiymat)`, `3 (ustun raqami)`]),
    Q(`Qiymat topilmasa nima chiqadi?`, `#Н/Д`, [`0`, `#ИМЯ?`, `Bo'sh`]),
    Q(`=ВПР("Non";A2:C10;3;ЛОЖЬ) nima qaytaradi?`, `«Non» qatoridagi 3-ustun qiymatini`, [`«Non» so'zi yozilgan katak manzilini`, `«Non» so'zi necha marta uchraganini`, `3-qatordagi birinchi ustun qiymatini`]),
    Q(`Nima uchun jadval $A$3:$B$8 ko'rinishida yoziladi?`, `Formula nusxalanganda jadval siljimasligi uchun`, [`Jadvaldagi sonlar pul formatida chiqishi uchun`, `Jadvalni boshqalar o'zgartira olmasligi uchun`, `Jadvalning rangi va chegarasi saqlanishi uchun`]),
    Q(`Inglizcha VLOOKUP bizda?`, `ВПР`, [`ГПР`, `ПОИСКПОЗ`, `ПРОСМОТР`])
  ],
  prac: { type: 'sheet', w: { A: 110, B: 90, D: 110, E: 70, F: 90, G: 100 },
    task: `<p>Chapda narxlar ro'yxati. O'ngda buyurtmalar. F: narxni ro'yxatdan ВПР bilan oling (jadval <code>$A$3:$B$8</code>, 2-ustun, ЛОЖЬ). G: summa = narx × soni.</p>`,
    grid: [['Narxlar', '', '', 'Buyurtma'], [], ['Mahsulot', 'Narx', '', 'Mahsulot', 'Soni', 'Narx', 'Summa'], ['Olma', 12000, '', 'Sut', 2], ['Non', 4000, '', 'Olma', 3], ['Sut', 9500, '', 'Choy', 1], ['Guruch', 16000, '', 'Non', 6], ['Choy', 25000, '', 'Guruch', 2], ['', '', '', 'Sut', 1]],
    fmt: { 'A3:B3': { b: 1, bg: '#E2EFDA' }, 'D3:G3': { b: 1, bg: '#DDEBF7' }, A1: { b: 1 }, D1: { b: 1 } },
    checks: [
      ['<code>F4:F9</code>: ВПР formulasi', s => allF(s, 'F4:F9', 'ВПР')],
      ['Jadval qotirilgan (<code>$A$3:$B$8</code>) va aniq moslik (ЛОЖЬ yoki 0)', s => s.all('F4:F9', a => s.has(a, '$A$') && /;(ЛОЖЬ|0|FALSE)\)/.test(s.f(a)))],
      ['Narxlar to\'g\'ri: Sut 9500, Olma 12000, Choy 25000', s => s.n('F4') === 9500 && s.n('F5') === 12000 && s.n('F6') === 25000 && s.n('F9') === 9500],
      ['<code>G4:G9</code>: summa; <code>G7</code> = 24 000', s => allF(s, 'G4:G9') && s.n('G7') === 24000 && s.n('G4') === 19000]
    ],
    sol: { 'F4:F9': '=ВПР(D4;$A$3:$B$8;2;ЛОЖЬ)', 'G4:G9': '=F4*E4' } }
},
{
  t: `ВПР taxminiy moslik: baho shkalasi`, min: 30,
  key: `ВПР ning 4-argumenti ИСТИНА (yoki yozilmasa) bo'lsa, u taxminiy qidiradi: o'zidan kichik eng yaqin qiymatni topadi. Jadval o'sish tartibida bo'lishi kerak.`,
  theory: M(`ВПР ning to'rtinchi argumenti **ИСТИНА** (yoki 1, yoki umuman yozilmasa) bo'lsa, u **taxminiy** qidiradi: qidirilayotgan sondan **kichik yoki teng eng katta** qiymatni topadi.

Bu **oraliqlar** uchun juda qulay. Masalan, baho shkalasi:

| Ball (dan) | Baho |
| 0 | 2 |
| 56 | 3 |
| 71 | 4 |
| 86 | 5 |

**=ВПР(B2;$E$2:$F$5;2;ИСТИНА)**
- 75 ball → 71 qatori topiladi → **4**
- 86 → **5**, 30 → **2**

Bu ichma-ich ЕСЛИ dan qulayroq: shkalani o'zgartirish uchun formulaga tegmasdan jadvalni o'zgartirasiz.

**Shart:** shkala jadvali **o'sish tartibida** (kichikdan kattaga) bo'lishi kerak!`),
  quiz: [
    Q(`Taxminiy qidiruv uchun 4-argument?`, `ИСТИНА yoki yozilmaydi`, [`ЛОЖЬ yoki 0`, `"~" belgisi`, `Jadvalning nomi`]),
    Q(`Shkala 0, 56, 71, 86. 70 ball uchun qaysi qator topiladi?`, `56`, [`71`, `0`, `#Н/Д`]),
    Q(`Shkala jadvali qanday tartibda bo'lishi kerak?`, `O'sish tartibida`, [`Kamayish tartibida`, `Tartib muhim emas`, `Alifbo tartibida`]),
    Q(`Bu usulning ichma-ich ЕСЛИ dan afzalligi?`, `Shkalani formulaga tegmasdan o'zgartirish mumkin`, [`Formula xato qiymatni ham avtomatik tuzatib beradi`, `Shkala jadvalisiz ham to'g'ri ishlayveradi`, `Natija rangli bo'lib ko'rinadi`]),
    Q(`Shkala 0/56/71/86 da 100 ball natijasi?`, `5`, [`4`, `#Н/Д`, `100`]),
    Q(`Taxminiy ВПР qanday qiymatni topadi?`, `Qidirilgandan kichik yoki teng eng kattasini`, [`Qidirilgandan katta yoki teng eng kichigini`, `Faqat qidirilganga aniq teng qiymatni`, `Jadvaldagi eng birinchi qiymatni`])
  ],
  prac: { type: 'sheet', w: { A: 150, E: 80, F: 70 },
    task: `<p>Baho shkalasi <code>E2:F5</code> da. C ustunida ВПР taxminiy qidiruv bilan bahoni toping: <code>=ВПР(B2;$E$2:$F$5;2;ИСТИНА)</code></p>`,
    grid: [['O\'quvchi', 'Ball', 'Baho', '', 'Ball dan', 'Baho'], [NAMES[0], 91, '', '', 0, 2], [NAMES[1], 86, '', '', 56, 3], [NAMES[2], 70, '', '', 71, 4], [NAMES[3], 71, '', '', 86, 5], [NAMES[4], 55], [NAMES[5], 56], [NAMES[6], 100], [NAMES[7], 12]],
    fmt: { 'A1:C1': { b: 1 }, 'E1:F1': { b: 1, bg: '#FFF2CC' }, 'E2:F5': { bg: '#FFF2CC' } },
    checks: [
      ['<code>C2:C9</code>: ВПР', s => allF(s, 'C2:C9', 'ВПР')],
      ['Shkala qotirilgan: <code>$E$2:$F$5</code>', s => s.all('C2:C9', a => s.has(a, '$E$2:$F$5'))],
      ['Baholar: 91→5, 86→5, 70→3, 71→4, 55→2, 56→3, 100→5, 12→2', s => [5, 5, 3, 4, 2, 3, 5, 2].every((x, i) => s.n('C' + (i + 2)) === x)]
    ],
    sol: { 'C2:C9': '=ВПР(B2;$E$2:$F$5;2;ИСТИНА)' } }
},
{
  t: `ИНДЕКС va ПОИСКПОЗ`, min: 35,
  key: `ПОИСКПОЗ qiymatning nechanchi o'rinda ekanini topadi, ИНДЕКС esa shu o'rindagi qiymatni oladi. Birgalikda ular istalgan yo'nalishda qidiradi.`,
  theory: M(`**ПОИСКПОЗ(nima; qayerdan; 0)**: qiymatning ro'yxatdagi **o'rnini** (raqamini) beradi.
=ПОИСКПОЗ("Sut";A2:A6;0) → 3, ya'ni uchinchi o'rinda. 0 aniq moslikni bildiradi.

**ИНДЕКС(oraliq; raqam)**: oraliqdagi n-chi qiymatni beradi.
=ИНДЕКС(B2:B6;3) → B4 dagi qiymat.

**Birgalikda:**
**=ИНДЕКС(B2:B9;ПОИСКПОЗ(E2;A2:A9;0))**
E2 dagi ismni A ustunidan topib, B ustunidagi ballini qaytaradi.

**Afzalligi:** ВПР faqat o'ngdagi ustunni qaytaradi. ИНДЕКС + ПОИСКПОЗ esa **chapdagi** ustundan ham oladi.

**Kim eng yaxshi?**
=ИНДЕКС(A2:A9;ПОИСКПОЗ(МАКС(B2:B9);B2:B9;0)): eng katta ballni topib, o'sha o'quvchining ismini beradi.`),
  quiz: [
    Q(`=ПОИСКПОЗ("Non";{"Olma";"Non";"Sut"};0) natijasi?`, `2`, [`1`, `Non`, `3`]),
    Q(`=ИНДЕКС(A1:A5;4) nima qaytaradi?`, `A4 dagi qiymatni`, [`4 sonining o'zini`, `A1 dagi qiymatni`, `A5 dagi qiymatni`]),
    Q(`ПОИСКПОЗ dagi 0 nimani bildiradi?`, `Aniq moslik`, [`Nol qidirish`, `Taxminiy`, `Kamayish tartibi`]),
    Q(`ИНДЕКС+ПОИСКПОЗ ning ВПР dan afzalligi?`, `Chapdagi ustundan ham qiymat oladi`, [`Bir vaqtda bir nechta jadvalni bo'yaydi`, `Faqat birinchi ustundan qidiradi`, `Formulasi ancha qisqa yoziladi`]),
    Q(`Eng yuqori ball egasining ismi?`, `=ИНДЕКС(A2:A9;ПОИСКПОЗ(МАКС(B2:B9);B2:B9;0))`, [`=ИНДЕКС(B2:B9;ПОИСКПОЗ(МАКС(A2:A9);A2:A9;0))`, `=ВПР(МАКС(B2:B9);A2:B9;1;ЛОЖЬ)`, `=ПОИСКПОЗ(МАКС(B2:B9);B2:B9;0)`]),
    Q(`Inglizcha MATCH bizda?`, `ПОИСКПОЗ`, [`ИНДЕКС`, `НАЙТИ`, `ПОИСК`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, D: 190, E: 150 },
    task: `<p>Olimpiada natijalari. E ustuniga ИНДЕКС va ПОИСКПОЗ bilan formulalar yozing.</p>`,
    grid: [['O\'quvchi', 'Ball', '', 'Savol', 'Javob'], [NAMES[0], 78, '', 'Eng yuqori ball egasi'], [NAMES[1], 95, '', 'Eng past ball egasi'], [NAMES[2], 64, '', 'Qidirilayotgan o\'quvchi:', NAMES[5]], [NAMES[3], 88, '', 'Uning bali'], [NAMES[4], 51], [NAMES[5], 82], [NAMES[6], 90], [NAMES[7], 73]],
    fmt: { 'D2:D5': { b: 1 }, E4: { bg: '#FFF2CC' } },
    checks: [
      ['<code>E2</code>: ИНДЕКС + ПОИСКПОЗ + МАКС → Karimova Laylo', s => s.uses('E2', 'ИНДЕКС') && s.uses('E2', 'ПОИСКПОЗ') && eq(s, 'E2', NAMES[1])],
      ['<code>E3</code>: eng past ball egasi → Toshev Sardor', s => s.uses('E3', 'ИНДЕКС') && s.uses('E3', 'ПОИСКПОЗ') && eq(s, 'E3', NAMES[4])],
      ['<code>E5</code>: E4 dagi o\'quvchining bali → 82', s => s.uses('E5', 'ИНДЕКС') && s.uses('E5', 'ПОИСКПОЗ') && s.n('E5') === 82]
    ],
    sol: { E2: '=ИНДЕКС(A2:A9;ПОИСКПОЗ(МАКС(B2:B9);B2:B9;0))', E3: '=ИНДЕКС(A2:A9;ПОИСКПОЗ(МИН(B2:B9);B2:B9;0))', E5: '=ИНДЕКС(B2:B9;ПОИСКПОЗ(E4;A2:A9;0))' } }
},
{
  t: `Reyting: РАНГ, НАИБОЛЬШИЙ, НАИМЕНЬШИЙ`, min: 30,
  key: `=РАНГ(son; oraliq) sonning o'rnini beradi (1, eng kattasi). НАИБОЛЬШИЙ(oraliq;k) k-chi eng katta, НАИМЕНЬШИЙ k-chi eng kichik qiymatni topadi.`,
  theory: M(`**РАНГ(son; oraliq; [tartib])**: son ro'yxatda nechanchi o'rinda ekanini beradi.
- Tartib yozilmasa yoki 0 bo'lsa: eng katta son **1-o'rin** (reyting uchun).
- 1 bo'lsa: eng kichigi 1-o'rin (masalan, yugurish vaqti).

=РАНГ(B2;$B$2:$B$11): oraliqni **$** bilan qotiring, chunki formula pastga tortiladi.

**НАИБОЛЬШИЙ(oraliq; k)**: k-chi eng katta qiymat.
- =НАИБОЛЬШИЙ(B2:B11;1): 1-o'rin bali (МАКС bilan bir xil)
- =НАИБОЛЬШИЙ(B2:B11;2): 2-o'rin bali
- =НАИБОЛЬШИЙ(B2:B11;3): 3-o'rin bali

**НАИМЕНЬШИЙ(oraliq; k)**: k-chi eng kichik qiymat.

Yangi Excel'da РАНГ o'rniga **РАНГ.РВ** ham bor, ikkalasi bir xil ishlaydi.`),
  quiz: [
    Q(`Ballar 90, 75, 82. =РАНГ(82;...) natijasi?`, `2`, [`1`, `3`, `82`]),
    Q(`Ikkinchi eng katta qiymat?`, `=НАИБОЛЬШИЙ(B2:B11;2)`, [`=МАКС(B2:B11;2)`, `=РАНГ(B2:B11;2)`, `=НАИМЕНЬШИЙ(B2:B11;2)`]),
    Q(`РАНГ da oraliq nima uchun $ bilan yoziladi?`, `Pastga tortganda siljimasligi uchun`, [`Natija pul formatida chiqishi uchun`, `O'rinlar kamayish bo'yicha chiqishi uchun`, `Bo'sh kataklar hisoblanmasligi uchun`]),
    Q(`=НАИМЕНЬШИЙ(B2:B11;1) qaysi funksiyaga teng?`, `МИН`, [`МАКС`, `СРЗНАЧ`, `РАНГ`]),
    Q(`Yugurishda eng kam vaqt 1-o'rin bo'lishi uchun РАНГ ning 3-argumenti?`, `1`, [`0`, `-1`, `Yozilmaydi`]),
    Q(`=НАИБОЛЬШИЙ({5;9;7};1)?`, `9`, [`5`, `7`, `3`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, E: 150 },
    task: `<p>C: har bir o'quvchining o'rni (РАНГ, oraliq <code>$B$2:$B$11</code>). F2:F4: 1-, 2-, 3-o'rin ballari (НАИБОЛЬШИЙ). F6: eng past ball (НАИМЕНЬШИЙ).</p>`,
    grid: [['O\'quvchi', 'Ball', 'O\'rni', '', 'Ko\'rsatkich', 'Ball'], [NAMES[0], 78, '', '', '1-o\'rin'], [NAMES[1], 95, '', '', '2-o\'rin'], [NAMES[2], 64, '', '', '3-o\'rin'], [NAMES[3], 88], [NAMES[4], 51, '', '', 'Eng past'], [NAMES[5], 82], [NAMES[6], 90], [NAMES[7], 73], [NAMES[8], 69], [NAMES[9], 85]],
    fmt: { 'E2:E6': { b: 1 } },
    checks: [
      ['<code>C2:C11</code>: РАНГ va <code>$B$2:$B$11</code>', s => allF(s, 'C2:C11', 'РАНГ') && s.all('C2:C11', a => s.has(a, '$B$2:$B$11'))],
      ['O\'rinlar: Laylo 1, Aziz 2, Malika 3, Sardor 10', s => s.n('C3') === 1 && s.n('C8') === 2 && s.n('C5') === 3 && s.n('C6') === 10],
      ['<code>F2:F4</code>: НАИБОЛЬШИЙ → 95, 90, 88', s => s.all('F2:F4', a => s.uses(a, 'НАИБОЛЬШИЙ')) && s.n('F2') === 95 && s.n('F3') === 90 && s.n('F4') === 88],
      ['<code>F6</code>: НАИМЕНЬШИЙ → 51', s => F(s, 'F6', 'НАИМЕНЬШИЙ') && s.n('F6') === 51]
    ],
    sol: { 'C2:C11': '=РАНГ(B2;$B$2:$B$11)', F2: '=НАИБОЛЬШИЙ(B2:B11;1)', F3: '=НАИБОЛЬШИЙ(B2:B11;2)', F4: '=НАИБОЛЬШИЙ(B2:B11;3)', F6: '=НАИМЕНЬШИЙ(B2:B11;1)' } }
},
{
  t: `Kataklarni bezash: shrift, rang, tekislash`, min: 25,
  key: `Главная vkladkasida: Ж (qalin), К (qiya), Ч (tagiga chizilgan), Цвет заливки (katak rangi), Цвет текста va tekislash tugmalari bor.`,
  theory: M(`Chiroyli jadval o'qishga oson. **Главная** vkladkasidagi asosiy tugmalar:

**Шрифт** guruhi:
- **Ж** (Полужирный, Ctrl+B): **qalin**
- **К** (Курсив, Ctrl+I): *qiya*
- **Ч** (Подчеркнутый, Ctrl+U): tagiga chizilgan
- **Цвет заливки** (chelak belgisi): katak foni rangi
- **Цвет текста** (A harfi): yozuv rangi

**Выравнивание** guruhi:
- **По левому краю**, **По центру**, **По правому краю**: chapga, markazga, o'ngga tekislash

**Yaxshi jadval qoidalari:**
1. **Sarlavha** qatori qalin, rangli fonda va markazda bo'lsin.
2. **Jami** qatori qalin bo'lsin.
3. Ko'zni charchatmaslik uchun 2–3 rangdan ko'p ishlatmang.

> Formatni bir nechta katakka birdaniga qo'llash uchun avval oraliqni belgilang, keyin tugmani bosing.`),
  quiz: [
    Q(`«Полужирный» qaysi harf bilan belgilangan?`, `Ж`, [`К`, `Ч`, `B`]),
    Q(`Katak fonini bo'yash tugmasi?`, `Цвет заливки`, [`Цвет текста`, `Граница`, `Стили`]),
    Q(`Курсив tugmalar birikmasi?`, `Ctrl+I`, [`Ctrl+K`, `Ctrl+B`, `Ctrl+U`]),
    Q(`«По центру» nima?`, `Markazga tekislash`, [`Chapga tekislash`, `Eniga cho'zish`, `Kataklarni birlashtirish`]),
    Q(`Bir nechta katakka format berish uchun avval nima qilinadi?`, `Oraliq belgilanadi`, [`Fayl saqlanadi`, `Filtr yoqiladi`, `Yangi varaq ochiladi`]),
    Q(`«Ч» harfi nimani bildiradi?`, `Подчеркнутый (tagiga chizish)`, [`Черный (qora rang)`, `Число (son formati)`, `Чередование (navbatli rang)`])
  ],
  prac: { type: 'sheet', w: { A: 140, B: 100, C: 100, D: 100 },
    task: `<p>Jadvalni bezang: sarlavha qatori <code>A1:D1</code> qalin, rangli fonda va markazda bo'lsin. Jami qatori <code>A7:D7</code> qalin bo'lsin. Ombor nomi <code>A9</code> qiya (Курсив) bo'lsin.</p>`,
    grid: [['Mahsulot', 'Kirim', 'Chiqim', 'Qoldiq'], ['Daftar', 500, 320, '=B2-C2'], ['Ruchka', 800, 610, '=B3-C3'], ['Qalam', 300, 145, '=B4-C4'], ['Albom', 150, 90, '=B5-C5'], ['Bo\'yoq', 120, 75, '=B6-C6'], ['Jami', '=СУММ(B2:B6)', '=СУММ(C2:C6)', '=СУММ(D2:D6)'], [], ['Ombor: Markaziy']],
    checks: [
      ['<code>A1:D1</code> qalin (Ж)', s => s.all('A1:D1', a => s.fmt(a).b)],
      ['<code>A1:D1</code> rangli fonda (Цвет заливки)', s => s.all('A1:D1', a => !!s.fmt(a).bg)],
      ['<code>A1:D1</code> markazda (По центру)', s => s.all('A1:D1', a => s.fmt(a).al === 'c')],
      ['<code>A7:D7</code> qalin', s => s.all('A7:D7', a => s.fmt(a).b)],
      ['<code>A9</code> qiya (К)', s => s.fmt('A9').i]
    ],
    sol: s => { s._fmt('A1:D1', { b: 1, bg: '#92D050', al: 'c' }); s._fmt('A7:D7', { b: 1 }); s._fmt('A9', { i: 1 }); } }
},
{
  t: `Son formatlari: Денежный, Процентный, Дата`, min: 25,
  key: `Son formati faqat ko'rinishni o'zgartiradi, qiymat o'zgarmaydi. Asosiylari: Общий, Числовой, Денежный, Процентный, Дата, Текстовый.`,
  theory: M(`**Главная → Число** guruhidagi ochiluvchi ro'yxat:

| Format | Ko'rinishi | Qachon |
| **Общий** | 1234,5 | odatiy |
| **Числовой** | 1 234,50 | aniq sonlar, 2 xona |
| **Денежный** | 1 234,50 so'm | pul summalari |
| **Процентный** | 15% | ulush, chegirma |
| **Дата** | 01.09.2026 | sanalar |
| **Текстовый** | matn sifatida | ID, kodlar |

Yonidagi tugmalar:
- **%**: Процентный format
- **000**: xonalarni ajratish (1 234 567)
- **,0→,00 Увеличить разрядность**: kasr xonasini ko'paytirish
- **,00→,0 Уменьшить разрядность**: kasr xonasini kamaytirish

**Muhim:** format faqat **ko'rinish**. 0,15 ni Процентный qilsangiz 15% ko'rinadi, lekin hisobda 0,15 bo'lib qoladi.

> Пул belgisi kompyuterning til sozlamalariga bog'liq. Bizning varaqda «so'm» ko'rinadi.`),
  quiz: [
    Q(`Pul summalari uchun format?`, `Денежный`, [`Процентный`, `Дата`, `Общий`]),
    Q(`0,25 Процентный formatda qanday ko'rinadi?`, `25%`, [`0,25%`, `2,5%`, `25`]),
    Q(`Format o'zgarsa katakdagi qiymat o'zgaradimi?`, `Yo'q, faqat ko'rinishi`, [`Ha, son yaxlitlanadi`, `Ha, son matnga aylanadi`, `Yo'q, faqat formulasi`]),
    Q(`«Увеличить разрядность» nima qiladi?`, `Kasr xonalari sonini ko'paytiradi`, [`Shriftni kattalashtiradi`, `Sonni 10 ga ko'paytiradi`, `Ustunni kengaytiradi`]),
    Q(`1234567 ni 1 234 567 ko'rinishiga keltiruvchi tugma?`, `000 (разделитель)`, [`% (процентный)`, `Ж (полужирный)`, `Σ (автосумма)`]),
    Q(`Telefon kodini nol bilan saqlash uchun format?`, `Текстовый`, [`Числовой`, `Денежный`, `Дата`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, B: 130, C: 90, D: 110, E: 100 },
    task: `<p>Har bir ustunga mos son formatini bering: B narxlar <b>Денежный</b>, C chegirma <b>Процентный</b>, D og'irlik <b>Числовой</b> (2 xona), E yetkazish sanasi <b>Дата</b>.</p>`,
    grid: [['Mahsulot', 'Narx', 'Chegirma', 'Og\'irlik (kg)', 'Yetkazish'], ['Televizor', 4850000, 0.1, 12.456, 46310], ['Muzlatkich', 7200000, 0.15, 58.3, 46315], ['Pech', 1350000, 0.05, 8.7, 46320], ['Changyutgich', 990000, 0.2, 5.25, 46325]],
    checks: [
      ['<code>B2:B5</code>: Денежный', s => s.all('B2:B5', a => s.fmt(a).nf === 'money')],
      ['<code>C2:C5</code>: Процентный (10%, 15% …)', s => s.all('C2:C5', a => s.fmt(a).nf === 'pct') && s.t('C3') === '15%'],
      ['<code>D2:D5</code>: Числовой, 2 xona (12,46)', s => s.all('D2:D5', a => s.fmt(a).nf === 'num' && (s.fmt(a).dec == null || s.fmt(a).dec === 2)) && s.t('D2') === '12,46'],
      ['<code>E2:E5</code>: Дата', s => s.all('E2:E5', a => s.fmt(a).nf === 'date')]
    ],
    sol: s => { s._fmt('B2:B5', { nf: 'money' }); s._fmt('C2:C5', { nf: 'pct' }); s._fmt('D2:D5', { nf: 'num' }); s._fmt('E2:E5', { nf: 'date' }); } }
},
{
  t: `Условное форматирование`, min: 30,
  key: `Shartli formatlash katakni qiymatiga qarab avtomatik bo'yaydi: Главная → Условное форматирование → Больше…, Меньше…, Между…`,
  theory: M(`**Условное форматирование** (shartli formatlash) kataklarni **qiymatiga qarab** o'zi bo'yaydi. Qiymat o'zgarsa, rang ham o'zgaradi.

Qanday qilinadi:
1. Oraliqni belgilang, masalan ballar ustunini.
2. **Главная → Условное форматирование → Правила выделения ячеек**.
3. Qoidani tanlang:
   - **Больше…**: dan katta
   - **Меньше…**: dan kichik
   - **Между…**: oralig'ida
   - **Равно…**: teng
   - **Текст содержит…**: matn ichida bor
4. Qiymatni yozing va rangni tanlang:
   - Светло-красная заливка и темно-красный текст
   - Желтая заливка и темно-желтый текст
   - Зеленая заливка и темно-зеленый текст

Bitta oraliqqa **bir nechta qoida** qo'yish mumkin: past ballar qizil, yuqorilari yashil.

**Удалить правила**: qoidalarni olib tashlash.`),
  quiz: [
    Q(`Shartli formatlash ruscha qanday?`, `Условное форматирование`, [`Формат ячеек`, `Стили ячеек по образцу`, `Форматировать как таблицу`]),
    Q(`56 dan kichik ballarni qizil qilish uchun qaysi qoida?`, `Меньше…`, [`Больше…`, `Равно…`, `Текст содержит…`]),
    Q(`Qiymat o'zgarsa rang nima bo'ladi?`, `Avtomatik o'zgaradi`, [`O'zgarmaydi`, `O'chib ketadi`, `Xato chiqadi`]),
    Q(`Bir oraliqqa nechta qoida qo'yish mumkin?`, `Bir nechta`, [`Faqat bitta`, `Faqat ikkita`, `Qo'yib bo'lmaydi`]),
    Q(`70 dan 85 gacha oraliq uchun qaysi qoida?`, `Между…`, [`Больше…`, `Меньше…`, `Равно…`]),
    Q(`Shartli formatlash qaysi vkladkada?`, `Главная`, [`Данные`, `Формулы`, `Вставка`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150 },
    task: `<p>Ball ustunini (<code>B2:B11</code>) belgilang va ikkita qoida qo'shing: 56 dan kichik ballar <b>qizil</b> (Меньше… 56), 85 dan katta ballar <b>yashil</b> (Больше… 85).</p>`,
    grid: [['O\'quvchi', 'Ball'], [NAMES[0], 78], [NAMES[1], 95], [NAMES[2], 45], [NAMES[3], 88], [NAMES[4], 51], [NAMES[5], 82], [NAMES[6], 90], [NAMES[7], 73], [NAMES[8], 30], [NAMES[9], 86]],
    checks: [
      ['56 dan kichik ballar qizil (45, 51, 30)', s => ['B4', 'B6', 'B10'].every(a => s.cfOf(a) === 'red')],
      ['85 dan katta ballar yashil (95, 88, 90, 86)', s => ['B3', 'B5', 'B8', 'B11'].every(a => s.cfOf(a) === 'green')],
      ['Qolgan ballar bo\'yalmagan (78, 82, 73)', s => ['B2', 'B7', 'B9'].every(a => s.cfOf(a) == null)]
    ],
    sol: s => { s._cf({ rg: 'B2:B11', op: 'lt', a: '56', b: '', st: 'red' }); s._cf({ rg: 'B2:B11', op: 'gt', a: '85', b: '', st: 'green' }); } }
},
{
  t: `Сортировка: saralash`, min: 25,
  key: `Данные → Сортировка от А до Я (o'sish) yoki от Я до А (kamayish). Jadval ichidagi katakni tanlab saralang, shunda qatorlar buzilmaydi.`,
  theory: M(`**Saralash** (сортировка) qatorlarni tartibga soladi:
- **Сортировка от А до Я**: o'sish tartibi (A→Z, 1→100)
- **Сортировка от Я до А**: kamayish tartibi (Z→A, 100→1)

Qayerda: **Данные → Сортировка и фильтр**, yoki **Главная → Сортировка и фильтр**.

**To'g'ri saralash:**
1. Qaysi ustun bo'yicha saralash kerak bo'lsa, **o'sha ustundagi bitta katakni** tanlang (sarlavhani emas).
2. **Я→А** ni bosing (masalan, ballar kattadan kichikka).
3. Excel butun jadvalni o'zi topadi va **qatorlarni birga** ko'chiradi: ism va bali ajralib ketmaydi.

**Xavfli xato:** faqat bitta ustunni belgilab saralasangiz, boshqa ustunlar joyida qolib, ma'lumot aralashib ketadi!

> Sarlavha qatori (qalin yozilgan) saralanmaydi, Excel uni o'zi taniydi.`),
  quiz: [
    Q(`Ballarni kattadan kichikka saralash?`, `Сортировка от Я до А`, [`Сортировка от А до Я`, `Фильтр`, `Условное форматирование`]),
    Q(`Saralash qaysi vkladkada?`, `Данные (yoki Главная)`, [`Вставка`, `Формулы`, `Вид`]),
    Q(`To'g'ri saralash uchun nima tanlanadi?`, `Kerakli ustundagi bitta katak`, [`Faqat sarlavha qatori`, `Jadvaldan tashqaridagi katak`, `Boshqa varaqdagi katak`]),
    Q(`Faqat bitta ustunni belgilab saralash nima bilan xavfli?`, `Qatorlardagi ma'lumot aralashib ketadi`, [`Jadvaldagi formulalar o'chib ketadi`, `Sarlavha qatori yo'qolib qoladi`, `Ustundagi sonlar matnga aylanadi`]),
    Q(`Ismlarni alifbo tartibida saralash?`, `Сортировка от А до Я`, [`Сортировка от Я до А`, `РАНГ`, `Фильтр`]),
    Q(`Sarlavha qatori saralanadimi?`, `Yo'q, Excel uni sarlavha deb taniydi`, [`Ha, u ham oddiy qator kabi siljiydi`, `Ha, u doim eng pastga tushadi`, `Yo'q, u saralashda o'chib ketadi`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, B: 70 },
    task: `<p>Jadvalni ballar bo'yicha <b>kattadan kichikka</b> saralang. C ustunidagi biror katakni tanlang va <b>Данные → Сортировка от Я до А</b> ni bosing.</p>`,
    grid: [['O\'quvchi', 'Sinf', 'Ball'], [NAMES[0], '7-A', 78], [NAMES[1], '7-B', 95], [NAMES[2], '7-A', 64], [NAMES[3], '7-A', 88], [NAMES[4], '7-B', 51], [NAMES[5], '7-B', 82], [NAMES[6], '7-A', 90], [NAMES[7], '7-B', 73], [NAMES[8], '7-A', 69], [NAMES[9], '7-B', 85]],
    checks: [
      ['Ballar kattadan kichikka saralangan', s => s.sortedBy('C2:C11', 'C', true)],
      ['Qatorlar buzilmagan: har kimning o\'z bali va sinfi', s => { const want = { [NAMES[0]]: [78, '7-A'], [NAMES[1]]: [95, '7-B'], [NAMES[2]]: [64, '7-A'], [NAMES[3]]: [88, '7-A'], [NAMES[4]]: [51, '7-B'], [NAMES[5]]: [82, '7-B'], [NAMES[6]]: [90, '7-A'], [NAMES[7]]: [73, '7-B'], [NAMES[8]]: [69, '7-A'], [NAMES[9]]: [85, '7-B'] }; for (let r = 2; r <= 11; r++) { const w = want[s.v('A' + r)]; if (!w || w[0] !== s.n('C' + r) || w[1] !== s.v('B' + r)) return false; } return true; }],
      ['Birinchi qatorda eng yuqori ball: Karimova Laylo', s => eq(s, 'A2', NAMES[1])]
    ],
    sol: s => { s._sort('A1:C11', 'C', true); } }
},
{
  t: `Фильтр: kerakli qatorlarni ko'rsatish`, min: 25,
  key: `Данные → Фильтр sarlavhaga ▾ tugmalarini qo'yadi. Ular orqali faqat kerakli qiymatli qatorlar ko'rsatiladi, qolganlari yashiriladi (o'chirilmaydi).`,
  theory: M(`**Фильтр** katta jadvaldan faqat keraklisini ko'rsatadi. Masalan, faqat Samarqanddagi o'quvchilar.

Qanday yoqiladi:
1. Jadval ichidagi istalgan katakni tanlang.
2. **Данные → Фильтр** (yoki Ctrl+Shift+L).
3. Sarlavhadagi har bir katakda **▾** tugmasi paydo bo'ladi.

Filtrlash:
1. Kerakli ustundagi **▾** ni bosing.
2. **(Выделить все)** dan belgini olib tashlang.
3. Kerakli qiymatlarni belgilang va **ОК** bosing.

Natija: boshqa qatorlar **yashiriladi**, lekin o'chirilmaydi. Satr raqamlari ketma-ketligi uziladi (2, 5, 8…), shundan filtr ishlayotganini bilasiz.

- **Очистить**: filtrni tozalash, hamma qatorlar qaytadi.
- **Фильтр** tugmasini qayta bossangiz, ▾ tugmalari olib tashlanadi.

> ▾ menyusida saralash ham bor: «Сортировка от А до Я».`),
  quiz: [
    Q(`Filtrni yoqish yo'li?`, `Данные → Фильтр`, [`Вставка → Фильтр`, `Формулы → Фильтр`, `Файл → Фильтр`]),
    Q(`Filtrlangan qatorlar bilan nima bo'ladi?`, `Yashiriladi, o'chirilmaydi`, [`Butunlay o'chiriladi`, `Yangi varaqqa ko'chadi`, `Jadval oxiriga tushadi`]),
    Q(`Filtr tugmalar birikmasi?`, `Ctrl+Shift+L`, [`Ctrl+F`, `Alt+=`, `Ctrl+L`]),
    Q(`Filtr ishlayotganini qanday bilish mumkin?`, `Satr raqamlari ketma-ketligi uziladi va ▾ belgisi o'zgaradi`, [`Jadval sarlavhasi qizaradi va qatorlar qalin bo'ladi`, `Fayl nomi yonida «Фильтр» so'zi paydo bo'ladi`, `Ustunlarning harflari almashadi va kengayadi`]),
    Q(`«(Выделить все)» nima?`, `Hammasini belgilash`, [`Hammasini o'chirish`, `Saralash`, `Bekor qilish`]),
    Q(`Hamma qatorlarni qaytarish uchun?`, `Очистить (filtrni tozalash)`, [`Удалить (qatorni o'chirish)`, `Сортировка (tartiblash)`, `Закрыть (faylni yopish)`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, B: 70, C: 110 },
    task: `<p>Filtrni yoqing va faqat <b>Samarqand</b> shahridagi o'quvchilar ko'rinsin. Jadval ichidagi katakni tanlang, <b>Данные → Фильтр</b>, keyin «Shahar» ustunidagi ▾ ni bosing.</p>`,
    grid: [['O\'quvchi', 'Sinf', 'Shahar'], [NAMES[0], '7-A', 'Toshkent'], [NAMES[1], '7-B', 'Samarqand'], [NAMES[2], '7-A', 'Buxoro'], [NAMES[3], '7-A', 'Samarqand'], [NAMES[4], '7-B', 'Toshkent'], [NAMES[5], '7-B', 'Samarqand'], [NAMES[6], '7-A', 'Toshkent'], [NAMES[7], '7-B', 'Buxoro']],
    checks: [
      ['Фильтр yoqilgan', s => !!s.flt()],
      ['Faqat Samarqand ko\'rinadi (3 ta qator)', s => [2, 3, 4, 5, 6, 7, 8, 9].every(r => s.hidden(r) === (s.v('C' + r) !== 'Samarqand'))],
      ['Ma\'lumot o\'chirilmagan (8 ta o\'quvchi joyida)', s => [2, 3, 4, 5, 6, 7, 8, 9].every(r => s.v('A' + r) !== '')]
    ],
    sol: s => { s._flt('A1:C9', { 2: ['Samarqand'] }); } }
},
{
  t: `Diagrammalar`, min: 30,
  key: `Ma'lumotni belgilab Вставка → Диаграммы dan tur tanlanadi: Гистограмма (ustunli) taqqoslash uchun, График o'zgarish uchun, Круговая ulush uchun.`,
  theory: M(`**Diagramma** sonlarni rasmga aylantiradi, farq bir qarashda ko'rinadi.

Qanday qilinadi:
1. Ma'lumotni **sarlavhasi bilan** belgilang (masalan A1:B7).
2. **Вставка → Диаграммы** dan turini tanlang.
3. **Название диаграммы** (sarlavha) ni bosib o'zgartiring.

Qaysi turni tanlash kerak:

| Tur | Qachon |
| **Гистограмма** (ustunli) | qiymatlarni **taqqoslash**: oylar savdosi, sinflar bali |
| **График** (chiziqli) | vaqt bo'yicha **o'zgarish**: harorat, o'sish |
| **Круговая** (doiraviy) | **ulush**: butunning qismlari, masalan byudjet tarkibi |

**Muhim:**
- Doiraviy diagramma uchun **bitta** sonli ustun bo'lsin.
- Diagramma ma'lumotga bog'langan: jadvalda son o'zgarsa, diagramma ham o'zgaradi.`),
  quiz: [
    Q(`Oylar savdosini taqqoslash uchun qaysi diagramma?`, `Гистограмма`, [`Круговая`, `Точечная`, `Hech qaysi`]),
    Q(`Butunning qismlarini (ulushni) ko'rsatish uchun?`, `Круговая`, [`График`, `Гистограмма`, `Линейчатая`]),
    Q(`Diagramma qaysi vkladkadan qo'shiladi?`, `Вставка`, [`Главная`, `Данные`, `Формулы`]),
    Q(`«Название диаграммы» nima?`, `Diagramma sarlavhasi`, [`Fayl nomi`, `Ustun nomi`, `Varaq nomi`]),
    Q(`Jadvalda son o'zgarsa diagramma nima bo'ladi?`, `O'zi yangilanadi`, [`O'zgarmaydi`, `O'chadi`, `Xato beradi`]),
    Q(`Harorat o'zgarishini ko'rsatish uchun?`, `График`, [`Круговая`, `Гистограмма`, `Таблица`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 100, B: 110, D: 100, E: 90 },
    task: `<p>1) <code>A1:B7</code> ni belgilab <b>Гистограмма</b> qo'ying va sarlavhasini <b>Oylik savdo</b> deb yozing (✎ Название).</p><p>2) <code>D1:E5</code> ni belgilab <b>Круговая</b> diagramma qo'ying.</p>`,
    grid: [['Oy', 'Savdo', '', 'Meva', 'Ulush'], ['Январь', 1200000, '', 'Olma', 40], ['Февраль', 950000, '', 'Uzum', 25], ['Март', 1480000, '', 'Nok', 20], ['Апрель', 1730000, '', 'Shaftoli', 15], ['Май', 2100000], ['Июнь', 1890000]],
    checks: [
      ['Гистограмма: A va B ustunlari bo\'yicha', s => s.charts().some(c => c.type === 'col' && /^A[12]:B7$/.test(c.rg))],
      ['Uning sarlavhasi «Oylik savdo»', s => s.charts().some(c => c.type === 'col' && /oylik savdo/i.test(c.t))],
      ['Круговая: D va E ustunlari bo\'yicha', s => s.charts().some(c => c.type === 'pie' && /^D[12]:E5$/.test(c.rg))]
    ],
    sol: s => { s._chart('col', 'A1:B7', 'Oylik savdo'); s._chart('pie', 'D1:E5'); } }
},
{
  t: `Statistika: МЕДИАНА, МОДА, СУММПРОИЗВ`, min: 30,
  key: `МЕДИАНА tartiblangan qatorning o'rtasidagi son, МОДА eng ko'p uchraydigan son. СУММПРОИЗВ ikki ustunni qatorma-qator ko'paytirib qo'shadi.`,
  theory: M(`**МЕДИАНА**: sonlarni tartiblaganda **o'rtada** turgan qiymat. Agar bitta juda katta son bo'lsa, o'rtacha (СРЗНАЧ) buziladi, mediana esa buzilmaydi.
- 3, 4, 5, 6, 100 → СРЗНАЧ = 23,6, МЕДИАНА = **5**

**МОДА**: **eng ko'p uchraydigan** son. Masalan, eng ko'p sotilgan oyoq kiyim o'lchami.

**СУММПРОИЗВ** (SUMPRODUCT): ikki (yoki ko'p) ustunni qatorma-qator ko'paytirib, natijalarni qo'shadi.
=СУММПРОИЗВ(B2:B8;C2:C8) = B2*C2 + B3*C3 + … + B8*C8

Bu jami tushumni **yordamchi ustunsiz** bitta formulada hisoblaydi.`),
  quiz: [
    Q(`3, 7, 9, 15, 100 ning medianasi?`, `9`, [`26,8`, `7`, `100`]),
    Q(`Eng ko'p uchraydigan sonni topuvchi funksiya?`, `МОДА`, [`МЕДИАНА`, `МАКС`, `СРЗНАЧ`]),
    Q(`=СУММПРОИЗВ(A1:A2;B1:B2) qaysi formulaga teng?`, `=A1*B1+A2*B2`, [`=СУММ(A1:B2)`, `=A1*A2+B1*B2`, `=(A1+A2)*(B1+B2)`]),
    Q(`Bitta juda katta son qaysi ko'rsatkichni ko'proq buzadi?`, `СРЗНАЧ`, [`МЕДИАНА`, `МОДА`, `МИН`]),
    Q(`4, 4, 5, 6, 6, 6 ning modasi?`, `6`, [`4`, `5`, `5,17`]),
    Q(`Jami tushumni yordamchi ustunsiz hisoblash?`, `СУММПРОИЗВ`, [`СУММЕСЛИ`, `ПРОИЗВЕД`, `СУММ`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 90, E: 190, F: 110 },
    task: `<p>Oyoq kiyim do'koni. F ustuniga hisobot formulalarini yozing.</p>`,
    grid: [['O\'lcham', 'Soni', 'Narx', '', 'Ko\'rsatkich', 'Qiymat'], [36, 4, 280000, '', 'Jami tushum (СУММПРОИЗВ)'], [37, 9, 290000, '', 'Narxlar medianasi'], [38, 12, 300000, '', 'O\'rtacha narx'], [39, 9, 310000, '', 'Eng ko\'p uchragan sotuv soni (МОДА)'], [40, 6, 320000], [41, 3, 990000], [42, 2, 350000]],
    fmt: { 'E2:E5': { b: 1 } },
    checks: [
      ['<code>F2</code>: СУММПРОИЗВ(B2:B8;C2:C8) → 15 710 000', s => F(s, 'F2', 'СУММПРОИЗВ') && s.n('F2') === 15710000],
      ['<code>F3</code>: МЕДИАНА → 310 000', s => F(s, 'F3', 'МЕДИАНА') && s.n('F3') === 310000],
      ['<code>F4</code>: СРЗНАЧ → 405 714,29 (mediana bilan farqini ko\'ring)', s => F(s, 'F4', 'СРЗНАЧ') && s.near(s.n('F4'), 2840000 / 7)],
      ['<code>F5</code>: МОДА → 9', s => F(s, 'F5', 'МОДА') && s.n('F5') === 9]
    ],
    sol: { F2: '=СУММПРОИЗВ(B2:B8;C2:C8)', F3: '=МЕДИАНА(C2:C8)', F4: '=СРЗНАЧ(C2:C8)', F5: '=МОДА(B2:B8)' } }
},
{
  t: `Yakuniy loyiha 1: oilaviy byudjet`, min: 45,
  key: `Haqiqiy jadval bir nechta ko'nikmani birlashtiradi: СУММ, ayirish, ЕСЛИ, foiz va diagramma.`,
  theory: M(`Endi o'rganganlaringizni birlashtiramiz. **Oilaviy byudjet** jadvali:

1. **Daromad** va **xarajat** turlari.
2. Har bir xarajatning jamidagi **ulushi** (foizda).
3. **Qoldiq** = daromad − xarajatlar.
4. Qoldiqqa qarab **xulosa**: ЕСЛИ bilan «Tejamkor oy» yoki «Ortiqcha xarajat».
5. Xarajatlar tarkibi **doiraviy diagramma** bilan.

Rejalashtirish tartibi:
- Avval **jami** kataklarni hisoblang (СУММ).
- Keyin **ulush**: =B5/$B$11, ya'ni har bir xarajat / jami xarajat. Jami $ bilan qotiriladi, keyin Процентный format beriladi.
- **ЕСЛИ** bilan xulosa.
- Oxirida **diagramma**.

> Yaxshi jadvalda kiritiladigan sonlar va hisoblanadigan formulalar alohida turadi. Sonni o'zgartirsangiz, hamma narsa o'zi qayta hisoblanadi.`),
  quiz: [
    Q(`Har bir xarajatning ulushi formulasi (jami B11 da)?`, `=B5/$B$11`, [`=B5/B11`, `=B5*$B$11`, `=$B$11/B5`]),
    Q(`Ulushni foizda ko'rsatish uchun?`, `Процентный format`, [`Денежный format`, `Числовой format`, `Текстовый format`]),
    Q(`Qoldiq formulasi?`, `=Daromad − Jami xarajat`, [`=Jami xarajat − Daromad`, `=Daromad + Jami xarajat`, `=Daromad / Jami xarajat`]),
    Q(`Xarajatlar tarkibi uchun qaysi diagramma?`, `Круговая`, [`График`, `Гистограмма`, `Diagramma kerak emas`]),
    Q(`«Tejamkor oy» xulosasi uchun funksiya?`, `ЕСЛИ`, [`СУММ`, `ВПР`, `СЧЁТ`]),
    Q(`Nima uchun $B$11 yoziladi?`, `Formula pastga tortilganda jami katak siljimasligi uchun`, [`Jami xarajat pul formatida ko'rinishi uchun`, `Jami katakni hech kim o'zgartirmasligi uchun`, `Formula tezroq hisoblanishi uchun`])
  ],
  prac: { type: 'sheet', w: { A: 170, B: 120, C: 90 },
    task: `<p>Oylik oilaviy byudjetni to'ldiring:</p><ul><li><code>B3</code>: jami daromad (СУММ B1:B2)</li><li><code>B11</code>: jami xarajat (СУММ B5:B10)</li><li><code>C5:C10</code>: ulush =B5/$B$11, Процентный format</li><li><code>B13</code>: qoldiq = daromad − xarajat</li><li><code>B14</code>: ЕСЛИ qoldiq &gt; 0 bo'lsa «Tejamkor oy», aks holda «Ortiqcha xarajat»</li><li><code>A5:B10</code> bo'yicha Круговая diagramma</li></ul>`,
    grid: [['Otaning maoshi', 6500000], ['Onaning maoshi', 4200000], ['Jami daromad'], ['Xarajatlar', 'Summa', 'Ulush'], ['Oziq-ovqat', 3800000], ['Kommunal', 950000], ['Transport', 700000], ['Ta\'lim', 1500000], ['Kiyim', 1100000], ['Boshqa', 850000], ['Jami xarajat'], [], ['Qoldiq'], ['Xulosa']],
    fmt: { 'A3:B3': { b: 1 }, 'A4:C4': { b: 1, bg: '#D9E1F2' }, 'A11:B11': { b: 1 }, 'A13:A14': { b: 1 } },
    checks: [
      ['<code>B3</code> = 10 700 000 (СУММ)', s => F(s, 'B3', 'СУММ') && s.n('B3') === 10700000],
      ['<code>B11</code> = 8 900 000 (СУММ)', s => F(s, 'B11', 'СУММ') && s.n('B11') === 8900000],
      ['<code>C5:C10</code>: ulush formulasi va Процентный format', s => allF(s, 'C5:C10') && s.all('C5:C10', a => s.fmt(a).nf === 'pct') && s.near(s.n('C5'), 3800000 / 8900000, 1e-6)],
      ['<code>B13</code>: qoldiq = 1 800 000', s => F(s, 'B13') && s.n('B13') === 1800000],
      ['<code>B14</code>: ЕСЛИ → «Tejamkor oy»', s => F(s, 'B14', 'ЕСЛИ') && eq(s, 'B14', 'Tejamkor oy')],
      ['Xarajatlar bo\'yicha Круговая diagramma', s => s.charts().some(c => c.type === 'pie' && /^A[45]:B10$/.test(c.rg))]
    ],
    sol: s => { s.fill('B3', '=СУММ(B1:B2)'); s.fill('B11', '=СУММ(B5:B10)'); ['5', '6', '7', '8', '9', '10'].forEach(r => s.fill('C' + r, '=B' + r + '/$B$11')); s._fmt('C5:C10', { nf: 'pct' }); s.fill('B13', '=B3-B11'); s.fill('B14', '=ЕСЛИ(B13>0;"Tejamkor oy";"Ortiqcha xarajat")'); s._chart('pie', 'A5:B10'); } }
},
{
  t: `Yakuniy loyiha 2: sinf jurnali`, min: 45,
  key: `Sinf jurnali barcha bo'limlarni birlashtiradi: o'rtacha, yaxlitlash, reyting, baho shkalasi, sanash va shartli formatlash.`,
  theory: M(`Oxirgi loyiha: **choraklik sinf jurnali**. Bu yerda o'quvchilarning 4 fandan baholari bor. Siz quyidagilarni qilasiz:

1. **O'rtacha ball**: =ОКРУГЛ(СРЗНАЧ(B2:E2);1)
2. **Reyting**: =РАНГ(F2;$F$2:$F$11)
3. **Daraja** (ЕСЛИ yoki ВПР bilan):
   - 4,5 va undan yuqori → «A'lochi»
   - 3,5 va undan yuqori → «Yaxshi»
   - qolgani → «Qo'shimcha dars»
4. **Statistika**: nechta a'lochi bor (СЧЁТЕСЛИ).
5. **Shartli formatlash**: 3,5 dan past o'rtachalar qizil.

Bu ko'nikmalar haqiqiy maktab hisobotlarida ishlatiladi. Tabriklaymiz, Excel kursini tugatyapsiz!`),
  quiz: [
    Q(`O'rtachani 1 xonagacha yaxlitlash?`, `=ОКРУГЛ(СРЗНАЧ(B2:E2);1)`, [`=СРЗНАЧ(ОКРУГЛ(B2:E2))`, `=ОКРУГЛ(B2:E2;1)`, `=СРЗНАЧ(B2:E2;1)`]),
    Q(`Reyting formulasi (F2:F11 o'rtachalar)?`, `=РАНГ(F2;$F$2:$F$11)`, [`=РАНГ(F2:F11)`, `=МАКС(F2;F2:F11)`, `=НАИБОЛЬШИЙ(F2;1)`]),
    Q(`A'lochilar sonini sanash (H ustunida daraja)?`, `=СЧЁТЕСЛИ(H2:H11;"A'lochi")`, [`=СЧЁТ(H2:H11;"A'lochi")`, `=СЧЁТЕСЛИ("A'lochi";H2:H11)`, `=СУММЕСЛИ(H2:H11;A'lochi)`]),
    Q(`Past o'rtachalarni qizil qilish uchun?`, `Условное форматирование → Меньше…`, [`Условное форматирование → Больше…`, `Сортировка и фильтр → По цвету`, `Главная → Цвет заливки → Красный`]),
    Q(`4,5 → «A'lochi», 3,5 → «Yaxshi» uchun qaysi funksiya?`, `Ichma-ich ЕСЛИ`, [`СУММ`, `ДЛСТР`, `СЕГОДНЯ`]),
    Q(`Reytingda 1-o'rin kimga beriladi?`, `Eng yuqori o'rtachaga`, [`Eng past o'rtachaga`, `Ismi alifboda birinchiga`, `Jurnalda birinchi turganga`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, F: 80, G: 70, H: 130, J: 150 },
    task: `<ul><li><code>F2:F11</code>: o'rtacha, 1 xonagacha: <code>=ОКРУГЛ(СРЗНАЧ(B2:E2);1)</code></li><li><code>G2:G11</code>: reyting (РАНГ, <code>$F$2:$F$11</code>)</li><li><code>H2:H11</code>: ≥ 4,5 «A'lochi», ≥ 3,5 «Yaxshi», aks holda «Qo'shimcha dars»</li><li><code>K1</code>: a'lochilar soni (СЧЁТЕСЛИ)</li><li><code>F2:F11</code> da 3,5 dan kichiklar qizil (Условное форматирование)</li></ul>`,
    grid: [['O\'quvchi', 'Matematika', 'Fizika', 'Ingliz', 'Tarix', 'O\'rtacha', 'O\'rni', 'Daraja', '', 'A\'lochilar soni:'], [NAMES[0], 5, 4, 5, 5], [NAMES[1], 5, 5, 5, 5], [NAMES[2], 3, 4, 3, 3], [NAMES[3], 4, 5, 4, 4], [NAMES[4], 3, 3, 4, 3], [NAMES[5], 5, 4, 4, 5], [NAMES[6], 4, 4, 3, 4], [NAMES[7], 5, 5, 4, 5], [NAMES[8], 3, 3, 3, 4], [NAMES[9], 4, 5, 5, 4]],
    fmt: { J1: { b: 1 } },
    checks: [
      ['<code>F2:F11</code>: ОКРУГЛ(СРЗНАЧ(...);1)', s => s.all('F2:F11', a => s.uses(a, 'ОКРУГЛ') && s.uses(a, 'СРЗНАЧ')) && s.n('F2') === 4.8 && s.n('F4') === 3.3],
      ['<code>G2:G11</code>: РАНГ, Laylo 1-o\'rinda', s => allF(s, 'G2:G11', 'РАНГ') && s.n('G3') === 1 && s.all('G2:G11', a => s.has(a, '$F$2:$F$11'))],
      ['<code>H2:H11</code>: daraja to\'g\'ri', s => allF(s, 'H2:H11') && eq(s, 'H2', "A'lochi") && eq(s, 'H5', 'Yaxshi') && eq(s, 'H4', "Qo'shimcha dars") && eq(s, 'H8', 'Yaxshi') && eq(s, 'H10', "Qo'shimcha dars")],
      ['<code>K1</code>: a\'lochilar soni СЧЁТЕСЛИ bilan → 5', s => F(s, 'K1', 'СЧЁТЕСЛИ') && s.n('K1') === 5],
      ['3,5 dan kichik o\'rtachalar qizil', s => ['F4', 'F6', 'F10'].every(a => s.cfOf(a) === 'red') && ['F2', 'F5'].every(a => s.cfOf(a) !== 'red')]
    ],
    sol: s => { for (let r = 2; r <= 11; r++) { s.fill('F' + r, '=ОКРУГЛ(СРЗНАЧ(B' + r + ':E' + r + ');1)'); s.fill('G' + r, '=РАНГ(F' + r + ';$F$2:$F$11)'); s.fill('H' + r, '=ЕСЛИ(F' + r + '>=4,5;"A\'lochi";ЕСЛИ(F' + r + '>=3,5;"Yaxshi";"Qo\'shimcha dars"))'); } s.fill('K1', '=СЧЁТЕСЛИ(H2:H11;"A\'lochi")'); s._cf({ rg: 'F2:F11', op: 'lt', a: '3,5', b: '', st: 'red' }); } }
}
);
}
