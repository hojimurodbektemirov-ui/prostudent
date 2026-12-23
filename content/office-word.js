/* Office bo'limi: Microsoft Word (rus tilidagi interfeys), 10 dars. Amaliyot: chapda vazifa, o'ngda Word hujjati. */
{
const M = KM.md, Q = (q, a, w, why) => [q, [a].concat(w), 0, why || ''];
const P = t => '<p>' + t + '</p>';
const paras = d => d.text().split('\n').map(x => x.trim()).filter(Boolean);
const isB = (d, w) => { const s = d.style(w); return !!s && s.b; };
KM.kurs({ n: 'word', sec: 'office', o: 22, stage: 'orta', ic: 'W', tag: 'Office · Word', free: true, t: 'Microsoft Word',
  d: `Matn muharriri: matn terish, shrift va abzac, ro'yxatlar, sarlavha stillari, jadval, rasm, sahifa sozlamalari va tayyor hujjat. Interfeys rus tilida.`,
  lessons: [
{
  t: `Word oynasi va matn terish`, min: 20,
  key: `Word hujjati abzaclardan iborat. Enter yangi abzac boshlaydi, Backspace chapdagi, Delete o'ngdagi belgini o'chiradi. Ctrl+S hujjatni saqlaydi.`,
  theory: M(`**Microsoft Word** matnli hujjatlar tayyorlash dasturi: insho, e'lon, xat, referat.

Word oynasining qismlari (rus tilida):

| Ruscha | O'zbekcha |
| Лента | tepadagi tugmalar paneli |
| Главная | asosiy vkladka: shrift, abzac, stillar |
| Вставка | jadval, rasm, kolontitul qo'yish |
| Макет | sahifa sozlamalari |
| Строка состояния | pastdagi satr: sahifa, so'zlar soni, til |

**Matn terish qoidalari:**
- So'zlar orasiga **bitta** bo'sh joy qo'yiladi.
- Qator oxirida Enter bosilmaydi, Word o'zi keyingi qatorga o'tkazadi.
- **Enter** faqat yangi **abzac** (fikr) boshlash uchun bosiladi.
- Tinish belgisidan keyin bo'sh joy qo'yiladi, oldidan qo'yilmaydi.

**Tahrirlash:** **Backspace** kursordan chapdagi belgini, **Delete** o'ngdagi belgini o'chiradi.

**Saqlash:** **Ctrl+S** (Файл → Сохранить). Fayl kengaytmasi **.docx**.

> Pastdagi «Число слов» nechta so'z yozganingizni ko'rsatadi.`),
  quiz: [
    Q(`Yangi abzac boshlash uchun qaysi tugma?`, `Enter`, [`Space`, `Tab`, `Shift`]),
    Q(`Kursordan chapdagi belgini o'chiradigan tugma?`, `Backspace`, [`Delete`, `Esc`, `Home`]),
    Q(`Word hujjatining kengaytmasi?`, `.docx`, [`.xlsx`, `.pptx`, `.txt`]),
    Q(`So'zlar soni qayerda ko'rinadi?`, `Pastdagi holat satrida (Число слов)`, [`Yuqoridagi lentada (Главная)`, `Oynaning sarlavha satrida`, `Файл menyusidagi Печать bo'limida`]),
    Q(`Qator oxirida Enter bosish kerakmi?`, `Yo'q, Word o'zi keyingi qatorga o'tkazadi`, [`Ha, har bir qatordan keyin bosiladi`, `Ha, 10 ta so'zdan keyin bosiladi`, `Yo'q, uning o'rniga Tab bosiladi`]),
    Q(`Saqlash tugmalari?`, `Ctrl+S`, [`Ctrl+P`, `Ctrl+Z`, `Ctrl+N`])
  ],
  prac: { type: 'doc', html: P('<br>'),
    task: `<p>O'zingiz haqingizda qisqa matn yozing. Kamida 3 ta abzac (har biridan keyin Enter) va jami 25 dan ortiq so'z bo'lsin. Matnda <b>maktab</b> so'zi bo'lsin.</p>`,
    checks: [
      ['Kamida 3 ta abzac', d => paras(d).length >= 3],
      ['Kamida 25 ta so\'z (pastdagi «Число слов» ga qarang)', d => d.words() >= 25],
      ['Matnda «maktab» so\'zi bor', d => /maktab/i.test(d.text())],
      ['Ortiqcha bo\'sh joy yo\'q (ikki bo\'sh joy ketma-ket emas)', d => d.words() > 0 && !/ {2,}/.test(d.text().replace(/ /g, ' '))]
    ],
    sol: () => ({ h: P('Mening ismim Bobur. Men o\'n uch yoshdaman va Toshkentda yashayman.') + P('Men Zafar International School maktabida yettinchi sinfda o\'qiyman.') + P('Sevimli fanim informatika, chunki kompyuterda yangi narsalar yaratish menga juda yoqadi.') }) }
},
{
  t: `Matnni belgilash va tahrirlash`, min: 25,
  key: `So'zni belgilash uchun ikki marta, abzac uchun uch marta bosiladi. Ctrl+A hammasini belgilaydi. Belgilangan matnni o'chirish, nusxalash yoki almashtirish mumkin.`,
  theory: M(`Matn bilan biror ish qilishdan oldin uni **belgilash** (выделить) kerak.

| Usul | Nima belgilanadi |
| So'zni **ikki marta** bosish | bitta so'z |
| **Uch marta** bosish | butun abzac |
| Sichqonchani bosib **tortish** | istalgan qism |
| **Shift + strelkalar** | harfma-harf |
| **Ctrl+A** | butun hujjat |

Belgilangan matn bilan:
- **Delete**: o'chirish
- Ustidan yozish: almashtirish
- **Ctrl+C / Ctrl+X / Ctrl+V**: Копировать, Вырезать, Вставить
- **Ctrl+Z**: Отменить (bekor qilish), **Ctrl+Y**: Вернуть

**Qizil to'lqinli chiziq** imlo xatosini bildiradi. Ustiga o'ng tugma bilan bosib to'g'ri variantni tanlash mumkin.

> Matnni ko'chirish uchun: belgilang → Ctrl+X → kerakli joyni bosing → Ctrl+V.`),
  quiz: [
    Q(`Bitta so'zni belgilash uchun?`, `Ikki marta bosish`, [`Bir marta bosish`, `Uch marta bosish`, `Ctrl+A`]),
    Q(`Butun abzacni belgilash uchun?`, `Uch marta bosish`, [`Ikki marta bosish`, `Shift+Enter`, `F2`]),
    Q(`Butun hujjatni belgilash?`, `Ctrl+A`, [`Ctrl+B`, `Ctrl+S`, `Ctrl+H`]),
    Q(`Matnni boshqa joyga ko'chirish uchun avval?`, `Ctrl+X (Вырезать)`, [`Ctrl+C (Копировать)`, `Ctrl+V (Вставить)`, `Ctrl+Z (Отменить)`]),
    Q(`Qizil to'lqinli chiziq nimani bildiradi?`, `Imlo xatosini`, [`Matn qalinligini`, `Havola borligini`, `Sarlavha ekanini`]),
    Q(`«Отменить» nima?`, `Oxirgi amalni bekor qilish`, [`Hujjatni saqlamay yopish`, `Belgilangandan nusxa olish`, `Amalni qaytadan bajarish`])
  ],
  prac: { type: 'doc', html: P('Toshknet O\'zbekistonning poytaxti.') + P('Bu gap ortiqcha, uni o\'chiring.') + P('Shaharda ko\'plab muzeylar, bog\'lar va teatrlar bor.') + P('Toshkent metrosi 1977-yilda ochilgan.'),
    task: `<p>Matnni tahrirlang:</p><ol><li>«Toshknet» xatosini <b>Toshkent</b> ga tuzating.</li><li>«Bu gap ortiqcha…» abzacini butunlay o'chiring (uch marta bosib belgilang, Delete).</li><li>Oxiriga yangi abzac qo'shing: <b>Men Toshkentni yaxshi ko'raman.</b></li></ol>`,
    checks: [
      ['«Toshknet» tuzatilgan', d => !/Toshknet/.test(d.text()) && /^Toshkent O/.test(paras(d)[0] || '')],
      ['Ortiqcha abzac o\'chirilgan', d => !/ortiqcha/i.test(d.text())],
      ['Oxirgi abzac: «Men Toshkentni yaxshi ko\'raman.»', d => /^Men Toshkentni yaxshi ko.raman\.?$/.test(paras(d).slice(-1)[0] || '')],
      ['Qolgan abzaclar joyida (muzeylar, metro)', d => /muzeylar/.test(d.text()) && /1977/.test(d.text())]
    ],
    sol: () => ({ h: P('Toshkent O\'zbekistonning poytaxti.') + P('Shaharda ko\'plab muzeylar, bog\'lar va teatrlar bor.') + P('Toshkent metrosi 1977-yilda ochilgan.') + P('Men Toshkentni yaxshi ko\'raman.') }) }
},
{
  t: `Shrift: turi, o'lchami, qalin, qiya, rang`, min: 25,
  key: `Главная → Шрифт guruhida shrift turi, o'lchami (Размер), Ж (qalin), К (qiya), Ч (tagiga chizilgan) va rang tugmalari bor. Avval matn belgilanadi.`,
  theory: M(`**Шрифт** guruhi (Главная vkladkasi):

| Tugma | Ruscha | Vazifasi |
| Calibri ▾ | Шрифт | shrift turi |
| 11 ▾ | Размер шрифта | o'lcham (punktda) |
| **Ж** | Полужирный (Ctrl+B) | qalin |
| *К* | Курсив (Ctrl+I) | qiya |
| Ч | Подчеркнутый (Ctrl+U) | tagiga chizish |
| A▾ | Цвет шрифта | matn rangi |
| ab▾ | Цвет выделения текста | marker bilan bo'yash |

**Qoida:** avval matnni **belgilang**, keyin tugmani bosing.

Hujjatlarda ko'p ishlatiladigan shriftlar: **Times New Roman** (rasmiy hujjatlar, 14 pt), **Calibri**, **Arial**.

Sarlavha odatda kattaroq (16–20 pt) va qalin bo'ladi. Muhim so'zlarni ajratish uchun qalin yoki qiya yozuv ishlatiladi. Lekin hammasini qalin qilsangiz, hech narsa ajralib turmaydi!`),
  quiz: [
    Q(`«Полужирный» nima?`, `Qalin yozuv`, [`Qiya yozuv`, `Tagiga chizilgan`, `Kichik harf`]),
    Q(`Shrift o'lchami qaysi birlikda?`, `Punkt (pt)`, [`Santimetr`, `Piksel`, `Foiz`]),
    Q(`Rasmiy hujjatlar uchun odatiy shrift?`, `Times New Roman, 14 pt`, [`Comic Sans MS, 20 pt`, `Courier New, 8 pt`, `Arial Black, 24 pt`]),
    Q(`Курсив tugmalar birikmasi?`, `Ctrl+I`, [`Ctrl+K`, `Ctrl+U`, `Ctrl+B`]),
    Q(`Formatlashdan oldin nima qilinadi?`, `Matn belgilanadi`, [`Hujjat saqlanadi`, `Sahifa almashtiriladi`, `Kursor boshiga qo'yiladi`]),
    Q(`«Цвет выделения текста» nima?`, `Matn ortini marker kabi bo'yash`, [`Harflarning rangini o'zgartirish`, `Butun sahifa fonini bo'yash`, `Matn atrofiga chegara chizish`])
  ],
  prac: { type: 'doc', html: P('Bahor keldi') + P('Bahorda daraxtlar uyg\'onadi, gullar ochiladi va qushlar qaytib keladi. Bu fasl juda muhim, chunki dehqonlar ekin ekishni boshlaydi.'),
    task: `<ul><li>Sarlavha <b>Bahor keldi</b>: qalin, o'lchami <b>20</b>, rangi qizil yoki ko'k (qora emas).</li><li>«<b>gullar</b>» so'zi qiya (Курсив).</li><li>«<b>muhim</b>» so'zi tagiga chizilgan (Ч).</li><li>Ikkinchi abzac shrifti <b>Times New Roman</b>.</li></ul>`,
    checks: [
      ['Sarlavha qalin', d => isB(d, 'Bahor keldi')],
      ['Sarlavha o\'lchami 20 pt', d => (d.style('Bahor keldi') || {}).pt === 20],
      ['Sarlavha rangli (qora emas)', d => { const s = d.style('Bahor keldi'); return !!s && !/rgb\(0, 0, 0\)/.test(s.color); }],
      ['«gullar» qiya', d => (d.style('gullar') || {}).i],
      ['«muhim» tagiga chizilgan', d => (d.style('muhim') || {}).u],
      ['Ikkinchi abzac Times New Roman', d => (d.style('daraxtlar') || {}).font === 'Times New Roman']
    ],
    sol: () => ({ h: P('<span style="font-size:20pt;color:#C00000"><b>Bahor keldi</b></span>') + P('<span style="font-family:\'Times New Roman\'">Bahorda daraxtlar uyg\'onadi, <i>gullar</i> ochiladi va qushlar qaytib keladi. Bu fasl juda <u>muhim</u>, chunki dehqonlar ekin ekishni boshlaydi.</span>') }) }
},
{
  t: `Abzac: tekislash va qatorlar oralig'i`, min: 25,
  key: `Главная → Абзац: по левому краю, по центру, по правому краю, по ширине tekislash va Интервал (qatorlar oralig'i). Sarlavha markazda, asosiy matn kenglik bo'yicha.`,
  theory: M(`**Абзац** guruhidagi tekislash tugmalari:

| Tugma | Ruscha | Qachon |
| ≡ chap | Выровнять по левому краю (Ctrl+L) | odatiy matn |
| ≡ markaz | По центру (Ctrl+E) | sarlavha |
| ≡ o'ng | Выровнять по правому краю (Ctrl+R) | sana, imzo |
| ≡ to'liq | По ширине (Ctrl+J) | rasmiy hujjat matni |

**По ширине** matnni ikki chetga tekis taqsimlaydi, kitobdagi kabi.

**Междустрочный интервал** (↕ tugmasi): qatorlar oralig'i. 1,0 zich, **1,5** maktab hujjatlari uchun odatiy, 2,0 keng.

Tekislash **butun abzacga** ta'sir qiladi. Shuning uchun abzac ichini bossangiz kifoya, belgilash shart emas.

**Tipik hujjat:**
- Sarlavha **по центру**
- Asosiy matn **по ширине**, interval 1,5
- Sana va imzo **по правому краю**`),
  quiz: [
    Q(`Sarlavha odatda qanday tekislanadi?`, `По центру`, [`По левому краю`, `По правому краю`, `По ширине`]),
    Q(`«По ширине» nima?`, `Matnni ikki chetga tekis taqsimlash`, [`Matnni sahifa o'rtasiga yig'ish`, `Matnni faqat o'ng chetga surish`, `Harflar orasini kengaytirish`]),
    Q(`Imzo va sana qanday tekislanadi?`, `По правому краю`, [`По центру`, `По ширине`, `По левому краю`]),
    Q(`Markazga tekislash tugmalari?`, `Ctrl+E`, [`Ctrl+C`, `Ctrl+M`, `Ctrl+L`]),
    Q(`Maktab hujjatlari uchun odatiy qatorlar oralig'i?`, `1,5`, [`1,0`, `3,0`, `0,5`]),
    Q(`Tekislash nimaga ta'sir qiladi?`, `Butun abzacga`, [`Bitta so'zga`, `Butun hujjatga`, `Faqat sarlavhaga`])
  ],
  prac: { type: 'doc', html: P('Ariza') + P('Men, 7-A sinf o\'quvchisi Aliyev Bobur, maktab kutubxonasidan bir hafta davomida «O\'tkan kunlar» kitobini olib turishga ruxsat berishingizni so\'rayman. Kitobni o\'z vaqtida va butun holatda qaytarishga va\'da beraman.') + P('15.10.2026, Aliyev B.'),
    task: `<ul><li><b>Ariza</b> sarlavhasi: markazda.</li><li>Asosiy matn: <b>по ширине</b> va qatorlar oralig'i <b>1,5</b>.</li><li>Sana va imzo: <b>o'ngda</b>.</li></ul>`,
    checks: [
      ['Sarlavha «Ariza» markazda', d => (d.block('Ariza') || {}).align === 'center'],
      ['Asosiy matn по ширине', d => (d.block('kutubxonasidan') || {}).align === 'justify'],
      ['Asosiy matn oralig\'i 1,5', d => (d.block('kutubxonasidan') || {}).lh === '1.5'],
      ['Sana va imzo o\'ngda', d => (d.block('15.10.2026') || {}).align === 'right']
    ],
    sol: () => ({ h: '<p style="text-align:center">Ariza</p><p style="text-align:justify;line-height:1.5">Men, 7-A sinf o\'quvchisi Aliyev Bobur, maktab kutubxonasidan bir hafta davomida «O\'tkan kunlar» kitobini olib turishga ruxsat berishingizni so\'rayman. Kitobni o\'z vaqtida va butun holatda qaytarishga va\'da beraman.</p><p style="text-align:right">15.10.2026, Aliyev B.</p>' }) }
},
{
  t: `Ro'yxatlar: маркеры va нумерация`, min: 25,
  key: `Маркеры (•) tartibi muhim bo'lmagan ro'yxat uchun, Нумерация (1, 2, 3) qadamlar va tartib muhim bo'lgan ro'yxat uchun.`,
  theory: M(`Word'da ikki xil ro'yxat bor (Главная → Абзац):

| Tugma | Ruscha | Qachon |
| • ≡ | **Маркеры** (маркированный список) | tartibi muhim emas: xarid ro'yxati, xususiyatlar |
| 1 ≡ | **Нумерация** (нумерованный список) | tartib muhim: qadamlar, reyting |

**Qanday qilinadi:**
1. Tugmani bosing va birinchi bandni yozing.
2. **Enter** keyingi bandni beradi.
3. Ikki marta **Enter** ro'yxatni tugatadi.

Yoki avval matnni yozib, qatorlarni belgilab, so'ng tugmani bosing.

**Ichki ro'yxat:** bandda **Tab** bosilsa, u bir pog'ona ichkariga suriladi.

> Ro'yxat raqamlarini qo'lda yozmang («1.», «2.»). Word'ning raqamlashi bandlarni o'chirsangiz yoki qo'shsangiz o'zi yangilanadi.`),
  quiz: [
    Q(`Xarid ro'yxati uchun qaysi ro'yxat?`, `Маркеры`, [`Нумерация`, `Jadval`, `Sarlavha`]),
    Q(`Ovqat tayyorlash qadamlari uchun?`, `Нумерация`, [`Маркеры`, `Jadval`, `Oddiy matn`]),
    Q(`Ro'yxatni tugatish uchun?`, `Ikki marta Enter`, [`Esc`, `Ctrl+Enter`, `Delete`]),
    Q(`Bandni ichkariga surish?`, `Tab`, [`Space`, `Shift`, `Enter`]),
    Q(`Nima uchun raqamlarni qo'lda yozmaslik kerak?`, `Word raqamlarni o'zi yangilaydi`, [`Qo'lda yozilgan raqamlar chop etilmaydi`, `Word qo'lda raqam yozishni taqiqlaydi`, `Qo'lda yozilgan raqam qizil bo'lib qoladi`]),
    Q(`«Маркированный список» o'zbekcha?`, `Belgili ro'yxat`, [`Raqamli ro'yxat`, `Jadval`, `Sarlavha`])
  ],
  prac: { type: 'doc', html: P('Xarid ro\'yxati:') + P('<br>') + P('Choy damlash tartibi:') + P('<br>'),
    task: `<ol><li>«Xarid ro'yxati» ostiga <b>маркеры</b> bilan kamida 4 ta mahsulot yozing.</li><li>«Choy damlash tartibi» ostiga <b>нумерация</b> bilan kamida 4 ta qadam yozing.</li></ol>`,
    checks: [
      ['Belgili ro\'yxat (Маркеры), kamida 4 band', d => d.lists().some(l => l.type === 'ul' && l.items.filter(Boolean).length >= 4)],
      ['Raqamli ro\'yxat (Нумерация), kamida 4 band', d => d.lists().some(l => l.type === 'ol' && l.items.filter(Boolean).length >= 4)],
      ['Raqamlar qo\'lda yozilmagan', d => d.lists().every(l => l.items.every(t => !/^\d+[.)]/.test(t)))],
      ['Sarlavha qatorlari joyida', d => d.has('Xarid ro\'yxati') && d.has('Choy damlash tartibi')]
    ],
    sol: () => ({ h: P('Xarid ro\'yxati:') + '<ul><li>Non</li><li>Sut</li><li>Olma</li><li>Guruch</li></ul>' + P('Choy damlash tartibi:') + '<ol><li>Suvni qaynating</li><li>Choynakni chayqang</li><li>Choy soling</li><li>Qaynoq suv quying</li></ol>' }) }
},
{
  t: `Stillar va sarlavhalar`, min: 25,
  key: `Стили (Заголовок 1, Заголовок 2, Обычный) hujjatga tuzilma beradi. Sarlavhalar stil bilan berilsa, mundarija avtomatik tuziladi.`,
  theory: M(`**Стили** (Главная → Стили): oldindan tayyorlangan formatlar to'plami.

| Stil | Qachon |
| **Обычный** | oddiy matn |
| **Заголовок 1** | asosiy bo'lim sarlavhasi (Kirish, 1-bob, Xulosa) |
| **Заголовок 2** | bo'lim ichidagi kichik sarlavha |

**Nima uchun qo'lda qalin va katta qilmasdan stil ishlatiladi?**
1. Hamma sarlavha **bir xil** ko'rinadi.
2. Word sarlavhalardan **mundarija** (Оглавление) ni o'zi tuzadi: Ссылки → Оглавление.
3. Chap paneldagi **Область навигации** orqali bo'limlarga tez o'tish mumkin.

**Qanday qilinadi:** sarlavha qatorini bosing va Стили dan **Заголовок 1** ni tanlang.

> Referat yoki loyiha ishida doim sarlavha stillaridan foydalaning.`),
  quiz: [
    Q(`Asosiy bo'lim sarlavhasi uchun stil?`, `Заголовок 1`, [`Обычный`, `Заголовок 2`, `Цитата`]),
    Q(`Stil ishlatishning afzalligi?`, `Mundarija avtomatik tuziladi va hamma sarlavha bir xil bo'ladi`, [`Hujjat hajmi ikki baravar kichrayadi va tez ochiladi`, `Matndagi imlo xatolari avtomatik tuzatib boriladi`, `Hujjat o'zi saqlanib, nusxasi ham olib boriladi`]),
    Q(`Mundarija ruscha?`, `Оглавление`, [`Содержание файла`, `Колонтитул`, `Сноска`]),
    Q(`Oddiy matn stili?`, `Обычный`, [`Простой`, `Заголовок 1`, `Текст`]),
    Q(`Kichik sarlavha (bo'lim ichida) uchun?`, `Заголовок 2`, [`Заголовок 1`, `Обычный`, `Название`]),
    Q(`Stil qaysi vkladkada?`, `Главная`, [`Вставка`, `Макет`, `Вид`])
  ],
  prac: { type: 'doc', html: P('Kirish') + P('Ushbu referatda Samarqand shahri haqida so\'z boradi.') + P('Shahar tarixi') + P('Qadimgi davr') + P('Samarqand 2700 yildan ortiq tarixga ega.') + P('Amir Temur davri') + P('Bu davrda shahar dunyoning eng go\'zal shaharlaridan biriga aylandi.') + P('Xulosa') + P('Samarqand O\'zbekistonning faxri.'),
    task: `<ul><li><b>Kirish</b>, <b>Shahar tarixi</b>, <b>Xulosa</b>: <b>Заголовок 1</b>.</li><li><b>Qadimgi davr</b>, <b>Amir Temur davri</b>: <b>Заголовок 2</b>.</li><li>Qolgan matn <b>Обычный</b> bo'lib qolsin.</li></ul>`,
    checks: [
      ['Kirish, Shahar tarixi, Xulosa: Заголовок 1', d => ['Kirish', 'Shahar tarixi', 'Xulosa'].every(w => (d.block(w) || {}).tag === 'h1')],
      ['Qadimgi davr, Amir Temur davri: Заголовок 2', d => ['Qadimgi davr', 'Amir Temur davri'].every(w => (d.block(w) || {}).tag === 'h2')],
      ['Oddiy matn sarlavha emas', d => ['referatda', '2700', 'go\'zal', 'faxri'].every(w => (d.block(w) || {}).tag === 'p')]
    ],
    sol: () => ({ h: '<h1>Kirish</h1>' + P('Ushbu referatda Samarqand shahri haqida so\'z boradi.') + '<h1>Shahar tarixi</h1><h2>Qadimgi davr</h2>' + P('Samarqand 2700 yildan ortiq tarixga ega.') + '<h2>Amir Temur davri</h2>' + P('Bu davrda shahar dunyoning eng go\'zal shaharlaridan biriga aylandi.') + '<h1>Xulosa</h1>' + P('Samarqand O\'zbekistonning faxri.') }) }
},
{
  t: `Jadvallar`, min: 30,
  key: `Вставка → Таблица orqali kerakli ustun va satrlar soni tanlanadi. Kataklar orasida Tab bilan yuriladi. Sarlavha qatori qalin qilinadi.`,
  theory: M(`Ma'lumotni tartibli ko'rsatish uchun **jadval** (таблица) ishlatiladi: dars jadvali, baholar, narxlar.

**Jadval qo'yish:** Вставка → **Таблица** → kataklar to'ri ustidan sichqonchani yuritib, kerakli o'lchamni tanlang (masalan 3×4).

**Jadvalda yurish:**
- **Tab**: keyingi katak
- **Shift+Tab**: oldingi katak
- Oxirgi katakda **Tab** bosilsa, yangi satr qo'shiladi.

**Yaxshi jadval:**
- Birinchi satr: **sarlavhalar**, qalin.
- Har ustunda bir turdagi ma'lumot.
- Sonlar odatda o'ngga tekislanadi.

Word'dagi jadval hisoblamaydi. Hisob-kitob kerak bo'lsa, Excel ishlatiladi.

> Jadval bilan ishlaganda lentada qo'shimcha **Конструктор таблиц** va **Макет** vkladkalari paydo bo'ladi: chegara, rang, satr qo'shish/o'chirish.`),
  quiz: [
    Q(`Jadval qaysi vkladkadan qo'shiladi?`, `Вставка`, [`Главная`, `Макет`, `Рецензирование`]),
    Q(`Keyingi katakka o'tish?`, `Tab`, [`Enter`, `Space`, `Ctrl`]),
    Q(`Oxirgi katakda Tab bosilsa?`, `Yangi satr qo'shiladi`, [`Jadval o'chib ketadi`, `Yangi ustun qo'shiladi`, `Yangi sahifa ochiladi`]),
    Q(`Jadval sarlavha satri odatda qanday?`, `Qalin`, [`Qiya`, `Kichik`, `Rangsiz`]),
    Q(`Hisob-kitobli jadval uchun qaysi dastur yaxshi?`, `Excel`, [`Word`, `PowerPoint`, `Paint`]),
    Q(`3×4 jadvalda nechta katak?`, `12`, [`7`, `34`, `9`])
  ],
  prac: { type: 'doc', html: P('Dushanba kungi dars jadvali') + P('<br>'),
    task: `<p>Sarlavha ostiga <b>3 ustun × 4 satr</b> jadval qo'ying (Вставка → Таблица).</p><ul><li>1-satr (sarlavha): <b>Soat</b>, <b>Fan</b>, <b>Xona</b>, qalin yozilsin.</li><li>Qolgan 3 satrga 3 ta dars yozing.</li></ul>`,
    checks: [
      ['Jadval 3 ustun, kamida 4 satr', d => d.tables().some(t => t.cols === 3 && t.rows >= 4)],
      ['Sarlavhalar: Soat, Fan, Xona', d => d.tables().some(t => t.head.map(x => x.toLowerCase()).join('|') === 'soat|fan|xona')],
      ['Sarlavha satri qalin', d => isB(d, 'Soat') && isB(d, 'Xona')],
      ['Kamida 12 ta katak to\'ldirilgan', d => d.tables().some(t => t.filled >= 12)]
    ],
    sol: () => ({ h: P('Dushanba kungi dars jadvali') + '<table class="wd-t"><tbody><tr><td><b>Soat</b></td><td><b>Fan</b></td><td><b>Xona</b></td></tr><tr><td>8:30</td><td>Matematika</td><td>201</td></tr><tr><td>9:20</td><td>Ingliz tili</td><td>105</td></tr><tr><td>10:10</td><td>Informatika</td><td>310</td></tr></tbody></table>' }) }
},
{
  t: `Rasmlar va izohlar`, min: 20,
  key: `Вставка → Рисунки orqali rasm qo'yiladi. Rasm ostiga «1-rasm. ...» ko'rinishida izoh yozilib, markazga tekislanadi.`,
  theory: M(`Hujjatni rasmlar bilan boyitish uchun: **Вставка → Рисунки** (kompyuterdan) yoki **Изображения из Интернета**.

**Rasm bilan ishlash:**
- Rasmni bosganda burchaklarida **marker**lar chiqadi. Burchakdan tortsangiz, rasm proporsiyasi buzilmasdan o'lchami o'zgaradi.
- **Обтекание текстом** (matn bilan o'rash): rasm matn orasida qanday joylashishini belgilaydi: «В тексте», «Вокруг рамки»…
- Rasmni markazga qo'yish uchun uni bosib **По центру** tugmasini bosing.

**Rasm izohi (подпись):** rasm ostiga yoziladi:
*1-rasm. Registon maydoni*

Izoh odatda **markazda** va kichikroq shriftda bo'ladi. Ссылки → **Вставить название** buni avtomatik qiladi.

> Internetdan olingan rasmning manbasini ko'rsating, bu mualliflik huquqi talabi.`),
  quiz: [
    Q(`Rasm qaysi vkladkadan qo'yiladi?`, `Вставка`, [`Главная`, `Макет`, `Вид`]),
    Q(`Rasm proporsiyasini buzmay kattalashtirish?`, `Burchakdagi markerni tortish`, [`Yon tomondagi markerni tortish`, `Ustiga ikki marta bosish`, `Yuqoridagi markerni tortish`]),
    Q(`«Обтекание текстом» nima?`, `Rasm va matnning o'zaro joylashuvi`, [`Rasmning rangi va yorqinligi`, `Rasm ostidagi nom va raqam`, `Rasmning eni va bo'yi`]),
    Q(`Rasm izohi qanday yoziladi?`, `1-rasm. Nomi`, [`Rasm: 1, nomi`, `Nomi (1-rasm)`, `#1 rasm nomi`]),
    Q(`Izoh odatda qanday tekislanadi?`, `Markazda`, [`O'ngda`, `Chapda`, `По ширине`]),
    Q(`Internetdan olingan rasm uchun nima ko'rsatiladi?`, `Manba`, [`Rasm hajmi`, `Rang`, `Hech narsa`])
  ],
  prac: { type: 'doc', html: P('Mening sevimli joyim') + P('Kutubxona: bu yerda tinch va ko\'p qiziqarli kitoblar bor.') + P('<br>'),
    task: `<ol><li>Matn ostiga <b>Вставка → Рисунки</b> dan «Kitob» rasmini qo'ying.</li><li>Rasm ostiga yangi abzacda izoh yozing: <b>1-rasm. Kutubxona</b>.</li><li>Izohni <b>markazga</b> tekislang.</li></ol>`,
    checks: [
      ['Hujjatda rasm bor', d => d.imgs() >= 1],
      ['Izoh «1-rasm. Kutubxona» yozilgan', d => /1-rasm\.? Kutubxona/i.test(d.text())],
      ['Izoh markazda', d => (d.block('1-rasm') || {}).align === 'center']
    ],
    sol: () => ({ h: P('Mening sevimli joyim') + P('Kutubxona: bu yerda tinch va ko\'p qiziqarli kitoblar bor.') + '<p style="text-align:center"><img src="' + 'data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E' + '" alt="Kitob" data-pic="Kitob"></p><p style="text-align:center">1-rasm. Kutubxona</p>' }) }
},
{
  t: `Sahifa: ориентация, поля, колонтитулы`, min: 25,
  key: `Макет → Ориентация (Книжная/Альбомная) va Поля (hoshiyalar). Вставка → Колонтитулы har sahifa tepasi va pastida takrorlanadigan yozuv, Номер страницы sahifa raqami.`,
  theory: M(`**Макет** vkladkasi → **Параметры страницы**:

| Sozlama | Variantlar |
| **Ориентация** | **Книжная** (tik, vertikal), **Альбомная** (yotiq, gorizontal) |
| **Поля** | **Обычные** (chap 3 sm, o'ng 1,5 sm, yuqori/pastki 2 sm), **Узкие** (1,27 sm), **Широкие** |
| **Размер** | A4 (odatiy), A5, Letter |

Keng jadval yoki diagramma uchun **Альбомная** ishlatiladi.

**Колонтитулы** (Вставка → Колонтитулы):
- **Верхний колонтитул**: har sahifa tepasidagi yozuv (maktab nomi, mavzu).
- **Нижний колонтитул**: pastki yozuv (muallif, sana).
- **Номер страницы**: sahifa raqami avtomatik qo'yiladi.

Kolontitul **bir marta** yoziladi va hamma sahifada takrorlanadi.

> Rasmiy talablar: A4, Times New Roman 14, interval 1,5, chap hoshiya 3 sm.`),
  quiz: [
    Q(`Yotiq (gorizontal) sahifa?`, `Альбомная`, [`Книжная`, `Узкая`, `Обычная`]),
    Q(`Hoshiyalar ruscha?`, `Поля`, [`Отступы`, `Границы`, `Края`]),
    Q(`Har sahifa tepasidagi takrorlanuvchi yozuv?`, `Верхний колонтитул`, [`Нижний колонтитул`, `Концевая сноска`, `Название объекта`]),
    Q(`Sahifa raqamini qo'yish?`, `Вставка → Номер страницы`, [`Главная → Нумерация`, `Макет → Поля страницы`, `Вид → Номер страницы`]),
    Q(`Ориентация qaysi vkladkada?`, `Макет`, [`Главная`, `Вставка`, `Вид`]),
    Q(`Odatiy qog'oz o'lchami?`, `A4`, [`A3`, `A5`, `B5`])
  ],
  prac: { type: 'doc', html: P('Haftalik dars jadvali') + P('Bu hujjat keng jadval uchun tayyorlanmoqda.'),
    task: `<ol><li><b>Макет → Ориентация → Альбомная</b>.</li><li><b>Макет → Поля → Узкие</b>.</li><li><b>Вставка → Верхний колонтитул</b> ni bosib, unga <b>ZIS 7-A sinf</b> deb yozing.</li><li><b>Вставка → Номер страницы</b> ni yoqing.</li></ol>`,
    checks: [
      ['Ориентация: Альбомная', d => d.page().o === 'l'],
      ['Поля: Узкие', d => d.page().m === 'u'],
      ['Верхний колонтитул: «ZIS 7-A sinf»', d => /ZIS/i.test(d.page().hd) && /7-A/i.test(d.page().hd)],
      ['Номер страницы yoqilgan', d => d.page().pn]
    ],
    sol: () => ({ h: P('Haftalik dars jadvali') + P('Bu hujjat keng jadval uchun tayyorlanmoqda.'), o: 'l', m: 'u', hd: 'ZIS 7-A sinf', ft: '', pn: true }) }
},
{
  t: `Yakuniy loyiha: maktab e'loni`, min: 40,
  key: `Tayyor hujjat bir nechta ko'nikmani birlashtiradi: sarlavha stili, tekislash, shrift, ro'yxat, jadval, rasm va kolontitul.`,
  theory: M(`Endi maktab tadbiri haqida **e'lon** tayyorlaymiz. Yaxshi e'lon:

1. **Sarlavha**: katta, qalin, markazda (Заголовок 1 + По центру).
2. **Asosiy ma'lumot**: qachon, qayerda, kim uchun.
3. **Dastur**: tartib bilan, raqamli ro'yxat.
4. **Jadval**: masalan sinflar va vaqtlar.
5. **Rasm**: e'tiborni tortadi.
6. **Kolontitul**: maktab nomi.
7. **Imzo**: o'ngda.

**Dizayn maslahatlari:**
- 2–3 tadan ortiq shrift ishlatmang.
- Rangni me'yorida ishlating.
- Bo'sh joy ham dizaynning bir qismi: matnni tiqilinch qilmang.`),
  quiz: [
    Q(`E'lon sarlavhasi uchun eng yaxshi format?`, `Заголовок 1, markazda`, [`Обычный, chapda`, `Заголовок 3, o'ngda`, `Цитата, markazda`]),
    Q(`Tadbir dasturi uchun qaysi ro'yxat?`, `Нумерация`, [`Маркеры`, `Ro'yxat kerak emas`, `Колонтитул`]),
    Q(`Bitta hujjatda nechta shrift tavsiya etiladi?`, `2–3 tadan ko'p emas`, [`Iloji boricha ko'p`, `Har abzacda boshqa`, `Kamida 5–6 ta`]),
    Q(`Imzo qayerda?`, `O'ngda`, [`Markazda`, `Tepada`, `Jadvalda`]),
    Q(`Maktab nomi har sahifada chiqishi uchun?`, `Колонтитул`, [`Har sahifaga yozish`, `Сноска`, `Заголовок 2`]),
    Q(`E'londagi asosiy ma'lumot?`, `Qachon, qayerda, kim uchun`, [`Muallif, sinf, uning bahosi`, `Shrift, rang, rasm o'lchami`, `Faqat sarlavha va chiroyli rasm`])
  ],
  prac: { type: 'doc', html: P('<br>'),
    task: `<p>«<b>Bilimlar bayrami</b>» tadbiri haqida e'lon tayyorlang:</p><ol><li>Sarlavha «Bilimlar bayrami»: <b>Заголовок 1</b>, markazda.</li><li>Sana va joy yozilgan abzac (masalan «1-sentyabr, 9:00, maktab hovlisi»).</li><li>Dastur: <b>нумерация</b> bilan kamida 3 band.</li><li>Kamida 2×3 jadval (masalan sinf va vaqt).</li><li>Bitta rasm.</li><li><b>Нижний колонтитул</b>: maktab nomi (ZIS).</li><li>Oxirgi abzac «Ma'muriyat»: o'ngda.</li></ol>`,
    checks: [
      ['Sarlavha: Заголовок 1 va markazda', d => { const b = d.block('Bilimlar bayrami'); return !!b && b.tag === 'h1' && b.align === 'center'; }],
      ['Sana yoki vaqt yozilgan', d => /\d{1,2}[-:.]/.test(d.text())],
      ['Нумерация, kamida 3 band', d => d.lists().some(l => l.type === 'ol' && l.items.filter(Boolean).length >= 3)],
      ['Jadval kamida 2 ustun × 3 satr', d => d.tables().some(t => t.cols >= 2 && t.rows >= 3 && t.filled >= 4)],
      ['Rasm bor', d => d.imgs() >= 1],
      ['Нижний колонтитул: ZIS', d => /ZIS/i.test(d.page().ft)],
      ['«Ma\'muriyat» o\'ngda', d => (d.block('Ma\'muriyat') || {}).align === 'right']
    ],
    sol: () => ({ h: '<h1 style="text-align:center">Bilimlar bayrami</h1>' + P('1-sentyabr, 9:00, maktab hovlisi') + '<ol><li>Madhiya</li><li>Direktor tabrigi</li><li>Birinchi qo\'ng\'iroq</li></ol><table class="wd-t"><tbody><tr><td>Sinf</td><td>Vaqt</td></tr><tr><td>1-sinflar</td><td>9:00</td></tr><tr><td>5-sinflar</td><td>10:00</td></tr></tbody></table><p><img src="data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%2F%3E" alt="Maktab" data-pic="Maktab"></p><p style="text-align:right">Ma\'muriyat</p>', ft: 'ZIS', hd: '', o: 'p', m: 'n', pn: false }) }
}
]});
}
