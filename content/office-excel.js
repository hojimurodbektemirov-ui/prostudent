/* Office bo'limi: Excel (rus tilidagi interfeys). 1–21-darslar. Davomi: office-excel2.js
   Amaliyot: chapda vazifa, o'ngda Excel varag'i (KM.xl). checks: [matn, s => bool], s — varaq API (v, n, f, uses, fmt…). */
{
const M = KM.md, Q = (q, a, w, why) => [q, [a].concat(w), 0, why || ''];
const eq = (s, a, x) => typeof x === 'number' ? s.near(s.n(a), x) : String(s.v(a)).trim().toLowerCase() === String(x).trim().toLowerCase();
const F = (s, a, ...fn) => s.isF(a) && (!fn.length || s.uses(a, ...fn));
const allF = (s, rg, ...fn) => s.all(rg, a => F(s, a, ...fn));
KM.excelHelpers = { eq, F, allF };

KM.kurs({ n: 'excel', sec: 'office', o: 21, stage: 'orta', ic: 'X', tag: 'Office · Excel', free: true, t: 'Microsoft Excel',
  d: `Elektron jadvallar: ma'lumot kiritish, formulalar, СУММ, ЕСЛИ, ВПР, formatlash, saralash, filtr va diagrammalar. Interfeys va funksiyalar rus tilida.`,
  intro: () => '<section class="band ai-intro"><div class="wrap"><div class="ai-mods">' + [
    ['📋', '1. Tanishuv', '1–5-darslar: Excel oynasi, katak manzili, ma\'lumot turlari, tahrirlash va avtoto\'ldirish.'],
    ['🧮', '2. Formulalar', '6–11-darslar: birinchi formula, amallar tartibi, nisbiy va absolyut havolalar, foizlar.'],
    ['∑', '3. Asosiy funksiyalar', '12–17-darslar: СУММ, СРЗНАЧ, МИН, МАКС, СЧЁТ, ОКРУГЛ va funksiyalar ustasi.'],
    ['❓', '4. Mantiq', '18–25-darslar: ЕСЛИ, И, ИЛИ, СЧЁТЕСЛИ, СУММЕСЛИ va xatolar bilan ishlash.'],
    ['🔤', '5. Matn va sana', '26–29-darslar: СЦЕПИТЬ, ЛЕВСИМВ, ПРОПНАЧ, ПСТР, sanalar.'],
    ['🔍', '6. Qidiruv', '30–33-darslar: ВПР, ИНДЕКС, ПОИСКПОЗ va reyting.'],
    ['🎨', '7. Bezash va ma\'lumotlar', '34–40-darslar: formatlash, shartli formatlash, saralash, filtr, diagramma.'],
    ['🏆', '8. Yakuniy loyihalar', '41–42-darslar: oilaviy byudjet va sinf jurnali.']
  ].map(m => '<div class="ai-mod"><span>' + m[0] + '</span><b>' + m[1] + '</b><p>' + m[2] + '</p></div>').join('') + '</div><p class="muted ai-how">Har darsda: nazariya → test → amaliyot. Amaliyotda chapda vazifa, o\'ngda Excel varag\'i turadi. Talablar bajarilishi bilan ✓ belgisi yonadi.</p></div></section>',
  lessons: [
{
  t: `Excel oynasi bilan tanishuv`, min: 20,
  key: `Excel faylini Книга deyiladi, unda varaqlar (Лист) bor. Varaq ustun va satrlardan iborat, ular kesishgan joy katak (ячейка) deyiladi.`,
  theory: M(`**Microsoft Excel** jadvallar bilan ishlaydigan dastur. Unda baholar jurnali, do'kon hisobi, oilaviy byudjet yoki savdo hisobotini tayyorlash mumkin. Excel o'zi hisoblaydi: son o'zgarsa, natija ham darhol o'zgaradi.

Bizning kompyuterlarda Excel **rus tilida**. Shuning uchun tugma nomlarini ruscha o'rganamiz.

| Ruscha | O'zbekcha |
| Книга | Excel fayli (kitob) |
| Лист | Varaq (pastda «Лист1») |
| Лента | Tepadagi tugmalar paneli |
| Вкладка | Lentadagi bo'lim: Главная, Вставка, Формулы, Данные |
| Ячейка | Katak |
| Строка формул | Formula satri (fx yonida) |
| Поле «Имя» | Chap tepadagi katak manzili oynasi |

Asosiy vkladkalar:
- **Главная**: shrift, rang, tekislash, son formati va avtosumma.
- **Вставка**: diagramma va rasm qo'shish.
- **Формулы**: funksiyalar kutubxonasi.
- **Данные**: saralash va filtr.

**Ma'lumot kiritish.** Katakni bosing va yozing, **Enter** bosing. Enter pastdagi katakka o'tkazadi, **Tab** esa o'ngdagisiga o'tkazadi. Yozgan narsangiz formula satrida ham ko'rinadi.

> Maslahat: chap tepadagi «Имя» oynasi doim qaysi katakda turganingizni ko'rsatadi, masalan B3.`),
  quiz: [
    Q(`Excel faylining ruscha nomi qanday?`, `Книга`, [`Лист`, `Ячейка`, `Лента`], `Excel fayli kitob (Книга) deb ataladi, uning ichida varaqlar (Лист) bo'ladi.`),
    Q(`«Ячейка» nima?`, `Katak, ya'ni ustun va satr kesishgan joy`, [`Varaq, ya'ni fayl ichidagi bitta sahifa`, `Lenta, ya'ni tepadagi tugmalar paneli`, `Kitob, ya'ni butun Excel fayli`]),
    Q(`Katakka yozilgandan so'ng Enter bosilsa nima bo'ladi?`, `Ma'lumot saqlanadi va pastdagi katakka o'tiladi`, [`Ma'lumot saqlanadi va o'ngdagi katakka o'tiladi`, `Ma'lumot o'chadi va katak bo'sh qoladi`, `Shu katakning ichida yangi qator ochiladi`], `Enter pastga, Tab esa o'ngga o'tkazadi.`),
    Q(`Shrift va rang tugmalari qaysi vkladkada?`, `Главная`, [`Данные`, `Вставка`, `Формулы`]),
    Q(`«Строка формул» nimani ko'rsatadi?`, `Tanlangan katak ichidagi asl yozuv yoki formulani`, [`Fayldagi barcha varaqlar ro'yxatini`, `Belgilangan kataklar soni va yig'indisini`, `Faylning nomi va saqlangan joyini`]),
    Q(`Chap tepadagi «Имя» oynasida nima yoziladi?`, `Tanlangan katak manzili, masalan B3`, [`Faylning nomi, masalan Kitob1`, `Varaqning nomi, masalan Лист1`, `Foydalanuvchi ismi, masalan Ali`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, C: 110 },
    task: `<p>Jadvalga o'zingiz haqingizda ma'lumot yozing. Katakni bosing, yozing va <b>Enter</b> bosing.</p><p>Namuna sifatida 2-qatorda Ali haqida yozilgan.</p>`,
    grid: [['Ism', 'Yosh', 'Shahar'], ['Ali', 13, 'Toshkent']],
    checks: [
      ['<code>A3</code> katakka ismingizni yozing', s => typeof s.v('A3') === 'string' && s.v('A3').trim().length >= 2],
      ['<code>B3</code> ga yoshingizni son bilan yozing (masalan 12)', s => s.n('B3') >= 6 && s.n('B3') <= 19],
      ['<code>C3</code> ga shahringiz nomini yozing', s => typeof s.v('C3') === 'string' && s.v('C3').trim().length >= 2],
      ['<code>D1</code> ga yangi sarlavha yozing: <b>Sinf</b>', s => eq(s, 'D1', 'Sinf')],
      ['<code>D2</code> ga Alining sinfini yozing: <b>7</b>', s => s.n('D2') === 7]
    ],
    sol: { A3: 'Bobur', B3: 12, C3: 'Samarqand', D1: 'Sinf', D2: 7 },
    tip: `Katakni bir marta bosing va yozishni boshlang. Xato yozsangiz <b>Esc</b> bosing, yozilgan bo'lsa <b>Ctrl+Z</b> (Отменить).` }
},
{
  t: `Katak manzili: ustun va satr`, min: 20,
  key: `Katak manzili ustun harfi va satr raqamidan iborat (B3). Bir nechta katak oralig'i ikki nuqta bilan yoziladi (A1:C4).`,
  theory: M(`Excel varag'ida **ustunlar** (столбцы) harflar bilan belgilanadi: A, B, C… **Satrlar** (строки) esa raqamlar bilan: 1, 2, 3…

Har bir katakning **manzili** (адрес) bor. Avval ustun harfi, keyin satr raqami yoziladi:
- **B3**: B ustun va 3-satr kesishgan joy.
- **D10**: D ustun, 10-satr.

**Oraliq (диапазон)** bir necha katakdan iborat to'rtburchak. U ikki nuqta bilan yoziladi:
- **A1:A5**: A ustunining 1-dan 5-gacha bo'lgan kataklari (5 ta katak).
- **B2:D4**: 3 ustun × 3 satr = 9 ta katak.

Oraliqni belgilash usullari:
1. Sichqonchani bosib turib torting.
2. Birinchi katakni bosing, **Shift** ni bosib turib oxirgisini bosing.
3. **Shift + strelkalar** bilan kengaytiring.

**«Имя» oynasi orqali o'tish.** Chap tepadagi oynaga **F7** deb yozib Enter bossangiz, kursor darhol F7 ga o'tadi.

> Tanlangan katak yashil ramkada bo'ladi, uning ustun harfi va satr raqami ham yashil rangda yonadi.`),
  quiz: [
    Q(`C5 manzili nimani bildiradi?`, `C ustun va 5-satr kesishgan katak`, [`5-ustun va C satr kesishgan katak`, `C dan 5 gacha bo'lgan kataklar`, `C ustundagi dastlabki 5 ta katak`]),
    Q(`A1:A5 oralig'ida nechta katak bor?`, `5`, [`1`, `2`, `6`]),
    Q(`B2:D4 oralig'ida nechta katak bor?`, `9`, [`6`, `8`, `12`], `3 ustun (B, C, D) × 3 satr (2, 3, 4) = 9.`),
    Q(`Ruscha «столбец» nima?`, `Ustun`, [`Satr`, `Katak`, `Varaq`]),
    Q(`Ruscha «строка» nima?`, `Satr (qator)`, [`Ustun`, `Formula`, `Kitob`]),
    Q(`F7 katakka tez o'tish uchun nima qilinadi?`, `«Имя» oynasiga F7 yozib Enter bosiladi`, [`F7 tugmasi bosilib, keyin Enter bosiladi`, `Formula satriga F7 yozib Tab bosiladi`, `Ctrl va F7 tugmalari birga bosiladi`])
  ],
  prac: { type: 'sheet', rows: 22, cols: 10,
    task: `<p>Ko'rsatilgan kataklarga kerakli narsani yozing. Tez o'tish uchun chap tepadagi <b>«Имя»</b> oynasiga manzilni yozib Enter bosing.</p>`,
    grid: [],
    checks: [
      ['<code>B2</code> ga <b>5</b> sonini yozing', s => s.n('B2') === 5],
      ['<code>D4</code> ga <b>10</b> ni yozing', s => s.n('D4') === 10],
      ['<code>F7</code> ga <b>15</b> ni yozing', s => s.n('F7') === 15],
      ['<code>C3</code> ga <b>Salom</b> so\'zini yozing', s => eq(s, 'C3', 'Salom')],
      ['<code>H12</code> ga <b>Tamom</b> so\'zini yozing', s => eq(s, 'H12', 'Tamom')],
      ['<code>A1</code> bo\'sh qolsin', s => s.v('A1') === '']
    ],
    sol: { B2: 5, D4: 10, F7: 15, C3: 'Salom', H12: 'Tamom' } }
},
{
  t: `Ma'lumot turlari: matn, son, sana, foiz`, min: 25,
  key: `Rus tilidagi Excel'da kasr vergul bilan yoziladi (12,5), sana nuqta bilan (01.09.2026). Sonlar o'ngga, matn chapga tekislanadi.`,
  theory: M(`Excel katakka yozilgan narsani o'zi taniydi:

| Tur | Misol | Qayerga tekislanadi |
| Matn | Toshkent | chapga |
| Son | 1250 | o'ngga |
| Kasr son | 12,5 | o'ngga |
| Sana | 01.09.2026 | o'ngga |
| Foiz | 15% | o'ngga |

**Muhim: o'nlik kasr VERGUL bilan yoziladi.** Rus tilidagi Excel'da **12,5** son hisoblanadi. **12.5** esa matn yoki sana bo'lib qolishi mumkin. Bu juda ko'p uchraydigan xato.

**Sana** kun.oy.yil ko'rinishida yoziladi: **01.09.2026**. Excel sanani son sifatida saqlaydi. Shuning uchun sanalarni ayirish mumkin, bunda kunlar farqi chiqadi.

**Foiz**: **15%** deb yozilsa, Excel uni 0,15 son deb saqlaydi va formatni o'zi qo'yadi.

**Sonni matn qilib saqlash**: boshiga apostrof (**'**) qo'yiladi. Masalan **'0091** yozilsa, nol yo'qolmaydi. Telefon kodlari va ID raqamlar uchun kerak.

> Agar katakda **#####** chiqsa, son ustunga sig'magan bo'ladi. Ustun chegarasini kengaytiring.`),
  quiz: [
    Q(`Rus tilidagi Excel'da 12 butun 5 o'ndan qanday yoziladi?`, `12,5`, [`12.5`, `12/5`, `12:5`], `Rus tili sozlamalarida o'nlik ajratgich vergul.`),
    Q(`Sana qanday yoziladi?`, `01.09.2026`, [`2026/09/01 matn sifatida`, `1 sentyabr`, `01-09`]),
    Q(`Son katakda qaysi tomonga tekislanadi?`, `O'ngga`, [`Chapga`, `Markazga`, `Tepaga`]),
    Q(`'0091 yozilsa nima bo'ladi?`, `Matn sifatida 0091 saqlanadi`, [`91 soni bo'lib saqlanadi`, `Excel xato xabarini chiqaradi`, `Formula sifatida hisoblanadi`]),
    Q(`Katakda ##### chiqdi. Sababi nima?`, `Son ustun kengligiga sig'madi`, [`Formulada xato bor`, `Son nolga bo'lingan`, `Katak himoyalangan`]),
    Q(`15% yozilsa Excel ichida qanday son saqlanadi?`, `0,15`, [`15`, `1,5`, `150`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, B: 110 },
    task: `<p>B ustuniga to'g'ri turdagi ma'lumot yozing. Excel ularni qanday taniganini kuzating: son va sana o'ngga suriladi.</p>`,
    grid: [['Nima', 'Qiymat'], ['Narx (kasr son)'], ['Bilimlar kuni (sana)'], ['Chegirma (foiz)'], ['Viloyat kodi (matn)'], ['Sinfdagi o\'quvchilar']],
    checks: [
      ['<code>B2</code>: kasr son <b>12,5</b>', s => s.n('B2') === 12.5],
      ['<code>B3</code>: sana <b>01.09.2026</b>', s => s.n('B3') === KM.xl.toSerial(2026, 9, 1) && s.fmt('B3').nf === 'date'],
      ['<code>B4</code>: foiz <b>15%</b>', s => s.near(s.n('B4'), 0.15, 1e-9) && s.fmt('B4').nf === 'pct'],
      ['<code>B5</code>: nol yo\'qolmasin: <b>0091</b> (apostrof bilan)', s => s.v('B5') === '0091'],
      ['<code>B6</code>: son <b>28</b>', s => s.n('B6') === 28]
    ],
    sol: { B2: '12,5', B3: '01.09.2026', B4: '15%', B5: "'0091", B6: 28 },
    tip: `Kasrni nuqta bilan yozsangiz, Excel uni son deb tanimasligi mumkin. Vergul ishlating: <code>12,5</code>. Nolni saqlash uchun <code>'0091</code> deb yozing.` }
},
{
  t: `Tahrirlash: F2, Delete, nusxa olish, bekor qilish`, min: 25,
  key: `F2 katakni tahrirlashga ochadi, Delete tozalaydi, Ctrl+C/Ctrl+V nusxa ko'chiradi, Ctrl+Z (Отменить) oxirgi amalni bekor qiladi.`,
  theory: M(`Yozilgan ma'lumotni o'zgartirishning bir necha usuli bor:

- Katakni tanlab **yangidan yozish**: eskisi butunlay almashadi.
- **F2** yoki katakni **ikki marta bosish**: ichidagi yozuvni tahrirlash, ya'ni bir harfni tuzatish.
- **Delete**: tanlangan kataklarni tozalash.
- **Esc**: yozayotgan narsani saqlamay chiqish.

**Nusxa olish va ko'chirish** (lentada: Главная → Буфер обмена):

| Tugma | Ruscha | Vazifasi |
| Ctrl+C | Копировать | nusxa olish |
| Ctrl+X | Вырезать | qirqib olish |
| Ctrl+V | Вставить | qo'yish |
| Ctrl+Z | Отменить | bekor qilish |
| Ctrl+Y | Вернуть | qaytarish |

Nusxa olingan oraliq atrofida «yuguruvchi» punktir ramka paydo bo'ladi. Keyin boshqa katakni tanlab **Ctrl+V** bosiladi.

**Ustun kengligi**: ustun harflari orasidagi chiziqni sichqoncha bilan torting.`),
  quiz: [
    Q(`Katak ichidagi yozuvni tahrirlash uchun qaysi tugma bosiladi?`, `F2`, [`F5`, `Delete`, `Esc`]),
    Q(`«Отменить» qaysi tugmalar birikmasi?`, `Ctrl+Z`, [`Ctrl+C`, `Ctrl+V`, `Ctrl+A`]),
    Q(`«Вырезать» nima qiladi?`, `Qirqib oladi: qo'yilgach eski joy bo'shaydi`, [`Nusxa oladi: qo'yilgach eski joyi ham qoladi`, `Tozalaydi: ma'lumot qaytmaydigan bo'lib o'chadi`, `Bekor qiladi: oxirgi amal qaytariladi`]),
    Q(`Delete tugmasi nima qiladi?`, `Tanlangan kataklar ichini tozalaydi`, [`Tanlangan ustunni butunlay o'chiradi`, `Kataklarning faqat rangini o'chiradi`, `Tanlangan varaqni kitobdan o'chiradi`]),
    Q(`Ctrl+V ruscha qanday ataladi?`, `Вставить`, [`Копировать`, `Вырезать`, `Вернуть`]),
    Q(`Yozayotganda saqlamay chiqish uchun nima bosiladi?`, `Esc`, [`Enter`, `Tab`, `F2`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 120 },
    task: `<p>Jadvalda xatolar bor. Ularni tuzating va jadvalning nusxasini yonga ko'chiring.</p>`,
    grid: [['Fan', 'Baho'], ['Matematka', 5], ['Ona tili', 4], ['Informatika', 5], ['Tarih', 3], [], ['XATO QATOR']],
    checks: [
      ['<code>A2</code> dagi xatoni tuzating: <b>Matematika</b> (F2 bilan)', s => eq(s, 'A2', 'Matematika')],
      ['<code>A5</code> ni tuzating: <b>Tarix</b>', s => eq(s, 'A5', 'Tarix')],
      ['<code>A7</code> dagi ortiqcha yozuvni Delete bilan o\'chiring', s => s.v('A7') === ''],
      ['<code>A1:B5</code> jadvalini nusxalab, <code>D1</code> dan boshlab qo\'ying (Ctrl+C, Ctrl+V)', s => ['1', '2', '3', '4', '5'].every(r => String(s.v('D' + r)) === String(s.v('A' + r)) && String(s.v('E' + r)) === String(s.v('B' + r)) && s.v('D' + r) !== '')]
    ],
    sol: { A2: 'Matematika', A5: 'Tarix', A7: '', D1: 'Fan', E1: 'Baho', D2: 'Matematika', E2: 5, D3: 'Ona tili', E3: 4, D4: 'Informatika', E4: 5, D5: 'Tarix', E5: 3 },
    tip: `Avval xatolarni tuzating, keyin <code>A1:B5</code> ni belgilab <b>Ctrl+C</b>, <code>D1</code> ni bosib <b>Ctrl+V</b>. Lentadagi «Копировать» va «Вставить» tugmalari ham ishlaydi.` }
},
{
  t: `Avtoto'ldirish: маркер заполнения`, min: 25,
  key: `Tanlangan katakning pastki o'ng burchagidagi kichik kvadrat «маркер заполнения» deyiladi. Uni tortib ketma-ket sonlar, oylar va kunlarni to'ldirish mumkin.`,
  theory: M(`Tanlangan katak ramkasining **pastki o'ng burchagida kichik kvadrat** bor. U **маркер заполнения** (to'ldirish markeri) deyiladi. Sichqoncha uning ustiga kelganda **qora plyus** shakliga o'tadi.

Uni pastga yoki o'ngga tortsangiz, Excel davomini o'zi yozadi:

| Boshlanishi | Tortilgandan keyin |
| 1 va 2 (ikki katak) | 3, 4, 5, 6… |
| 5 va 10 | 15, 20, 25… |
| Январь | Февраль, Март, Апрель… |
| Понедельник yoki Пн | Вторник, Среда… |
| Hafta 1 | Hafta 2, Hafta 3… |
| 7 (bitta son) | 7, 7, 7… (nusxa) |

Ketma-ket sonlar uchun **ikki katakni** yozib, ikkalasini belgilab tortish kerak. Excel qadamni shulardan aniqlaydi.

**Ikki marta bosish**: markerni ikki marta bossangiz, ustun yonidagi ma'lumot qayergacha borsa, o'sha joygacha o'zi to'ldiradi. Uzun jadvallarda qulay.

> Oy va kun nomlari rus tilida bo'ladi, chunki Excel ro'yxatlari ruscha.`),
  quiz: [
    Q(`«Маркер заполнения» qayerda joylashgan?`, `Tanlangan katakning pastki o'ng burchagida`, [`Tanlangan katakning yuqori chap burchagida`, `Formula satrining chap tomonida`, `Varaq nomining yonida, pastda`]),
    Q(`1, 2, 3… ketma-ketligi uchun nima qilish kerak?`, `1 va 2 ni yozib, ikkalasini belgilab tortish`, [`Faqat 1 ni yozib, katakni pastga tortish`, `1 ni yozib, Ctrl+V ni ko'p marta bosish`, `1 va 3 ni yozib, ikkalasini belgilab tortish`]),
    Q(`«Январь» yozilgan katak pastga tortilsa keyingisi nima?`, `Февраль`, [`Январь`, `Январь2`, `Март`]),
    Q(`Bitta 7 sonini tortsak nima chiqadi?`, `7, 7, 7… nusxa`, [`8, 9, 10… ketma-ketlik`, `14, 21, 28… karrali`, `7, 6, 5… kamayish`]),
    Q(`5 va 10 tortilsa keyingi son?`, `15`, [`11`, `20`, `10`]),
    Q(`Markerni ikki marta bosish nima qiladi?`, `Yonidagi ma'lumot tugagan joygacha to'ldiradi`, [`Varaqning eng oxirgi satrigacha to'ldiradi`, `Katakdagi yozuvni tahrirlashga ochadi`, `Faqat keyingi bitta katakni to'ldiradi`])
  ],
  prac: { type: 'sheet', head: true, w: { B: 100, C: 100 }, rows: 18,
    task: `<p>Jadvalni avtoto'ldirish bilan to'ldiring. Qo'lda yozish shart emas: markerni torting!</p>`,
    grid: [['№', 'Oy', 'Kun', 'Hafta'], [1, 'Январь', 'Пн', 'Hafta 1'], [2]],
    checks: [
      ['A ustunida <code>A2:A13</code> ga 1 dan 12 gacha sonlar', s => [...Array(12)].every((_, i) => s.n('A' + (i + 2)) === i + 1)],
      ['B ustunida <code>B2:B13</code> ga Январь dan Декабрь gacha', s => eq(s, 'B13', 'Декабрь') && eq(s, 'B7', 'Июнь')],
      ['C ustunida <code>C2:C8</code> ga hafta kunlari (Пн … Вс)', s => eq(s, 'C8', 'Вс') && eq(s, 'C4', 'Ср')],
      ['D ustunida <code>D2:D5</code> ga Hafta 1 … Hafta 4', s => eq(s, 'D5', 'Hafta 4')]
    ],
    sol: { 'A2:A13': i => i + 1, 'B2:B13': i => ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'][i], 'C2:C8': i => ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][i], 'D2:D5': i => 'Hafta ' + (i + 1) },
    tip: `A ustuni: <code>A2:A3</code> ni belgilang (1 va 2), pastki o'ng burchakdagi kvadratni 13-satrgacha torting. B ustuni: <code>B2</code> ni tanlab torting.` }
},
{
  t: `Birinchi formula`, min: 25,
  key: `Formula doim = belgisidan boshlanadi. Sonlar o'rniga katak manzillari yoziladi (=B2*C2), shunda son o'zgarsa natija ham o'zgaradi.`,
  theory: M(`**Formula** Excelga hisoblash buyrug'ini beradi. U doim **=** belgisidan boshlanadi.

Arifmetik amallar:

| Belgi | Amal | Misol |
| + | qo'shish | =B2+C2 |
| - | ayirish | =B2-C2 |
| * | ko'paytirish | =B2*C2 |
| / | bo'lish | =B2/C2 |

**Sonni emas, manzilni yozing.** =3000*5 ham ishlaydi, lekin **=B2*C2** to'g'riroq. Narx o'zgarsa, natija o'zi yangilanadi.

**Manzilni sichqoncha bilan qo'yish.** = belgisini yozing va kerakli katakni bosing. Excel manzilni formulaga o'zi qo'shadi. Keyin * yozib, yana katakni bosing va **Enter** bosing.

Katakda **natija** ko'rinadi, **formula satrida** esa formulaning o'zi.

> Kichik harf bilan yozsangiz ham bo'ladi: =b2*c2. Excel uni o'zi =B2*C2 qilib qo'yadi.`),
  quiz: [
    Q(`Formula qaysi belgi bilan boshlanadi?`, `=`, [`+`, `#`, `fx`]),
    Q(`Ko'paytirish belgisi qaysi?`, `*`, [`x`, `·`, `:`]),
    Q(`Nima uchun =3000*5 emas, =B2*C2 yozgan yaxshi?`, `Narx o'zgarsa natija avtomatik yangilanadi`, [`Bunday formula tezroq yoziladi va xotirani tejaydi`, `Excel formulada sonlarni qabul qilmaydi`, `Natija chiroyliroq formatda ko'rinadi`]),
    Q(`Formula yozilgan katakda nima ko'rinadi?`, `Hisoblangan natija`, [`Formulaning o'zi`, `##### belgisi`, `Katak manzillari`]),
    Q(`Bo'lish belgisi qaysi?`, `/`, [`:`, `÷`, `\\`]),
    Q(`B2 da 10, C2 da 4 bo'lsa, =B2-C2 natijasi?`, `6`, [`14`, `40`, `2,5`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, D: 90 },
    task: `<p>Har bir mahsulot uchun <b>Summa = Narx × Soni</b> ni formula bilan hisoblang. Son yozmang, katak manzillarini ishlating.</p><p>Masalan <code>D2</code> ga: <code>=B2*C2</code></p>`,
    grid: [['Mahsulot', 'Narx', 'Soni', 'Summa'], ['Daftar', 3000, 5], ['Ruchka', 2000, 4], ['Qalam', 1500, 6], [], ['Narxlar yig\'indisi']],
    checks: [
      ['<code>D2</code> = B2 × C2 (formula bilan)', s => F(s, 'D2') && s.has('D2', 'B2') && s.n('D2') === 15000],
      ['<code>D3</code> = B3 × C3', s => F(s, 'D3') && s.has('D3', 'B3') && s.n('D3') === 8000],
      ['<code>D4</code> = B4 × C4', s => F(s, 'D4') && s.has('D4', 'B4') && s.n('D4') === 9000],
      ['<code>B6</code>: uchta narxni + bilan qo\'shing (=B2+B3+B4)', s => F(s, 'B6') && s.has('B6', '+') && s.n('B6') === 6500]
    ],
    sol: { D2: '=B2*C2', D3: '=B3*C3', D4: '=B4*C4', B6: '=B2+B3+B4' } }
},
{
  t: `Amallar tartibi va qavslar`, min: 25,
  key: `Excel avval darajani (^), keyin ko'paytirish va bo'lishni, so'ng qo'shish va ayirishni bajaradi. Tartibni o'zgartirish uchun qavs ishlatiladi.`,
  theory: M(`Excel matematikadagi kabi tartibda hisoblaydi:

1. **( )** qavs ichidagi amallar
2. **^** darajaga ko'tarish (=3^2 → 9)
3. **\\*** va **/** ko'paytirish va bo'lish
4. **+** va **-** qo'shish va ayirish

Misollar:
- =2+3*4 → **14**, chunki avval 3*4 bajariladi.
- =(2+3)*4 → **20**, chunki avval qavs ichi.
- =10-4/2 → **8**.
- =(10-4)/2 → **3**.

**Foiz belgisi** formulada ham ishlaydi: =B2*15% bu B2 ning 15 foizi.

**O'rtacha qiymatdagi tipik xato:** =A1+A2+A3/3 noto'g'ri, chunki faqat A3 bo'linadi. To'g'risi: **=(A1+A2+A3)/3**.

> Qavslar soni teng bo'lishi kerak: har bir ( uchun bitta ). Formula satrida Excel juft qavslarni rang bilan ko'rsatadi.`),
  quiz: [
    Q(`=2+3*4 natijasi?`, `14`, [`20`, `24`, `9`]),
    Q(`=(2+3)*4 natijasi?`, `20`, [`14`, `24`, `9`]),
    Q(`Darajaga ko'tarish belgisi?`, `^`, [`**`, `x²`, `pow`]),
    Q(`A1, A2, A3 o'rtachasi uchun to'g'ri formula?`, `=(A1+A2+A3)/3`, [`=A1+A2+A3/3`, `=A1+A2+(A3/3)`, `=/3(A1+A2+A3)`]),
    Q(`=10-4/2 natijasi?`, `8`, [`3`, `6`, `2`]),
    Q(`=2^3 natijasi?`, `8`, [`6`, `5`, `9`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 170 },
    task: `<p>B ustunidagi a, b, c qiymatlari bilan formulalar yozing. Natija B ustunida chiqsin. Qavslarni to'g'ri qo'ying!</p>`,
    grid: [['Qiymat', ''], ['a', 4], ['b', 6], ['c', 2], [], ['(a + b) × c'], ['a + b × c'], ['a kvadrati (a²)'], ['(a + b) / c'], ['a, b, c o\'rtachasi']],
    checks: [
      ['<code>B6</code> = (a + b) × c → 20', s => F(s, 'B6') && s.has('B6', '(') && s.n('B6') === 20],
      ['<code>B7</code> = a + b × c → 16', s => F(s, 'B7') && s.n('B7') === 16],
      ['<code>B8</code> = a² (^ belgisi bilan) → 16', s => F(s, 'B8') && s.has('B8', '^') && s.n('B8') === 16],
      ['<code>B9</code> = (a + b) / c → 5', s => F(s, 'B9') && s.n('B9') === 5],
      ['<code>B10</code> = (a + b + c) / 3 → 4', s => F(s, 'B10') && s.n('B10') === 4]
    ],
    sol: { B6: '=(B2+B3)*B4', B7: '=B2+B3*B4', B8: '=B2^2', B9: '=(B2+B3)/B4', B10: '=(B2+B3+B4)/3' } }
},
{
  t: `Formulani nusxalash: nisbiy havola`, min: 25,
  key: `Formula pastga nusxalanganda manzillar o'zi siljiydi: =B2*C2 keyingi qatorda =B3*C3 bo'ladi. Bunday manzil nisbiy havola deyiladi.`,
  theory: M(`Jadvalda 100 ta mahsulot bo'lsa, formulani 100 marta yozish shart emas. **Bitta formulani yozib, markerni pastga torting.**

Excel formuladagi manzillarni o'zi o'zgartiradi:

| Katak | Formula |
| D2 | =B2*C2 |
| D3 | =B3*C3 |
| D4 | =B4*C4 |

Bunday manzil **nisbiy havola** (относительная ссылка) deyiladi. U «yonimdagi katak» degan ma'noni beradi.

Nusxalash usullari:
1. Markerni pastga **tortish**.
2. Markerni **ikki marta bosish**: yondagi ustunda ma'lumot qayergacha bo'lsa, o'sha joygacha to'ldiriladi.
3. **Ctrl+C** va oraliqni belgilab **Ctrl+V**.

O'ngga nusxalanganda ustun harfi siljiydi: =B2 → =C2 → =D2.

> Tekshirish: formulali katakni tanlang va formula satriga qarang. Har bir qatorda o'z qatori raqami bo'lishi kerak.`),
  quiz: [
    Q(`D2 dagi =B2*C2 D5 ga nusxalansa qanday bo'ladi?`, `=B5*C5`, [`=B2*C2`, `=B3*C3`, `=E5*F5`]),
    Q(`Ruscha «относительная ссылка» nima?`, `Nisbiy havola`, [`Absolyut havola`, `Funksiya`, `Diapazon`]),
    Q(`Formulani pastga tez nusxalash usuli?`, `Markerni tortish yoki ikki marta bosish`, [`Katakni tanlab Enter bosish`, `Har bir satrda qayta yozish`, `F5 tugmasini bosib turish`]),
    Q(`=A1 o'ngga bir katak nusxalansa?`, `=B1`, [`=A2`, `=A1`, `=B2`]),
    Q(`Markerni ikki marta bosish qayergacha to'ldiradi?`, `Yon ustundagi ma'lumot tugagan joygacha`, [`Varaqning eng oxirgi satrigacha`, `Doim faqat 10 ta satrgacha`, `Yangi formula uchragan joygacha`]),
    Q(`Nusxalangan formulani qanday tekshirish mumkin?`, `Katakni tanlab formula satriga qarab`, [`Varaq nomini o'zgartirib ko'rib`, `Katakni o'chirib, natijaga qarab`, `Ustun kengligini o'zgartirib`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 120 },
    task: `<p><code>D2</code> ga bitta formula yozing va uni markerni tortib (yoki ikki marta bosib) <code>D9</code> gacha nusxalang.</p>`,
    grid: [['Mahsulot', 'Narx', 'Soni', 'Summa'], ['Olma', 12000, 3], ['Non', 4000, 5], ['Sut', 9500, 2], ['Guruch', 16000, 4], ['Shakar', 11000, 2], ['Tuxum', 1800, 10], ['Choy', 25000, 1], ['Yog\'', 21000, 2]],
    checks: [
      ['<code>D2</code> ga formula: =B2*C2', s => F(s, 'D2') && s.n('D2') === 36000],
      ['<code>D3:D9</code> formula nusxalangan (har biri formula)', s => allF(s, 'D2:D9')],
      ['<code>D9</code> da o\'z qatori: =B9*C9', s => s.f('D9') === '=B9*C9' && s.n('D9') === 42000],
      ['<code>D10</code> bo\'sh qolsin (ortiqcha tortmang)', s => s.v('D10') === '']
    ],
    sol: { 'D2:D9': '=B2*C2' } }
},
{
  t: `Absolyut havola: $ belgisi`, min: 30,
  key: `$ belgisi manzilni qotiradi: $B$1 nusxalanganda o'zgarmaydi. F4 tugmasi $ belgilarini tez qo'yadi.`,
  theory: M(`Ba'zan formula nusxalanganda bitta katak **o'zgarmasligi** kerak. Masalan, dollar kursi doim **B1** da turadi.

Agar C4 ga =B4*B1 yozib pastga tortsangiz, C5 da =B5***B2** bo'lib qoladi. Bu xato, chunki B2 bo'sh!

Yechim **absolyut havola** (абсолютная ссылка): **$B$1**.
- **$** ustun harfi oldida bo'lsa, ustun qotadi.
- **$** satr raqami oldida bo'lsa, satr qotadi.

| Formula C4 da | C5 ga nusxalanganda |
| =B4*B1 | =B5*B2 (xato) |
| =B4*$B$1 | =B5*$B$1 (to'g'ri) |

**F4 tugmasi**: formulani yozayotganda manzil ustida F4 bossangiz, B1 → $B$1 → B$1 → $B1 → B1 tartibida almashadi.

> Qoida: «Hamma qatorda bir xil katak kerakmi? Unda $ qo'yaman.»`),
  quiz: [
    Q(`$B$1 nusxalanganda nima bo'ladi?`, `O'zgarmaydi`, [`B2 ga aylanadi`, `C1 ga aylanadi`, `O'chib ketadi`]),
    Q(`$ belgisini tez qo'yadigan tugma?`, `F4`, [`F2`, `F9`, `Ctrl+$`]),
    Q(`Ruscha «абсолютная ссылка» nima?`, `Absolyut (qotirilgan) havola`, [`Nisbiy (siljiydigan) havola`, `Aralash (yarim qotgan) havola`, `Tashqi (boshqa fayl) havola`]),
    Q(`B$1 da nima qotirilgan?`, `Faqat satr (1)`, [`Faqat ustun (B)`, `Ikkalasi`, `Hech narsa`]),
    Q(`Kurs B1 da. C4 ga qaysi formula yozilib pastga tortiladi?`, `=B4*$B$1`, [`=B4*B1`, `=$B$4*B1`, `=B$4*B1`]),
    Q(`$A2 da nima qotirilgan?`, `Ustun A`, [`Satr 2`, `Ikkalasi`, `Hech narsa`])
  ],
  prac: { type: 'sheet', w: { A: 130, B: 90, C: 110 },
    task: `<p>Dollar kursi <code>B1</code> katakda. Narxlarni so'mga o'tkazing: <code>C4</code> ga formula yozing va <code>C8</code> gacha torting.</p><p>Kursni absolyut havola bilan oling: <code>$B$1</code></p>`,
    grid: [['Dollar kursi', 12650], [], ['Mahsulot', 'Narx ($)', 'Narx (so\'m)'], ['Kitob', 8], ['Sumka', 25], ['Naushnik', 15], ['Fleshka', 6], ['Sichqoncha', 11]],
    fmt: { 'A3:C3': { b: 1 }, 'A1': { b: 1 } },
    checks: [
      ['<code>C4</code> = B4 × $B$1', s => F(s, 'C4') && s.has('C4', '$B$1') && s.n('C4') === 101200],
      ['<code>C5:C8</code> ga nusxalangan va har birida <code>$B$1</code> bor', s => s.all('C4:C8', a => s.has(a, '$B$1'))],
      ['<code>C8</code> = 11 × 12650 = 139150', s => s.n('C8') === 139150],
      ['Kurs <code>B1</code> 13000 ga o\'zgartirilganda ham to\'g\'ri hisoblashi uchun hamma joyda B1 dan olinsin', s => s.all('C4:C8', a => !/12650/.test(s.f(a)))]
    ],
    sol: { 'C4:C8': '=B4*$B$1' },
    tip: `<code>C4</code> ga <code>=B4*B1</code> yozayotganda kursor B1 ustida turganda <b>F4</b> bosing: <code>$B$1</code> bo'ladi.` }
},
{
  t: `Aralash havola: ko'paytirish jadvali`, min: 30,
  key: `Aralash havolada faqat ustun ($A2) yoki faqat satr (B$1) qotiriladi. Bitta formula butun jadvalni to'ldiradi.`,
  theory: M(`**Aralash havola** (смешанная ссылка) da faqat bir qism qotiriladi:
- **$A2**: ustun A qotgan, satr o'zgaradi.
- **B$1**: satr 1 qotgan, ustun o'zgaradi.

**Ko'paytirish jadvali** bunga eng yaxshi misol. A ustunida 1–9, 1-satrda 1–9 sonlari bor. B2 ga **bitta** formula yoziladi:

**=$A2*B$1**

- $A2: doim A ustunidagi sonni oladi (o'z satri).
- B$1: doim 1-satrdagi sonni oladi (o'z ustuni).

Keyin formulani o'ngga va pastga tortsangiz, butun jadval to'ladi.

| Katak | Formula |
| B2 | =$A2*B$1 |
| C2 | =$A2*C$1 |
| B3 | =$A3*B$1 |
| D5 | =$A5*D$1 |

> F4 ni ketma-ket bosib kerakli ko'rinishni tanlang: B1 → $B$1 → B$1 → $B1.`),
  quiz: [
    Q(`=$A2*B$1 C3 ga nusxalansa?`, `=$A3*C$1`, [`=$A2*C$1`, `=$A3*B$1`, `=A3*C1`]),
    Q(`Ruscha «смешанная ссылка» nima?`, `Aralash havola`, [`Nisbiy havola`, `Absolyut havola`, `Massiv`]),
    Q(`$A2 o'ngga nusxalansa?`, `$A2 o'zgarmaydi`, [`$B2 ga aylanadi`, `$A3 ga aylanadi`, `$B3 ga aylanadi`]),
    Q(`B$1 pastga nusxalansa?`, `B$1 o'zgarmaydi`, [`B$2 ga aylanadi`, `C$1 ga aylanadi`, `C$2 ga aylanadi`]),
    Q(`Ko'paytirish jadvalini to'ldirish uchun nechta formula yoziladi?`, `Bitta, qolgani nusxalanadi`, [`81 ta, har katakka bittadan`, `9 ta, har satrga bittadan`, `18 ta, chetlariga`]),
    Q(`B1 → $B$1 → B$1 → $B1 almashinuvi qaysi tugma bilan?`, `F4`, [`F2`, `Shift`, `Tab`])
  ],
  prac: { type: 'sheet', w: { A: 46, B: 46, C: 46, D: 46, E: 46, F: 46, G: 46, H: 46, I: 46, J: 46 },
    task: `<p>Ko'paytirish jadvalini to'ldiring. <code>B2</code> ga bitta formula yozing: <code>=$A2*B$1</code>. Keyin uni <code>J2</code> gacha o'ngga, so'ng <code>B2:J2</code> ni <code>J10</code> gacha pastga torting.</p>`,
    grid: [['×', 1, 2, 3, 4, 5, 6, 7, 8, 9], [1], [2], [3], [4], [5], [6], [7], [8], [9]],
    fmt: { 'A1:J1': { b: 1, bg: '#E2EFDA', al: 'c' }, 'A2:A10': { b: 1, bg: '#E2EFDA', al: 'c' } },
    checks: [
      ['<code>B2</code> da aralash havolali formula: <code>=$A2*B$1</code>', s => s.f('B2') === '=$A2*B$1'],
      ['Butun <code>B2:J10</code> formulalar bilan to\'ldi', s => allF(s, 'B2:J10')],
      ['<code>J10</code> = 81 va <code>F7</code> = 30', s => s.n('J10') === 81 && s.n('F7') === 30],
      ['<code>E4</code> formulasi <code>=$A4*E$1</code>', s => s.f('E4') === '=$A4*E$1']
    ],
    sol: { 'B2:J10': '=$A2*B$1' } }
},
{
  t: `Foizlarni hisoblash`, min: 30,
  key: `Sonning foizi: =B2*C2 (C2 da 10%). Chegirmadan keyingi narx: =B2-B2*C2 yoki =B2*(1-C2). Ulush: =qism/jami va Процентный format.`,
  theory: M(`Excel'da **10%** aslida **0,1** soni. Shuning uchun foiz bilan hisoblash oddiy ko'paytirish:

| Nima kerak | Formula |
| Narxning 10 foizi | =B2*10% yoki =B2*C2 (C2 = 10%) |
| Chegirmadan keyingi narx | =B2-B2*C2 yoki =B2*(1-C2) |
| Narx 15% oshsa | =B2*(1+15%) |
| Ulush (qancha foizi) | =B2/B10, keyin Процентный format |

**Процентный формат**: Главная → Число bo'limidagi **%** tugmasi. 0,25 → 25% ko'rinishga keladi.

**Misol.** Ko'ylak 200 000 so'm, chegirma 20%.
- Chegirma summasi: =200000*20% = 40 000
- Yangi narx: =200000-40000 = 160 000

> Foizni ikki marta hisoblamang: C2 da 20% bo'lsa, =B2*C2/100 yozmang, chunki 20% allaqachon 0,2.`),
  quiz: [
    Q(`Excel'da 25% qanday son?`, `0,25`, [`25`, `2,5`, `0,025`]),
    Q(`B2 narx, C2 chegirma foizi. Chegirma summasi?`, `=B2*C2`, [`=B2*C2/100`, `=B2+C2`, `=C2/B2`]),
    Q(`Chegirmadan keyingi narx?`, `=B2*(1-C2)`, [`=B2*C2`, `=B2-C2`, `=B2/(1-C2)`]),
    Q(`Ulushni foizda ko'rsatish uchun qaysi format?`, `Процентный`, [`Денежный`, `Дата`, `Текстовый`]),
    Q(`200 000 ning 15% i?`, `30 000`, [`15 000`, `3 000`, `20 000`]),
    Q(`Narx 10% oshsa yangi narx formulasi?`, `=B2*(1+10%)`, [`=B2+10`, `=B2*10%`, `=B2-10%`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 110, D: 110, E: 100 },
    task: `<p>Do'kondagi chegirmalarni hisoblang. D ustuni: chegirma summasi (Narx × Chegirma). E ustuni: yangi narx (Narx − chegirma summasi). 2-qatorga yozib, 5-qatorgacha torting.</p>`,
    grid: [['Mahsulot', 'Narx', 'Chegirma', 'Chegirma summasi', 'Yangi narx'], ['Ko\'ylak', 200000, '20%'], ['Krossovka', 450000, '10%'], ['Sumka', 180000, '25%'], ['Kepka', 60000, '5%']],
    checks: [
      ['<code>D2:D5</code>: chegirma summasi formulasi (=B2*C2)', s => allF(s, 'D2:D5') && s.n('D2') === 40000 && s.n('D4') === 45000],
      ['<code>E2:E5</code>: yangi narx formulasi', s => allF(s, 'E2:E5') && s.n('E2') === 160000 && s.n('E3') === 405000],
      ['<code>E5</code> = 57 000', s => s.n('E5') === 57000],
      ['<code>D7</code>: jami chegirma summasi (=D2+D3+D4+D5)', s => F(s, 'D7') && s.n('D7') === 133000]
    ],
    sol: { 'D2:D5': '=B2*C2', 'E2:E5': '=B2-D2', D7: '=D2+D3+D4+D5' } }
},
{
  t: `СУММ va Автосумма`, min: 25,
  key: `=СУММ(B2:B7) oraliqdagi sonlarni qo'shadi. Lentadagi Σ «Автосумма» tugmasi (Alt+=) formulani o'zi yozadi.`,
  theory: M(`Ko'p sonni qo'shish uchun =B2+B3+B4+… deb yozish noqulay. Buning uchun **funksiya** bor:

**=СУММ(B2:B7)**: B2 dan B7 gacha bo'lgan hamma sonlarni qo'shadi.

Funksiya qanday yoziladi:
- **=** belgisi
- funksiya nomi: **СУММ** (rus tilida)
- qavs ichida **argumentlar**: oraliq yoki sonlar

Bir nechta oraliq **nuqtali vergul (;)** bilan ajratiladi: **=СУММ(B2:B7;D2:D7)**.

**Автосумма (Σ).** Главная → Редактирование → **Σ Автосумма**, yoki **Alt+=** tugmalari:
1. Ustun ostidagi bo'sh katakni tanlang.
2. Σ ni bosing: Excel =СУММ(...) ni yozib, oraliqni o'zi tanlaydi.
3. Oraliq to'g'ri bo'lsa, Enter bosing.

Σ yonidagi ▾ menyusida boshqa funksiyalar ham bor: **Среднее** (o'rtacha), **Число** (soni), **Максимум**, **Минимум**.

> Ingliz tilidagi Excel'da bu funksiya SUM deyiladi, bizda esa **СУММ**.`),
  quiz: [
    Q(`B2 dan B7 gacha yig'indi formulasi?`, `=СУММ(B2:B7)`, [`=СУММ(B2;B7)`, `=СУММ B2-B7`, `=B2:B7`], `B2;B7 faqat ikki katakni qo'shadi, B2:B7 esa butun oraliqni.`),
    Q(`Rus tilidagi Excel'da argumentlar qanday ajratiladi?`, `; (nuqtali vergul)`, [`, (oddiy vergul)`, `: (ikki nuqta)`, `. (nuqta belgisi)`]),
    Q(`Avtosumma tugmalar birikmasi?`, `Alt+=`, [`Ctrl+S`, `Shift+=`, `F4`]),
    Q(`Σ menyusidagi «Среднее» nima?`, `O'rtacha qiymat`, [`Yig'indi`, `Eng kattasi`, `Soni`]),
    Q(`=СУММ(A1:A3;C1) nechta katakni qo'shadi?`, `4`, [`3`, `2`, `6`]),
    Q(`Ingliz tilidagi SUM funksiyasi bizda qanday?`, `СУММ`, [`СУМ`, `ИТОГ`, `ПЛЮС`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 100, B: 110, C: 100, D: 90 },
    task: `<p>Oilaning yarim yillik xarajatlari. D ustunida har oylik jami, 8-satrda har ustun jami bo'lsin. <b>СУММ</b> funksiyasi yoki <b>Σ Автосумма</b> dan foydalaning.</p>`,
    grid: [['Oy', 'Oziq-ovqat', 'Transport', 'Jami'], ['Январь', 2400000, 450000], ['Февраль', 2250000, 400000], ['Март', 2600000, 520000], ['Апрель', 2300000, 480000], ['Май', 2500000, 500000], ['Июнь', 2700000, 380000], ['Jami']],
    fmt: { 'A8:D8': { b: 1 } },
    checks: [
      ['<code>D2:D7</code>: har oy jami СУММ bilan (=СУММ(B2:C2))', s => allF(s, 'D2:D7', 'СУММ') && s.n('D2') === 2850000 && s.n('D7') === 3080000],
      ['<code>B8</code>: oziq-ovqat jami (СУММ)', s => F(s, 'B8', 'СУММ') && s.n('B8') === 14750000],
      ['<code>C8</code>: transport jami (СУММ)', s => F(s, 'C8', 'СУММ') && s.n('C8') === 2730000],
      ['<code>D8</code>: yarim yillik umumiy xarajat', s => F(s, 'D8') && s.n('D8') === 17480000]
    ],
    sol: { 'D2:D7': '=СУММ(B2:C2)', 'B8:D8': '=СУММ(B2:B7)' } }
},
{
  t: `СРЗНАЧ: o'rtacha qiymat`, min: 25,
  key: `=СРЗНАЧ(B2:E2) oraliqdagi sonlarning o'rtachasini hisoblaydi. Bo'sh kataklar va matn hisobga olinmaydi.`,
  theory: M(`**СРЗНАЧ** (o'rtacha qiymat, inglizcha AVERAGE) sonlar yig'indisini ularning soniga bo'ladi.

**=СРЗНАЧ(B2:E2)** bu =(B2+C2+D2+E2)/4 bilan bir xil, lekin qisqaroq va xavfsizroq.

Xususiyatlari:
- **Bo'sh kataklar hisobga olinmaydi.** O'quvchi bir fandan baho olmagan bo'lsa, o'rtacha buzilmaydi.
- **Matn ham hisobga olinmaydi.**
- **0** esa hisobga olinadi, chunki u son.

O'rtacha ko'pincha uzun kasr bo'lib chiqadi (4,333333). Uni chiroyli ko'rsatish uchun **Уменьшить разрядность** (,00→,0) tugmasidan foydalaning yoki keyingi darslarda o'rganiladigan **ОКРУГЛ** funksiyasini ishlating.

**Avtosumma orqali**: Σ ▾ → **Среднее**.

> Satr bo'yicha o'rtacha (bitta o'quvchi) =СРЗНАЧ(B2:E2), ustun bo'yicha (bitta fan) =СРЗНАЧ(B2:B7).`),
  quiz: [
    Q(`O'rtacha qiymat funksiyasi?`, `СРЗНАЧ`, [`СРЕДНЕЕ`, `СУММ`, `AVERAGEIF`]),
    Q(`5, 4, bo'sh katak, 3: СРЗНАЧ natijasi?`, `4`, [`3`, `12`, `2,4`], `Bo'sh katak hisobga olinmaydi: (5+4+3)/3 = 4.`),
    Q(`0 soni o'rtachaga ta'sir qiladimi?`, `Ha, 0 son sifatida hisobga olinadi`, [`Yo'q, 0 bo'sh katak kabi tashlab ketiladi`, `Yo'q, faqat 1 dan katta sonlar olinadi`, `Ha, lekin formula xato beradi`]),
    Q(`=СРЗНАЧ(B2:E2) ga teng formula?`, `=(B2+C2+D2+E2)/4`, [`=B2+C2+D2+E2/4`, `=СУММ(B2:E2)*4`, `=B2:E2/4`]),
    Q(`Avtosumma menyusida o'rtacha qanday ataladi?`, `Среднее`, [`Число`, `Максимум`, `Сумма`]),
    Q(`Kasr xonalarni kamaytirish tugmasi?`, `Уменьшить разрядность`, [`Увеличить разрядность`, `Формат с разделителями`, `Объединить ячейки`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 120, F: 100 },
    task: `<p>Sinf jurnali. F ustunida har bir o'quvchining o'rtacha bahosi, 8-satrda har bir fanning o'rtachasi bo'lsin. <b>СРЗНАЧ</b> funksiyasini ishlating.</p>`,
    grid: [['O\'quvchi', 'Matematika', 'Fizika', 'Ingliz tili', 'Tarix', 'O\'rtacha'], ['Aliyev Bobur', 5, 4, 5, 4], ['Karimova Laylo', 5, 5, 5, 5], ['Saidov Jasur', 3, 4, 3, 4], ['Rahimova Malika', 4, 5, 4, ''], ['Toshev Sardor', 4, 3, 4, 3], ['Nazarova Dilnoza', 5, 4, 4, 5], ['Fan o\'rtachasi']],
    fmt: { 'A8:F8': { b: 1 } },
    checks: [
      ['<code>F2:F7</code>: o\'quvchi o\'rtachasi (=СРЗНАЧ(B2:E2))', s => allF(s, 'F2:F7', 'СРЗНАЧ') && s.n('F2') === 4.5 && s.n('F3') === 5],
      ['<code>F5</code> da bo\'sh katak hisobga olinmagan: 4,33', s => s.near(s.n('F5'), 13 / 3)],
      ['<code>B8:E8</code>: fan o\'rtachasi', s => allF(s, 'B8:E8', 'СРЗНАЧ') && s.near(s.n('B8'), 26 / 6) && s.near(s.n('E8'), 4.2)]
    ],
    sol: { 'F2:F7': '=СРЗНАЧ(B2:E2)', 'B8:E8': '=СРЗНАЧ(B2:B7)' } }
},
{
  t: `МИН va МАКС`, min: 20,
  key: `=МАКС(B2:B8) eng katta, =МИН(B2:B8) eng kichik sonni topadi. Ular farqi (МАКС−МИН) qiymatlar qanchalik tarqalganini ko'rsatadi.`,
  theory: M(`- **МАКС** (MAX): oraliqdagi **eng katta** son.
- **МИН** (MIN): oraliqdagi **eng kichik** son.

Misollar:
- =МАКС(B2:B8): haftadagi eng issiq kun harorati.
- =МИН(C2:C30): eng arzon narx.
- =МАКС(B2:B8)-МИН(B2:B8): **farq** (размах), ya'ni eng katta va eng kichik orasidagi oraliq.

Funksiyalarni formulada **birlashtirish** mumkin: **=МАКС(B2:B8)-МИН(B2:B8)**.

**Manfiy sonlar** ham to'g'ri ishlaydi: -5 bilan 3 dan МИН → -5.

Bo'sh kataklar va matn e'tiborga olinmaydi.

> Avtosumma menyusida ular **Максимум** va **Минимум** deb yozilgan.`),
  quiz: [
    Q(`Eng katta sonni topuvchi funksiya?`, `МАКС`, [`МИН`, `БОЛЬШЕ`, `СУММ`]),
    Q(`=МИН(3;-2;7) natijasi?`, `-2`, [`3`, `7`, `0`]),
    Q(`Eng katta va eng kichik farqi formulasi?`, `=МАКС(B2:B8)-МИН(B2:B8)`, [`=МИН(B2:B8)-МАКС(B2:B8)`, `=МАКС(B2:B8)+МИН(B2:B8)`, `=МАКС(B2:B8-МИН)`]),
    Q(`Avtosumma menyusida МИН qanday yozilgan?`, `Минимум`, [`Число`, `Среднее`, `Наименьший`]),
    Q(`МАКС bo'sh kataklarni nima qiladi?`, `E'tiborga olmaydi`, [`0 deb hisoblaydi`, `#ЗНАЧ! xatosini beradi`, `1 deb hisoblaydi`]),
    Q(`=МАКС(10;25;8) natijasi?`, `25`, [`10`, `8`, `43`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 160 },
    task: `<p>Bir haftalik havo harorati berilgan. Pastdagi kataklarga formulalar yozing.</p>`,
    grid: [['Kun', 'Harorat (°C)'], ['Понедельник', 4], ['Вторник', -2], ['Среда', 1], ['Четверг', 7], ['Пятница', 9], ['Суббота', 3], ['Воскресенье', -5], [], ['Eng issiq'], ['Eng sovuq'], ['Farq (МАКС−МИН)'], ['O\'rtacha']],
    fmt: { 'A10:A13': { b: 1 } },
    checks: [
      ['<code>B10</code>: МАКС bilan eng issiq harorat', s => F(s, 'B10', 'МАКС') && s.n('B10') === 9],
      ['<code>B11</code>: МИН bilan eng sovuq harorat', s => F(s, 'B11', 'МИН') && s.n('B11') === -5],
      ['<code>B12</code>: farq = 14 (formula bilan)', s => F(s, 'B12') && s.n('B12') === 14],
      ['<code>B13</code>: o\'rtacha harorat (СРЗНАЧ)', s => F(s, 'B13', 'СРЗНАЧ') && s.near(s.n('B13'), 17 / 7)]
    ],
    sol: { B10: '=МАКС(B2:B8)', B11: '=МИН(B2:B8)', B12: '=B10-B11', B13: '=СРЗНАЧ(B2:B8)' } }
},
{
  t: `СЧЁТ, СЧЁТЗ va СЧИТАТЬПУСТОТЫ`, min: 25,
  key: `СЧЁТ faqat sonli kataklarni, СЧЁТЗ bo'sh bo'lmagan barcha kataklarni, СЧИТАТЬПУСТОТЫ bo'sh kataklarni sanaydi.`,
  theory: M(`Sanash uchun uchta funksiya bor:

| Funksiya | Nimani sanaydi | Inglizcha |
| **СЧЁТ** | faqat **sonli** kataklar | COUNT |
| **СЧЁТЗ** | **bo'sh bo'lmagan** hamma kataklar (son, matn) | COUNTA |
| **СЧИТАТЬПУСТОТЫ** | **bo'sh** kataklar | COUNTBLANK |

**Misol.** Test natijalari jurnalida:
- =СЧЁТЗ(A2:A11): ro'yxatda nechta o'quvchi bor.
- =СЧЁТ(B2:B11): nechtasi ball olgan (son yozilgan).
- =СЧИТАТЬПУСТОТЫ(B2:B11): nechtasida hali natija yo'q.

Agar katakda «kelmadi» deb **matn** yozilgan bo'lsa, СЧЁТ uni sanamaydi, СЧЁТЗ esa sanaydi.

> «Ё» harfini yozish qiyin bo'lsa, **СЧЕТ** deb yozsangiz ham bo'ladi.`),
  quiz: [
    Q(`Faqat sonli kataklarni sanovchi funksiya?`, `СЧЁТ`, [`СЧЁТЗ`, `СУММ`, `СЧИТАТЬПУСТОТЫ`]),
    Q(`Matn yozilgan katakni qaysi funksiya sanaydi?`, `СЧЁТЗ`, [`СЧЁТ`, `МАКС`, `СРЗНАЧ`]),
    Q(`5, «kelmadi», bo'sh, 4: СЧЁТ natijasi?`, `2`, [`3`, `4`, `1`]),
    Q(`O'sha oraliqda СЧЁТЗ natijasi?`, `3`, [`2`, `4`, `1`]),
    Q(`Bo'sh kataklarni sanovchi funksiya?`, `СЧИТАТЬПУСТОТЫ`, [`ПУСТО`, `СЧЁТ`, `ЕПУСТО`]),
    Q(`Avtosumma menyusidagi «Число» qaysi funksiya?`, `СЧЁТ`, [`СУММ`, `СЧЁТЗ`, `МАКС`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, D: 190 },
    task: `<p>Test natijalari jurnali. Ba'zi o'quvchilar kelmagan, ba'zilarida hali ball yo'q. E ustuniga sanash formulalarini yozing.</p>`,
    grid: [['O\'quvchi', 'Ball', '', 'Ko\'rsatkich', 'Natija'], ['Aliyev Bobur', 85, '', 'Jami o\'quvchilar'], ['Karimova Laylo', 92, '', 'Ball olganlar'], ['Saidov Jasur', 'kelmadi', '', 'Hali bo\'sh'], ['Rahimova Malika', 77, '', 'O\'rtacha ball'], ['Toshev Sardor'], ['Nazarova Dilnoza', 64], ['Umarov Aziz', 'kelmadi'], ['Yusupova Zarina', 88], ['Ergashev Nodir'], ['Qodirova Sevara', 71]],
    fmt: { 'D2:D5': { b: 1 } },
    checks: [
      ['<code>E2</code>: jami o\'quvchilar soni (СЧЁТЗ A2:A11) → 10', s => F(s, 'E2', 'СЧЁТЗ') && s.n('E2') === 10],
      ['<code>E3</code>: ball olganlar (СЧЁТ B2:B11) → 6', s => F(s, 'E3', 'СЧЁТ') && s.n('E3') === 6],
      ['<code>E4</code>: hali bo\'sh (СЧИТАТЬПУСТОТЫ) → 2', s => F(s, 'E4', 'СЧИТАТЬПУСТОТЫ') && s.n('E4') === 2],
      ['<code>E5</code>: ball olganlarning o\'rtachasi (СРЗНАЧ) → 79,5', s => F(s, 'E5', 'СРЗНАЧ') && s.n('E5') === 79.5]
    ],
    sol: { E2: '=СЧЁТЗ(A2:A11)', E3: '=СЧЁТ(B2:B11)', E4: '=СЧИТАТЬПУСТОТЫ(B2:B11)', E5: '=СРЗНАЧ(B2:B11)' } }
},
{
  t: `ОКРУГЛ: yaxlitlash`, min: 25,
  key: `=ОКРУГЛ(x;n) sonni n xonagacha yaxlitlaydi. n=0 butungacha, n=-2 yuzlikkacha. ОКРУГЛВВЕРХ doim yuqoriga, ОКРУГЛВНИЗ doim pastga yaxlitlaydi.`,
  theory: M(`**Format bilan yaxlitlash** va **funksiya bilan yaxlitlash** farqli narsa:
- **Уменьшить разрядность** tugmasi faqat **ko'rinishni** o'zgartiradi. Ichida 3,3333 qoladi va keyingi hisoblarga to'liq son ketadi.
- **ОКРУГЛ** funksiyasi esa sonning **o'zini** yaxlitlaydi.

**=ОКРУГЛ(son; xonalar_soni)**

| Formula | Natija |
| =ОКРУГЛ(3,14159;2) | 3,14 |
| =ОКРУГЛ(2,5;0) | 3 |
| =ОКРУГЛ(83333;-3) | 83 000 (mingtalikkacha) |

**Manfiy xona soni** butun qismni yaxlitlaydi: -1 o'nlikkacha, -2 yuzlikkacha, -3 minglikkacha.

**Doim yuqoriga yoki pastga:**
- **ОКРУГЛВВЕРХ**: doim yuqoriga. Masalan, 23 o'quvchiga 4 kishilik stol: =ОКРУГЛВВЕРХ(23/4;0) → 6 stol.
- **ОКРУГЛВНИЗ**: doim pastga.

> Funksiya ichida formula bo'lishi mumkin: **=ОКРУГЛ(B1/3;0)**.`),
  quiz: [
    Q(`=ОКРУГЛ(4,567;1) natijasi?`, `4,6`, [`4,5`, `5`, `4,57`]),
    Q(`=ОКРУГЛ(1250;-2) natijasi?`, `1300`, [`1200`, `1250`, `13`]),
    Q(`Doim yuqoriga yaxlitlovchi funksiya?`, `ОКРУГЛВВЕРХ`, [`ОКРУГЛВНИЗ`, `ОКРУГЛ`, `ЦЕЛОЕ`]),
    Q(`«Уменьшить разрядность» tugmasi nimani o'zgartiradi?`, `Faqat ko'rinishni, son o'zi o'zgarmaydi`, [`Sonning o'zini, ortiqcha xonalar o'chadi`, `Faqat formulani, natija o'zgarmaydi`, `Katak kengligini, son qisqarmaydi`]),
    Q(`23 o'quvchi uchun 4 kishilik nechta stol kerak?`, `6, ya'ni ОКРУГЛВВЕРХ(23/4;0)`, [`5, ya'ni ОКРУГЛ(23/4;0)-1`, `5, ya'ni ОКРУГЛВНИЗ(23/4;0)`, `5,75, ya'ni 23/4`]),
    Q(`=ОКРУГЛВНИЗ(7,9;0) natijasi?`, `7`, [`8`, `7,9`, `0`])
  ],
  prac: { type: 'sheet', w: { A: 120, B: 110, C: 120, D: 130 },
    task: `<p>Sayohat narxi odamlar soniga bo'linadi. B ustuni: aniq ulush (<code>=$B$1/A4</code>). C: so'mgacha yaxlitlangan (<code>ОКРУГЛ</code>, 0 xona). D: yuzlikkacha yuqoriga (<code>ОКРУГЛВВЕРХ</code>, −2 xona). 4-qatorga yozib, 6-qatorgacha torting.</p>`,
    grid: [['Umumiy summa', 250000], [], ['Odamlar', 'Har biriga', 'ОКРУГЛ (0)', 'ОКРУГЛВВЕРХ (−2)'], [3], [7], [9]],
    fmt: { 'A3:D3': { b: 1 }, A1: { b: 1 } },
    checks: [
      ['<code>B4:B6</code>: =$B$1/A4', s => allF(s, 'B4:B6') && s.near(s.n('B5'), 250000 / 7)],
      ['<code>C4:C6</code>: ОКРУГЛ bilan butungacha', s => allF(s, 'C4:C6', 'ОКРУГЛ') && s.n('C4') === 83333 && s.n('C5') === 35714],
      ['<code>D4:D6</code>: ОКРУГЛВВЕРХ bilan yuzlikkacha', s => allF(s, 'D4:D6', 'ОКРУГЛВВЕРХ') && s.n('D4') === 83400 && s.n('D6') === 27800]
    ],
    sol: { 'B4:B6': '=$B$1/A4', 'C4:C6': '=ОКРУГЛ(B4;0)', 'D4:D6': '=ОКРУГЛВВЕРХ(B4;-2)' } }
},
{
  t: `Funksiyalar ustasi va ichma-ich funksiya`, min: 25,
  key: `«Вставить функцию» (fx) kerakli funksiyani topishga yordam beradi. Funksiya ichida boshqa funksiya bo'lishi mumkin: =ОКРУГЛ(СРЗНАЧ(B2:B8);0).`,
  theory: M(`**Funksiya qayerdan topiladi?**
- Formula satri yonidagi **fx** tugmasi (**Вставить функцию**, Shift+F3).
- **Формулы** vkladkasi → **Библиотека функций**: Математические, Статистические, Логические, Текстовые, Дата и время, Ссылки и массивы.

Funksiya nomini yozib **(** ochsangiz, katak ostida **maslahat** chiqadi:
*СУММ(число1; [число2]; …)*. Kvadrat qavsdagi argumentlar majburiy emas.

**Ichma-ich funksiya.** Bir funksiyaning natijasi boshqasiga argument bo'ladi:
- =ОКРУГЛ(СРЗНАЧ(B2:B8);0): o'rtachani hisoblab, butungacha yaxlitlaydi.
- =МАКС(B2:B8)-МИН(B2:B8)

Excel ichkaridagi funksiyani birinchi hisoblaydi.

**Holat satri (status bar).** Bir nechta sonli katakni belgilasangiz, pastda **Среднее**, **Количество**, **Сумма** chiqadi. Formula yozmasdan tez tekshirish uchun qulay.`),
  quiz: [
    Q(`«Вставить функцию» tugmasi qayerda?`, `Formula satri yonida (fx)`, [`Varaq nomi yonida (+)`, `Holat satrida (100%)`, `Oyna tepasida (Файл)`]),
    Q(`=ОКРУГЛ(СРЗНАЧ(B2:B8);0) da avval nima hisoblanadi?`, `СРЗНАЧ`, [`ОКРУГЛ`, `Ikkalasi bir vaqtda`, `0`]),
    Q(`Funksiya maslahatida [число2] kvadrat qavsda. Bu nimani bildiradi?`, `Bu argument majburiy emas`, [`Bu argument albatta matn bo'ladi`, `Bu argument xato yozilgan`, `Bu argument doim nolga teng`]),
    Q(`Kataklarni belgilaganda holat satrida nima chiqadi?`, `Среднее, Количество, Сумма`, [`Ячейка, Строка, Столбец`, `Формула, Функция, Ссылка`, `Шрифт, Размер, Цвет`]),
    Q(`ЕСЛИ funksiyasi qaysi kategoriyada?`, `Логические`, [`Математические`, `Текстовые`, `Дата и время`]),
    Q(`СРЗНАЧ qaysi kategoriyada?`, `Статистические`, [`Логические`, `Текстовые`, `Ссылки и массивы`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 170, B: 110 },
    task: `<p>Kichik do'konning bir haftalik savdosi. Hisobot qatorlarini to'ldiring. Funksiyalarni <b>Формулы</b> vkladkasidan yoki <b>fx</b> orqali qo'yib ko'ring.</p>`,
    grid: [['Kun', 'Savdo (so\'m)'], ['Понедельник', 1250000], ['Вторник', 980000], ['Среда', 1430000], ['Четверг', 1105000], ['Пятница', 1675000], ['Суббота', 2210000], ['Воскресенье', 1890000], [], ['Haftalik jami'], ['O\'rtacha (butungacha)'], ['Eng yaxshi kun savdosi'], ['Ish kunlari soni']],
    fmt: { 'A10:A13': { b: 1 } },
    checks: [
      ['<code>B10</code>: СУММ → 10 540 000', s => F(s, 'B10', 'СУММ') && s.n('B10') === 10540000],
      ['<code>B11</code>: ichma-ich =ОКРУГЛ(СРЗНАЧ(...);0)', s => s.uses('B11', 'ОКРУГЛ') && s.uses('B11', 'СРЗНАЧ') && s.n('B11') === 1505714],
      ['<code>B12</code>: МАКС → 2 210 000', s => F(s, 'B12', 'МАКС') && s.n('B12') === 2210000],
      ['<code>B13</code>: СЧЁТ → 7', s => F(s, 'B13', 'СЧЁТ') && s.n('B13') === 7]
    ],
    sol: { B10: '=СУММ(B2:B8)', B11: '=ОКРУГЛ(СРЗНАЧ(B2:B8);0)', B12: '=МАКС(B2:B8)', B13: '=СЧЁТ(B2:B8)' } }
},
{
  t: `ЕСЛИ: shartli formula`, min: 30,
  key: `=ЕСЛИ(shart; rost_bo'lsa; yolg'on_bo'lsa). Masalan, =ЕСЛИ(B2>=60;"O'tdi";"Yiqildi").`,
  theory: M(`**ЕСЛИ** (inglizcha IF) shartni tekshiradi va ikkita javobdan birini tanlaydi:

**=ЕСЛИ(лог_выражение; значение_если_истина; значение_если_ложь)**

O'zbekcha aytganda: **=ЕСЛИ(shart; shart bajarilsa; bajarilmasa)**

**Misol.** 60 va undan yuqori ball «O'tdi», qolgani «Yiqildi»:

**=ЕСЛИ(B2>=60;"O'tdi";"Yiqildi")**

Qoidalar:
- **Matn qo'shtirnoq ichida** yoziladi: "O'tdi".
- Son qo'shtirnoqsiz yoziladi: =ЕСЛИ(B2>100;1;0).
- Argumentlar **;** bilan ajratiladi.

Taqqoslash belgilari: **>**, **<**, **>=** (katta yoki teng), **<=**, **=** (teng), **<>** (teng emas).

> Natija sifatida formula ham qaytishi mumkin: =ЕСЛИ(B2>1000000;B2*10%;0).`),
  quiz: [
    Q(`ЕСЛИ funksiyasida nechta argument bor?`, `3: shart, rost bo'lsa, yolg'on bo'lsa`, [`2: shart va rost bo'lsa`, `1: faqat shartning o'zi`, `4: shart, rost, yolg'on, xato`]),
    Q(`B2 = 55 bo'lsa =ЕСЛИ(B2>=60;"O'tdi";"Yiqildi") natijasi?`, `Yiqildi`, [`O'tdi`, `55`, `ЛОЖЬ`]),
    Q(`Matn formulada qanday yoziladi?`, `Qo'shtirnoq ichida: "O'tdi"`, [`Kvadrat qavsda: [O'tdi]`, `Dollar belgisi bilan: $O'tdi$`, `Belgisiz, oddiy: O'tdi`]),
    Q(`«Teng emas» belgisi?`, `<>`, [`!=`, `=/=`, `><`]),
    Q(`«Katta yoki teng» belgisi?`, `>=`, [`=>`, `≥`, `>>`]),
    Q(`Inglizcha IF bizda qanday?`, `ЕСЛИ`, [`КОГДА`, `ЕСЛИМН`, `ИФ`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, C: 110 },
    task: `<p>Imtihon natijalari. C ustunida 60 va undan yuqori ball bo'lsa <b>O'tdi</b>, aks holda <b>Yiqildi</b> chiqsin. <code>C2</code> ga ЕСЛИ formulasini yozib, pastga torting.</p>`,
    grid: [['O\'quvchi', 'Ball', 'Natija'], ['Aliyev Bobur', 78], ['Karimova Laylo', 95], ['Saidov Jasur', 52], ['Rahimova Malika', 60], ['Toshev Sardor', 41], ['Nazarova Dilnoza', 88], ['Umarov Aziz', 59], ['Yusupova Zarina', 73]],
    checks: [
      ['<code>C2:C9</code> da ЕСЛИ formulasi', s => allF(s, 'C2:C9', 'ЕСЛИ')],
      ['60 ball «O\'tdi» (≥ belgisi to\'g\'ri)', s => eq(s, 'C5', "O'tdi")],
      ['52, 41, 59 ball «Yiqildi»', s => ['C4', 'C6', 'C8'].every(a => eq(s, a, 'Yiqildi'))],
      ['Qolganlari «O\'tdi»', s => ['C2', 'C3', 'C7', 'C9'].every(a => eq(s, a, "O'tdi"))]
    ],
    sol: { 'C2:C9': '=ЕСЛИ(B2>=60;"O\'tdi";"Yiqildi")' },
    tip: `<code>=ЕСЛИ(B2&gt;=60;"O'tdi";"Yiqildi")</code>. Qo'shtirnoqlarni unutmang va argumentlarni <b>;</b> bilan ajrating.` }
},
{
  t: `ЕСЛИ bilan hisoblash: mukofot`, min: 30,
  key: `ЕСЛИ natija sifatida son yoki formula qaytarishi mumkin: =ЕСЛИ(B2>=1000000;B2*10%;0).`,
  theory: M(`ЕСЛИ faqat so'z qaytarmaydi, **hisoblash** ham qila oladi.

**Misol: savdo mukofoti.** Sotuvchi 1 000 000 so'mdan ko'p sotsa, savdoning 10% i mukofot, aks holda 0:

**=ЕСЛИ(B2>=1000000;B2*10%;0)**

Shart **boshqa katakka** ham qarashi mumkin. Masalan reja **$E$1** da tursa:

**=ЕСЛИ(B2>=$E$1;"Bajarildi";"Bajarilmadi")**

Bu yerda $ kerak, chunki formula pastga tortiladi, reja esa doim E1 da.

**Natija ustida yana ЕСЛИ:**
=ЕСЛИ(C2>0;"Ha";"Yo'q"): mukofot bormi yoki yo'qmi.

**Matnni solishtirish:** =ЕСЛИ(A2="Toshkent";…). Katta-kichik harf farqlanmaydi.`),
  quiz: [
    Q(`B2 = 1 500 000 bo'lsa =ЕСЛИ(B2>=1000000;B2*10%;0) natijasi?`, `150 000`, [`0`, `1 500 000`, `10%`]),
    Q(`Reja E1 da. Pastga tortiladigan formulada uni qanday yozamiz?`, `$E$1`, [`E1`, `E$1$`, `"E1"`]),
    Q(`ЕСЛИ natija sifatida nima qaytara oladi?`, `Matn, son yoki formula natijasi`, [`Faqat matn, son bo'lmaydi`, `Faqat son, matn bo'lmaydi`, `Faqat ИСТИНА yoki ЛОЖЬ`]),
    Q(`=ЕСЛИ(A2="toshkent";1;0) A2 da «Toshkent» bo'lsa?`, `1, chunki harf kattaligi farqlanmaydi`, [`0, chunki harf kattaligi farq qiladi`, `#ИМЯ?, chunki matn noto'g'ri`, `0, chunki matn solishtirilmaydi`]),
    Q(`Mukofot yo'q bo'lsa nima qaytishi kerak?`, `0`, [`Bo'sh qo'shtirnoq yoki xato`, `#Н/Д`, `ЛОЖЬ`]),
    Q(`=ЕСЛИ(C2>0;"Ha";"Yo'q") C2 = 0 bo'lsa?`, `Yo'q`, [`Ha`, `0`, `Xato`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 140, B: 110, C: 110, D: 110 },
    task: `<p>Sotuvchilar savdosi. Reja <code>G1</code> katakda. C: mukofot (reja bajarilsa savdoning 10%, aks holda 0). D: reja bajarildimi («Ha»/«Yo'q»).</p>`,
    grid: [['Sotuvchi', 'Savdo', 'Mukofot', 'Reja bajarildi', '', 'Reja:', 1000000], ['Aliyev B.', 1500000], ['Karimova L.', 870000], ['Saidov J.', 1000000], ['Rahimova M.', 2350000], ['Toshev S.', 640000]],
    fmt: { F1: { b: 1 }, G1: { bg: '#FFF2CC' } },
    checks: [
      ['<code>C2:C6</code>: ЕСЛИ bilan mukofot, reja <code>$G$1</code> dan olinsin', s => allF(s, 'C2:C6', 'ЕСЛИ') && s.all('C2:C6', a => s.has(a, '$G$1'))],
      ['Mukofotlar to\'g\'ri: 150 000; 0; 100 000; 235 000; 0', s => s.n('C2') === 150000 && s.n('C3') === 0 && s.n('C4') === 100000 && s.n('C5') === 235000 && s.n('C6') === 0],
      ['<code>D2:D6</code>: ЕСЛИ bilan «Ha» yoki «Yo\'q»', s => allF(s, 'D2:D6', 'ЕСЛИ') && eq(s, 'D2', 'Ha') && eq(s, 'D3', "Yo'q") && eq(s, 'D4', 'Ha')]
    ],
    sol: { 'C2:C6': '=ЕСЛИ(B2>=$G$1;B2*10%;0)', 'D2:D6': '=ЕСЛИ(B2>=$G$1;"Ha";"Yo\'q")' } }
},
{
  t: `Ichma-ich ЕСЛИ: baholash shkalasi`, min: 30,
  key: `Uch yoki undan ko'p variant uchun bir ЕСЛИ ichiga boshqasi yoziladi: =ЕСЛИ(B2>=86;5;ЕСЛИ(B2>=71;4;ЕСЛИ(B2>=56;3;2))).`,
  theory: M(`Ikki javob yetmasa-chi? Masalan, ball bo'yicha baho:

| Ball | Baho |
| 86–100 | 5 |
| 71–85 | 4 |
| 56–70 | 3 |
| 0–55 | 2 |

ЕСЛИ ning «aks holda» qismiga **yana ЕСЛИ** yoziladi:

**=ЕСЛИ(B2>=86;5;ЕСЛИ(B2>=71;4;ЕСЛИ(B2>=56;3;2)))**

Qanday o'qiladi: 86 dan katta bo'lsa 5; aks holda 71 dan katta bo'lsa 4; aks holda 56 dan katta bo'lsa 3; qolgani 2.

**Muhim qoidalar:**
- Shartlarni **kattadan kichikka** tartibda yozing.
- Oxirida qavslar soni ochilgan ЕСЛИ soniga teng bo'lsin: **)))**.

**ЕСЛИМН** (Excel 2019 va undan yangi versiyalarda) bitta funksiyada bir nechta shart beradi:
=ЕСЛИМН(B2>=86;5;B2>=71;4;B2>=56;3;ИСТИНА;2)`),
  quiz: [
    Q(`B2 = 75 bo'lsa formula natijasi?`, `4`, [`5`, `3`, `2`]),
    Q(`B2 = 86 bo'lsa?`, `5`, [`4`, `3`, `Xato`]),
    Q(`Shartlar qaysi tartibda yozilishi kerak?`, `Kattadan kichikka`, [`Kichikdan kattaga`, `Farqi yo'q`, `Alifbo tartibida`]),
    Q(`3 ta ЕСЛИ bo'lsa oxirida nechta yopuvchi qavs?`, `3`, [`1`, `2`, `6`]),
    Q(`Bir nechta shart uchun yangi funksiya?`, `ЕСЛИМН`, [`ЕСЛИМНОГО`, `ЕСЛИОШИБКА`, `ВЫБОР`]),
    Q(`B2 = 30 bo'lsa?`, `2`, [`3`, `0`, `Xato`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150 },
    task: `<p>Ballni bahoga aylantiring: 86+ → 5, 71+ → 4, 56+ → 3, qolgani 2. <code>C2</code> ga ichma-ich ЕСЛИ yozing va pastga torting.</p><table><tr><th>Ball</th><th>Baho</th></tr><tr><td>86–100</td><td>5</td></tr><tr><td>71–85</td><td>4</td></tr><tr><td>56–70</td><td>3</td></tr><tr><td>0–55</td><td>2</td></tr></table>`,
    grid: [['O\'quvchi', 'Ball', 'Baho'], ['Aliyev Bobur', 91], ['Karimova Laylo', 86], ['Saidov Jasur', 70], ['Rahimova Malika', 71], ['Toshev Sardor', 55], ['Nazarova Dilnoza', 56], ['Umarov Aziz', 100], ['Yusupova Zarina', 12]],
    checks: [
      ['<code>C2:C9</code>: ichma-ich ЕСЛИ (yoki ЕСЛИМН)', s => s.all('C2:C9', a => s.isF(a) && (s.fns(a).filter(x => x === 'ЕСЛИ').length >= 2 || s.uses(a, 'ЕСЛИМН')))],
      ['Chegaradagi ballar to\'g\'ri: 86 → 5, 71 → 4, 56 → 3, 55 → 2', s => s.n('C3') === 5 && s.n('C5') === 4 && s.n('C7') === 3 && s.n('C6') === 2],
      ['Qolganlari: 91 → 5, 70 → 3, 100 → 5, 12 → 2', s => s.n('C2') === 5 && s.n('C4') === 3 && s.n('C8') === 5 && s.n('C9') === 2]
    ],
    sol: { 'C2:C9': '=ЕСЛИ(B2>=86;5;ЕСЛИ(B2>=71;4;ЕСЛИ(B2>=56;3;2)))' } }
},
{
  t: `И, ИЛИ, НЕ: bir nechta shart`, min: 30,
  key: `И hamma shart bajarilsa, ИЛИ kamida bittasi bajarilsa ИСТИНА qaytaradi. Ular ЕСЛИ ichida ishlatiladi.`,
  theory: M(`Ba'zan bir vaqtda bir nechta shartni tekshirish kerak:

| Funksiya | Qachon ИСТИНА (rost) |
| **И**(shart1; shart2; …) | **hamma** shart bajarilsa |
| **ИЛИ**(shart1; shart2; …) | **kamida bitta** shart bajarilsa |
| **НЕ**(shart) | shart **bajarilmasa** (teskarisi) |

Natijasi **ИСТИНА** (rost) yoki **ЛОЖЬ** (yolg'on). Shuning uchun ular odatda **ЕСЛИ ichida** ishlatiladi.

**Misol 1. Stipendiya:** matematika ham, ingliz tili ham 80 dan yuqori bo'lishi kerak:
=ЕСЛИ(И(B2>=80;C2>=80);"Ha";"Yo'q")

**Misol 2. Olimpiada:** bitta fandan 100 ball yetarli:
=ЕСЛИ(ИЛИ(B2=100;C2=100);"Olimpiadaga";"-")

**Misol 3:** =ЕСЛИ(НЕ(D2="7-A");"boshqa sinf";"bizning sinf")`),
  quiz: [
    Q(`И(5>3; 2>4) natijasi?`, `ЛОЖЬ`, [`ИСТИНА`, `5`, `Xato`], `Ikkinchi shart bajarilmagan, И uchun hammasi kerak.`),
    Q(`ИЛИ(5>3; 2>4) natijasi?`, `ИСТИНА`, [`ЛОЖЬ`, `3`, `Xato`]),
    Q(`НЕ(ИСТИНА) natijasi?`, `ЛОЖЬ`, [`ИСТИНА`, `0`, `Xato`]),
    Q(`Ikki shart ham bajarilishi kerak bo'lsa qaysi funksiya?`, `И`, [`ИЛИ`, `НЕ`, `ЕСЛИОШИБКА`]),
    Q(`«ИСТИНА» o'zbekcha?`, `Rost`, [`Yolg'on`, `Xato`, `Bo'sh`]),
    Q(`To'g'ri yozilgan formula?`, `=ЕСЛИ(И(B2>=80;C2>=80);"Ha";"Yo'q")`, [`=ЕСЛИ(B2>=80 И C2>=80;"Ha";"Yo'q")`, `=И(ЕСЛИ(B2>=80);C2>=80)`, `=ЕСЛИ(B2,C2>=80;"Ha")`])
  ],
  prac: { type: 'sheet', head: true, w: { A: 150, D: 110, E: 120 },
    task: `<p>D ustuni (stipendiya): matematika <b>va</b> ingliz tili ikkalasi ≥ 80 bo'lsa «Ha», aks holda «Yo'q».</p><p>E ustuni (olimpiada): <b>birorta</b> fandan 100 ball bo'lsa «Olimpiadaga», aks holda «-».</p>`,
    grid: [['O\'quvchi', 'Matematika', 'Ingliz tili', 'Stipendiya', 'Olimpiada'], ['Aliyev Bobur', 92, 85], ['Karimova Laylo', 100, 74], ['Saidov Jasur', 79, 95], ['Rahimova Malika', 88, 100], ['Toshev Sardor', 65, 70]],
    checks: [
      ['<code>D2:D6</code>: ЕСЛИ + И', s => s.all('D2:D6', a => s.uses(a, 'ЕСЛИ') && s.uses(a, 'И'))],
      ['Stipendiya: Bobur va Malika «Ha», qolganlar «Yo\'q»', s => eq(s, 'D2', 'Ha') && eq(s, 'D5', 'Ha') && eq(s, 'D3', "Yo'q") && eq(s, 'D4', "Yo'q") && eq(s, 'D6', "Yo'q")],
      ['<code>E2:E6</code>: ЕСЛИ + ИЛИ', s => s.all('E2:E6', a => s.uses(a, 'ЕСЛИ') && s.uses(a, 'ИЛИ'))],
      ['Olimpiada: Laylo va Malika «Olimpiadaga»', s => eq(s, 'E3', 'Olimpiadaga') && eq(s, 'E5', 'Olimpiadaga') && eq(s, 'E2', '-')]
    ],
    sol: { 'D2:D6': '=ЕСЛИ(И(B2>=80;C2>=80);"Ha";"Yo\'q")', 'E2:E6': '=ЕСЛИ(ИЛИ(B2=100;C2=100);"Olimpiadaga";"-")' } }
}
]});
}
