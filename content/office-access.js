/* Office bo'limi: Microsoft Access (rus tilidagi interfeys), 10 dars. Amaliyot: chapda vazifa, o'ngda ma'lumotlar bazasi. */
{
const M = KM.md, Q = (q, a, w, why) => [q, [a].concat(w), 0, why || ''];
const D = (d, m, y) => Date.UTC(y, m - 1, d);
const fld = (n, t, key) => ({ n, t, key: !!key, d: '' });
const PUP = () => ({ 'Ученики': { fields: [fld('Код', 'Счетчик', 1), fld('Фамилия', 'Короткий текст'), fld('Имя', 'Короткий текст'), fld('Класс', 'Числовой'), fld('Город', 'Короткий текст'), fld('ДатаРождения', 'Дата и время')], rows: [
  { 'Код': 1, 'Фамилия': 'Aliyev', 'Имя': 'Bobur', 'Класс': 7, 'Город': 'Toshkent', 'ДатаРождения': D(20, 5, 2012) },
  { 'Код': 2, 'Фамилия': 'Karimova', 'Имя': 'Laylo', 'Класс': 8, 'Город': 'Samarqand', 'ДатаРождения': D(1, 9, 2011) },
  { 'Код': 3, 'Фамилия': 'Saidov', 'Имя': 'Jasur', 'Класс': 7, 'Город': 'Buxoro', 'ДатаРождения': D(15, 11, 2012) },
  { 'Код': 4, 'Фамилия': 'Rahimova', 'Имя': 'Malika', 'Класс': 9, 'Город': 'Toshkent', 'ДатаРождения': D(2, 9, 2010) },
  { 'Код': 5, 'Фамилия': 'Toshev', 'Имя': 'Sardor', 'Класс': 7, 'Город': 'Samarqand', 'ДатаРождения': D(8, 3, 2012) },
  { 'Код': 6, 'Фамилия': 'Nazarova', 'Имя': 'Dilnoza', 'Класс': 8, 'Город': 'Toshkent', 'ДатаРождения': D(30, 6, 2011) },
  { 'Код': 7, 'Фамилия': 'Umarov', 'Имя': 'Aziz', 'Класс': 9, 'Город': 'Buxoro', 'ДатаРождения': D(12, 1, 2010) },
  { 'Код': 8, 'Фамилия': 'Yusupova', 'Имя': 'Zarina', 'Класс': 7, 'Город': 'Toshkent', 'ДатаРождения': D(25, 12, 2012) }] } });
const BOOKF = () => [fld('Код', 'Счетчик', 1), fld('Название', 'Короткий текст'), fld('Автор', 'Короткий текст'), fld('Год', 'Числовой'), fld('Цена', 'Денежный')];
const BOOKS = () => [
  { 'Код': 1, 'Название': 'O\'tkan kunlar', 'Автор': 'Abdulla Qodiriy', 'Год': 1926, 'Цена': 45000 },
  { 'Код': 2, 'Название': 'Sariq devni minib', 'Автор': 'Xudoyberdi To\'xtaboyev', 'Год': 1968, 'Цена': 38000 },
  { 'Код': 3, 'Название': 'Shum bola', 'Автор': 'G\'afur G\'ulom', 'Год': 1936, 'Цена': 32000 },
  { 'Код': 4, 'Название': 'Kichkina shahzoda', 'Автор': 'Antuan de Sent-Ekzyuperi', 'Год': 1943, 'Цена': 55000 },
  { 'Код': 5, 'Название': 'Alkimyogar', 'Автор': 'Paulo Koelo', 'Год': 1988, 'Цена': 62000 }];
const F = (t, n) => t && t.fields.find(f => f.n.toLowerCase() === n.toLowerCase());
KM.kurs({ n: 'access', sec: 'office', o: 24, stage: 'yuqori', ic: 'A', tag: 'Office · Access', free: true, t: 'Microsoft Access',
  d: `Ma'lumotlar bazasi: jadval tuzish, ma'lumot turlari, kalit maydon, yozuv kiritish, so'rovlar va shartlar, forma va hisobot. Interfeys rus tilida.`,
  lessons: [
{
  t: `Ma'lumotlar bazasi nima?`, min: 25,
  key: `Ma'lumotlar bazasi (база данных) tartiblangan jadvallar to'plami. Jadval ustuni maydon (поле), satri yozuv (запись) deyiladi.`,
  theory: M(`**Ma'lumotlar bazasi** (база данных, БД) ma'lumotlarni tartibli saqlash va tez topish uchun yaratiladi: maktab o'quvchilari, kutubxona kitoblari, do'kon tovarlari.

**Microsoft Access** ma'lumotlar bazasini boshqarish tizimi (СУБД).

Asosiy tushunchalar:

| Ruscha | O'zbekcha | Misol |
| Таблица | jadval | Ученики |
| Поле | maydon (ustun) | Фамилия, Класс |
| Запись | yozuv (satr) | bitta o'quvchi haqida ma'lumot |
| Ключевое поле | kalit maydon | Код (har yozuvda takrorlanmaydi) |

**Excel bilan farqi:** Excel'da istalgan katakka istalgan narsa yoziladi. Access'da esa har maydonning **turi** qat'iy: «Класс» ga faqat son yoziladi. Bu xatolardan saqlaydi.

**Yozuv qo'shish:** jadvalning eng pastki **✱** belgili satriga yoziladi. Access yozuvni **avtomatik saqlaydi**.`),
  quiz: [
    Q(`Jadval satri Access'da qanday ataladi?`, `Запись (yozuv)`, [`Поле (maydon)`, `Ключ (kalit)`, `Форма (shakl)`]),
    Q(`Jadval ustuni?`, `Поле (maydon)`, [`Запись (yozuv)`, `Ключ (kalit)`, `Отчет (hisobot)`]),
    Q(`Har yozuvni yagona aniqlovchi maydon?`, `Ключевое поле`, [`Первое поле`, `Счетчик записей`, `Заголовок`]),
    Q(`Yangi yozuv qayerga kiritiladi?`, `✱ belgili oxirgi satrga`, [`Jadvalning eng birinchi satriga`, `Kalit belgili ustunga`, `Konstruktor rejimiga`]),
    Q(`Access Excel'dan nimasi bilan farq qiladi?`, `Maydon turlari qat'iy, xato ma'lumot kiritilmaydi`, [`Formulalari Excel'nikidan ko'p va qulayroq`, `Unda diagramma chizish ancha oson`, `Unda faqat matnli ma'lumot saqlanadi`]),
    Q(`«СУБД» nima?`, `Ma'lumotlar bazasini boshqarish tizimi`, [`Elektron jadvallar bilan hisoblash dasturi`, `Kompyuterni boshqaruvchi operatsion tizim`, `Matnli hujjatlarni tahrirlash dasturi`])
  ],
  prac: { type: 'db', tables: PUP(),
    task: `<p><b>Ученики</b> jadvali ochiq. Pastdagi <b>✱</b> qatoriga ikkita yangi o'quvchi qo'shing (Фамилия, Имя, Класс, Город). Код o'zi qo'yiladi.</p>`,
    checks: [
      ['Kamida 10 ta yozuv (8 + 2)', d => d.table('Ученики').rows.length >= 10],
      ['Yangi yozuvlarda Фамилия va Имя to\'ldirilgan', d => d.table('Ученики').rows.slice(8).every(r => r['Фамилия'] && r['Имя'])],
      ['Yangi yozuvlarda Класс son bilan yozilgan', d => d.table('Ученики').rows.slice(8).every(r => typeof r['Класс'] === 'number')],
      ['Код avtomatik: 9 va 10', d => { const r = d.table('Ученики').rows; return r[8] && r[8]['Код'] === 9 && r[9] && r[9]['Код'] === 10; }]
    ],
    sol: () => { const t = PUP(); t['Ученики'].rows.push({ 'Код': 9, 'Фамилия': 'Ergashev', 'Имя': 'Nodir', 'Класс': 8, 'Город': 'Navoiy' }, { 'Код': 10, 'Фамилия': 'Qodirova', 'Имя': 'Sevara', 'Класс': 9, 'Город': 'Toshkent' }); return { t, q: {}, f: [], r: [] }; } }
},
{
  t: `Access oynasi va obyektlari`, min: 25,
  key: `Access bazasida 4 asosiy obyekt bor: Таблицы (saqlash), Запросы (qidirish), Формы (kiritish), Отчеты (chop etish). Ular chapdagi Область навигации da ko'rinadi.`,
  theory: M(`Access fayli (**.accdb**) bir nechta **obyektdan** iborat. Ular chapdagi **Область навигации** (navigatsiya paneli) da ko'rinadi:

| Obyekt | Vazifasi |
| **Таблицы** | ma'lumotni saqlaydi (asosiy) |
| **Запросы** | kerakli ma'lumotni topadi va saralaydi |
| **Формы** | ma'lumotni qulay kiritish va ko'rish oynasi |
| **Отчеты** | chop etish uchun chiroyli hisobot |

**Jadval rejimlari:**
- **Режим таблицы**: ma'lumotlarni ko'rish va kiritish
- **Конструктор**: jadval tuzilishi (maydon nomlari va turlari)

**Tahrirlash:** katakni bosing va tuzating. Yozuvni o'chirish uchun chapdagi **▸** belgisi bilan uni tanlab, **Главная → Удалить запись** bosiladi.

> Access o'zgarishni darhol faylga yozadi. Ctrl+Z faqat oxirgi tahrirni qaytaradi, shuning uchun o'chirishdan oldin o'ylang!`),
  quiz: [
    Q(`Ma'lumotni saqlovchi asosiy obyekt?`, `Таблицы`, [`Отчеты`, `Формы`, `Макросы`]),
    Q(`Kerakli ma'lumotni topuvchi obyekt?`, `Запросы`, [`Таблицы`, `Отчеты`, `Модули`]),
    Q(`Chop etish uchun obyekt?`, `Отчеты`, [`Формы`, `Запросы`, `Таблицы`]),
    Q(`Jadval tuzilishini o'zgartirish rejimi?`, `Конструктор`, [`Режим таблицы`, `Режим формы`, `Предварительный просмотр`]),
    Q(`Access fayl kengaytmasi?`, `.accdb`, [`.xlsx`, `.docx`, `.pptx`]),
    Q(`Obyektlar ro'yxati qayerda?`, `Область навигации (chapda)`, [`Область задач (o'ngda)`, `Строка состояния (pastda)`, `Лента (yuqorida)`])
  ],
  prac: { type: 'db', tables: (() => { const t = PUP(); t['Ученики'].rows[2]['Город'] = 'Buxora'; t['Ученики'].rows.push({ 'Код': 9, 'Фамилия': 'Toshev', 'Имя': 'Sardor', 'Класс': 7, 'Город': 'Samarqand', 'ДатаРождения': D(8, 3, 2012) }); return t; })(),
    task: `<ol><li>Saidov Jasurning shahri xato yozilgan: <b>Buxora</b> → <b>Buxoro</b> qilib tuzating.</li><li>Toshev Sardor ikki marta kiritilgan. Oxirgi (Код = 9) yozuvni o'chiring: chapdagi ▸ bilan tanlang, <b>Главная → Удалить запись</b>.</li><li>Malika Rahimovaning sinfini <b>10</b> ga o'zgartiring.</li></ol>`,
    checks: [
      ['«Buxora» tuzatildi', d => d.table('Ученики').rows.every(r => r['Город'] !== 'Buxora') && d.table('Ученики').rows.find(r => r['Фамилия'] === 'Saidov')['Город'] === 'Buxoro'],
      ['Takror yozuv (Код 9) o\'chirildi, Toshev bitta qoldi', d => d.table('Ученики').rows.filter(r => r['Фамилия'] === 'Toshev').length === 1 && !d.table('Ученики').rows.some(r => r['Код'] === 9)],
      ['Rahimova: Класс = 10', d => (d.table('Ученики').rows.find(r => r['Фамилия'] === 'Rahimova') || {})['Класс'] === 10],
      ['Boshqa yozuvlar o\'chmagan (8 ta)', d => d.table('Ученики').rows.length === 8]
    ],
    sol: () => { const t = PUP(); t['Ученики'].rows[3]['Класс'] = 10; return { t, q: {}, f: [], r: [] }; } }
},
{
  t: `Jadval yaratish: Конструктор va ma'lumot turlari`, min: 30,
  key: `Jadval Конструктор rejimida yaratiladi: har maydonga nom va тип данных beriladi: Счетчик, Короткий текст, Числовой, Денежный, Дата и время, Логический.`,
  theory: M(`**Yangi jadval:** Создание → **Конструктор таблиц**. Har satrda bitta **maydon** ta'riflanadi:
- **Имя поля**: nomi (masalan «Название»)
- **Тип данных**: turi
- **Описание**: izoh (ixtiyoriy)

**Ma'lumot turlari:**

| Тип данных | Nima uchun | Misol |
| **Счетчик** | avtomatik raqam 1, 2, 3… | Код |
| **Короткий текст** | 255 belgigacha matn | Фамилия, telefon |
| **Длинный текст** | uzun matn | izoh |
| **Числовой** | hisoblanadigan son | Год, Класс |
| **Денежный** | pul summasi | Цена |
| **Дата и время** | sana | ДатаРождения |
| **Логический** | Ha/Yo'q | Сдана (qaytarildimi) |

**To'g'ri tur tanlash muhim:** telefon raqami **Короткий текст** bo'ladi, son emas, chunki u bilan hisob qilinmaydi va boshida + yoki 0 bo'ladi.`),
  quiz: [
    Q(`Avtomatik 1, 2, 3 raqamlovchi tur?`, `Счетчик`, [`Числовой`, `Логический`, `Короткий текст`]),
    Q(`Telefon raqami uchun tur?`, `Короткий текст`, [`Числовой`, `Денежный`, `Счетчик`]),
    Q(`Kitob narxi uchun?`, `Денежный`, [`Короткий текст`, `Логический`, `Дата и время`]),
    Q(`«Kitob qaytarildimi?» (ha/yo'q) uchun?`, `Логический`, [`Короткий текст`, `Числовой`, `Счетчик`]),
    Q(`Yangi jadval tuzilishini yaratish?`, `Создание → Конструктор таблиц`, [`Главная → Режим таблицы`, `Создание → Мастер отчетов`, `Внешние данные → Excel`]),
    Q(`Короткий текст necha belgigacha?`, `255`, [`10`, `1000`, `64`])
  ],
  prac: { type: 'db', tables: {},
    task: `<p>Bo'sh bazada <b>Создание → Конструктор таблиц</b> bilan <b>Книги</b> nomli jadval yarating. Maydonlar:</p><table><tr><th>Имя поля</th><th>Тип данных</th></tr><tr><td>Код</td><td>Счетчик</td></tr><tr><td>Название</td><td>Короткий текст</td></tr><tr><td>Автор</td><td>Короткий текст</td></tr><tr><td>Год</td><td>Числовой</td></tr><tr><td>Цена</td><td>Денежный</td></tr></table>`,
    checks: [
      ['«Книги» jadvali bor', d => !!d.table('Книги')],
      ['Код: Счетчик', d => (F(d.table('Книги'), 'Код') || {}).t === 'Счетчик'],
      ['Название va Автор: Короткий текст', d => (F(d.table('Книги'), 'Название') || {}).t === 'Короткий текст' && (F(d.table('Книги'), 'Автор') || {}).t === 'Короткий текст'],
      ['Год: Числовой', d => (F(d.table('Книги'), 'Год') || {}).t === 'Числовой'],
      ['Цена: Денежный', d => (F(d.table('Книги'), 'Цена') || {}).t === 'Денежный']
    ],
    sol: () => ({ t: { 'Книги': { fields: BOOKF(), rows: [] } }, q: {}, f: [], r: [] }) }
},
{
  t: `Kalit maydon (Ключевое поле)`, min: 25,
  key: `Ключевое поле har yozuvni yagona aniqlaydi va takrorlanmaydi. Odatda Код (Счетчик) maydoni kalit qilinadi: Конструктор → 🔑 Ключевое поле.`,
  theory: M(`**Ключевое поле** (kalit maydon, первичный ключ) har bir yozuvni **yagona** aniqlaydi. Uning qiymati:
- **takrorlanmaydi** (ikki o'quvchining Код i bir xil bo'lmaydi);
- **bo'sh bo'lmaydi**.

Nima uchun familiya kalit bo'la olmaydi? Chunki ikki o'quvchining familiyasi bir xil bo'lishi mumkin!

**Eng yaxshi kalit:** **Счетчик** turidagi **Код** maydoni. Access raqamni o'zi beradi.

**Kalit qo'yish:** Конструктор → maydon satrini tanlang → **🔑 Ключевое поле** tugmasi.

Kalit maydon jadvallarni **bog'lash** (связи) uchun ham kerak: masalan «Выдача книг» jadvali o'quvchini uning kodi orqali topadi.

> Pasport seriyasi, JShShIR, ID karta raqami ham hayotdagi «kalit maydonlar».`),
  quiz: [
    Q(`Kalit maydon qiymati qanday bo'ladi?`, `Takrorlanmaydi va bo'sh bo'lmaydi`, [`Doim matn ko'rinishida bo'ladi`, `Istalgancha takrorlanishi mumkin`, `Bo'sh qolsa ham bo'laveradi`]),
    Q(`Nima uchun Фамилия kalit bo'la olmaydi?`, `Familiyalar takrorlanishi mumkin`, [`Familiya juda uzun bo'lishi mumkin`, `Familiya faqat kirillcha yoziladi`, `Familiya sonlardan iborat emas`]),
    Q(`Kalit uchun eng qulay tur?`, `Счетчик`, [`Логический`, `Длинный текст`, `Дата и время`]),
    Q(`Kalit qayerda qo'yiladi?`, `Конструктор rejimida`, [`Отчет rejimida`, `Форма rejimida`, `Таблица rejimida`]),
    Q(`Kalit maydon yana nima uchun kerak?`, `Jadvallarni bog'lash uchun`, [`Jadvalni bo'yash uchun`, `Jadvalni chop etish uchun`, `Faylni parollash uchun`]),
    Q(`Hayotdagi kalit maydonga misol?`, `ID karta raqami`, [`Ismi`, `Tug'ilgan oyi`, `Sevimli fani`])
  ],
  prac: { type: 'db', tables: (() => { const t = PUP(); t['Ученики'].fields.forEach(f => { f.key = false; }); return t; })(),
    task: `<ol><li><b>Ученики</b> jadvalini <b>Конструктор</b> da oching (Главная → Конструктор).</li><li><b>Код</b> maydonini 🔑 <b>ключевое поле</b> qiling.</li><li>Yangi maydon qo'shing: <b>Телефон</b>, turi <b>Короткий текст</b>.</li></ol>`,
    checks: [
      ['Код: ключевое поле', d => (F(d.table('Ученики'), 'Код') || {}).key === true],
      ['Faqat bitta kalit maydon', d => d.table('Ученики').fields.filter(f => f.key).length === 1],
      ['«Телефон» maydoni: Короткий текст', d => (F(d.table('Ученики'), 'Телефон') || {}).t === 'Короткий текст']
    ],
    sol: () => { const t = PUP(); t['Ученики'].fields.push(fld('Телефон', 'Короткий текст')); return { t, q: {}, f: [], r: [] }; } }
},
{
  t: `Ma'lumot kiritish va tur tekshiruvi`, min: 30,
  key: `Режим таблицы da yozuvlar kiritiladi. Access har maydon turini tekshiradi: Числовой maydonga matn yozilsa, «Введенное значение не соответствует типу данных» xabari chiqadi.`,
  theory: M(`**Режим таблицы** (jadval rejimi) da yozuvlar kiritiladi:
- **Tab** yoki **Enter**: keyingi maydon;
- yangi yozuv eng pastdagi **✱** qatorga;
- **Счетчик** maydoniga yozilmaydi, u avtomatik to'ladi.

**Tur tekshiruvi:** Access noto'g'ri ma'lumotni qabul qilmaydi:
- «Год» (Числовой) ga **«ikki ming»** yozsangiz:
  *Введенное значение не соответствует типу данных* (kiritilgan qiymat ma'lumot turiga mos emas).
- Sana **kk.oo.yyyy** ko'rinishida: 01.09.2026.
- Pul summasi raqam bilan: 45000.

**Yaxshi amaliyot:**
- Bir xil narsani bir xil yozing: «Toshkent», «Тошкент» emas.
- Ortiqcha bo'sh joy qoldirmang.`),
  quiz: [
    Q(`Числовой maydonga «ikki ming» yozilsa?`, `Xato: qiymat ma'lumot turiga mos emas`, [`Qiymat avtomatik 2000 soniga aylanadi`, `Qiymat matn bo'lib saqlanib qoladi`, `Maydon turi o'zi matnga o'zgaradi`]),
    Q(`Счетчик maydoni qanday to'ldiriladi?`, `Avtomatik`, [`Qo'lda yoziladi`, `Formula bilan`, `So'rov orqali`]),
    Q(`Sana qaysi ko'rinishda kiritiladi?`, `01.09.2026`, [`2026.sentyabr`, `1-sentyabr`, `01/2026`]),
    Q(`Keyingi maydonga o'tish?`, `Tab yoki Enter`, [`Esc yoki Delete`, `Ctrl+Z yoki F5`, `Shift yoki Alt`]),
    Q(`Nima uchun bir xil yozish muhim?`, `Qidiruv va so'rovlar to'g'ri ishlashi uchun`, [`Fayl hajmi kichikroq bo'lishi uchun`, `Jadval chiroyliroq ko'rinishi uchun`, `Access faylni ochishga ruxsat berishi uchun`]),
    Q(`Yangi yozuv qatorida qaysi belgi bor?`, `✱`, [`▸`, `🔑`, `#`])
  ],
  prac: { type: 'db', tables: { 'Книги': { fields: BOOKF(), rows: [] } },
    task: `<p><b>Книги</b> jadvaliga kamida <b>5 ta</b> kitob kiriting: Название, Автор, Год (son), Цена (son). Masalan:</p><p>O'tkan kunlar · Abdulla Qodiriy · 1926 · 45000</p><p>Raqam o'rniga so'z yozib ko'ring va Access qanday xabar berishini ko'ring.</p>`,
    checks: [
      ['Kamida 5 ta yozuv', d => d.table('Книги').rows.length >= 5],
      ['Hammasida Название va Автор bor', d => d.table('Книги').rows.length > 0 && d.table('Книги').rows.every(r => r['Название'] && r['Автор'])],
      ['Год: 1500–2026 oralig\'idagi son', d => d.table('Книги').rows.length > 0 && d.table('Книги').rows.every(r => typeof r['Год'] === 'number' && r['Год'] >= 1500 && r['Год'] <= 2026)],
      ['Цена: musbat son', d => d.table('Книги').rows.length > 0 && d.table('Книги').rows.every(r => typeof r['Цена'] === 'number' && r['Цена'] > 0)],
      ['Код avtomatik 1, 2, 3…', d => d.table('Книги').rows.every((r, i) => r['Код'] === i + 1)]
    ],
    sol: () => ({ t: { 'Книги': { fields: BOOKF(), rows: BOOKS() } }, q: {}, f: [], r: [] }) }
},
{
  t: `Логический va Дата и время turlari`, min: 25,
  key: `Логический maydon katakchadan iborat (☑ Да / ☐ Нет). Дата и время maydoniga sana kiritiladi. Ular bilan so'rovlarda saralash va filtrlash qulay.`,
  theory: M(`**Логический** (Да/Нет): faqat ikki qiymat. Jadvalda **katakcha** ☑ ko'rinishida chiqadi.
Misollar: «Сдана» (kitob qaytarildimi), «Оплачено» (to'langanmi), «Отличник».

**Дата и время**: sana va vaqt.
Misollar: «ДатаВыдачи» (berilgan sana), «ДатаРождения».

Sana maydonlarida:
- saralash xronologik tartibda ishlaydi;
- so'rovda shart **#01.09.2026#** ko'rinishida yoziladi;
- **Between #01.09.2026# And #30.09.2026#**: sentyabr oyi.

**Jadvalni saralash** (Режим таблицы): ustun sarlavhasini bosing yoki **Главная → По возрастанию / По убыванию**.`),
  quiz: [
    Q(`Ha/Yo'q qiymatli tur?`, `Логический`, [`Короткий текст`, `Числовой`, `Счетчик`]),
    Q(`Логический maydon jadvalda qanday ko'rinadi?`, `Katakcha ☑`, [`Matn «Ha»`, `Son 1`, `Ro'yxat ▾`]),
    Q(`So'rovda sana qanday yoziladi?`, `#01.09.2026#`, [`"01.09.2026"`, `(01.09.2026)`, `[01.09.2026]`]),
    Q(`Sentyabr oyidagi sanalar sharti?`, `Between #01.09.2026# And #30.09.2026#`, [`Between "01.09.2026" And "30.09.2026"`, `Like "сентябрь 2026"`, `>#01.09.2026# Or <#30.09.2026#`]),
    Q(`Jadvalni kamayish bo'yicha saralash?`, `По убыванию`, [`По возрастанию`, `Фильтр`, `Удалить`]),
    Q(`«Сдана» maydoni uchun mos tur?`, `Логический`, [`Дата и время`, `Денежный`, `Длинный текст`])
  ],
  prac: { type: 'db', tables: { 'Книги': { fields: BOOKF(), rows: BOOKS() } },
    task: `<ol><li><b>Конструктор</b> da <b>Книги</b> jadvaliga ikki maydon qo'shing: <b>ДатаВыдачи</b> (Дата и время) va <b>Сдана</b> (Логический).</li><li><b>Режим таблицы</b> ga qayting: kamida 3 ta kitobga berilgan sanani yozing (masalan 05.09.2026), kamida 2 tasiga ☑ Сдана belgisini qo'ying.</li></ol>`,
    checks: [
      ['ДатаВыдачи: Дата и время', d => (F(d.table('Книги'), 'ДатаВыдачи') || {}).t === 'Дата и время'],
      ['Сдана: Логический', d => (F(d.table('Книги'), 'Сдана') || {}).t === 'Логический'],
      ['Kamida 3 ta kitobda sana bor', d => d.table('Книги').rows.filter(r => typeof r['ДатаВыдачи'] === 'number').length >= 3],
      ['Kamida 2 ta kitob ☑ Сдана', d => d.table('Книги').rows.filter(r => r['Сдана'] === true).length >= 2]
    ],
    sol: () => { const r = BOOKS(); r.forEach((x, i) => { if (i < 3) x['ДатаВыдачи'] = D(5 + i, 9, 2026); if (i < 2) x['Сдана'] = true; }); return { t: { 'Книги': { fields: BOOKF().concat([fld('ДатаВыдачи', 'Дата и время'), fld('Сдана', 'Логический')]), rows: r } }, q: {}, f: [], r: [] }; } }
},
{
  t: `So'rovlar: Конструктор запросов`, min: 30,
  key: `So'rov (запрос) jadvaldan kerakli maydonlar va yozuvlarni ajratib beradi. Создание → Конструктор запросов, maydonlarni tanlash, Сортировка, ! Выполнить, Сохранить.`,
  theory: M(`**Запрос** (so'rov) jadvalga beriladigan savol: «Menga faqat familiya va sinfni, alifbo tartibida ko'rsat».

**Konstruktor bilan so'rov yaratish:**
1. **Создание → Конструктор запросов**.
2. Jadvalni tanlang.
3. Kerakli **maydonlarni** pastki to'rga qo'shing (maydon nomini bosing).
4. **Сортировка**: по возрастанию / по убыванию.
5. **Вывод на экран**: ☑ bo'lsa natijada ko'rinadi.
6. **! Выполнить**: natijani ko'rish.
7. **Сохранить** (Ctrl+S): nom berib saqlash.

So'rov ma'lumotni **nusxalamaydi**: jadval o'zgarsa, so'rov natijasi ham yangilanadi.

**Режим SQL**: Access so'rovni **SQL** tilida yozib qo'yadi:
*SELECT Фамилия, Класс FROM Ученики ORDER BY Фамилия;*`),
  quiz: [
    Q(`So'rov yaratish yo'li?`, `Создание → Конструктор запросов`, [`Главная → Режим таблицы`, `Создание → Конструктор отчетов`, `Файл → Создать → Запрос`]),
    Q(`Natijani ko'rish tugmasi?`, `! Выполнить`, [`Сохранить`, `Вид`, `Конструктор`]),
    Q(`«Вывод на экран» ☐ bo'lsa?`, `Maydon natijada ko'rinmaydi`, [`Maydon jadvaldan o'chadi`, `So'rov xato chiqaradi`, `Maydon saralanmaydi`]),
    Q(`So'rov ma'lumotni nusxalaydimi?`, `Yo'q, jadvaldan har safar oladi`, [`Ha, alohida jadvalga saqlaydi`, `Ha, lekin faqat birinchi marta`, `Yo'q, uni o'chirib tashlaydi`]),
    Q(`SQL da saralash so'zi?`, `ORDER BY`, [`SORT`, `WHERE`, `FROM`]),
    Q(`So'rovni saqlash?`, `Ctrl+S (Сохранить)`, [`Ctrl+Z (Отменить)`, `Ctrl+P (Печать)`, `Ctrl+F (Найти)`])
  ],
  prac: { type: 'db', tables: PUP(),
    task: `<p>So'rov yarating: <b>Ученики</b> jadvalidan faqat <b>Фамилия</b>, <b>Имя</b>, <b>Класс</b> maydonlari, <b>Фамилия bo'yicha o'sish tartibida</b>. Bajaring (! Выполнить) va <b>Список</b> nomi bilan saqlang.</p>`,
    checks: [
      ['«Список» so\'rovi saqlangan', d => !!d.queries()['Список']],
      ['Natijada faqat Фамилия, Имя, Класс', d => { const r = d.run('Список'); return !!r && r.cols.map(c => c.n).join('|') === 'Фамилия|Имя|Класс'; }],
      ['Фамилия bo\'yicha alifbo tartibida', d => { const r = d.run('Список'); if (!r || r.rows.length < 2) return false; for (let i = 1; i < r.rows.length; i++) if (String(r.rows[i - 1][0]).localeCompare(String(r.rows[i][0]), 'ru') > 0) return false; return true; }],
      ['Hamma 8 ta o\'quvchi', d => (d.run('Список') || { rows: [] }).rows.length === 8]
    ],
    sol: () => ({ t: PUP(), q: { 'Список': { n: 'Список', tb: 'Ученики', c: [{ f: 'Фамилия', s: 'a', v: true, k: '' }, { f: 'Имя', s: '', v: true, k: '' }, { f: 'Класс', s: '', v: true, k: '' }] } }, f: [], r: [] }) }
},
{
  t: `So'rov shartlari: Условие отбора`, min: 35,
  key: `«Условие отбора» qatoriga shart yoziladi: 7, >=8, "Toshkent", Like "A*", Between 1 And 5, "Toshkent" Or "Buxoro". Faqat shartga mos yozuvlar chiqadi.`,
  theory: M(`So'rovning **Условие отбора** (tanlash sharti) qatori filtrdek ishlaydi:

| Shart | Ma'nosi |
| 7 | 7 ga teng |
| >=8 | 8 va undan katta |
| <>7 | 7 ga teng emas |
| "Toshkent" | aynan Toshkent |
| Like "A*" | A harfi bilan boshlanadi |
| Between 8 And 9 | 8 dan 9 gacha |
| "Toshkent" Or "Buxoro" | ikkalasidan biri |
| >#01.01.2012# | sanadan keyin |
| Is Null | bo'sh |

**Bir nechta maydonda shart** bo'lsa (bir qatorda), ular **И** (va) bilan bog'lanadi: Класс = 7 **va** Город = "Toshkent".

Matn qo'shtirnoqda yoziladi, sana **#** ichida.`),
  quiz: [
    Q(`Familiyasi «S» bilan boshlanuvchilar?`, `Like "S*"`, [`="S"`, `>S`, `Between S`]),
    Q(`8 va 9-sinflar?`, `Between 8 And 9`, [`8-9`, `>8 And <9`, `"8,9"`]),
    Q(`Toshkent yoki Buxoro?`, `"Toshkent" Or "Buxoro"`, [`"Toshkent" And "Buxoro"`, `"Toshkent, Buxoro"`, `Like "Toshkent Buxoro"`]),
    Q(`Ikki maydondagi shart bir qatorda bo'lsa?`, `И (ikkalasi ham bajarilishi kerak)`, [`ИЛИ (bittasi bajarilsa ham yetarli)`, `НЕ (ikkalasi ham bajarilmasligi kerak)`, `Faqat birinchi shart hisobga olinadi`]),
    Q(`Sana sharti qanday yoziladi?`, `>#01.01.2012#`, [`>"01.01.2012"`, `>01.01.2012`, `>[01.01.2012]`]),
    Q(`Bo'sh qiymatlarni topish?`, `Is Null`, [`= ""`, `Empty`, `Null()`])
  ],
  prac: { type: 'db', tables: PUP(),
    task: `<p><b>Ученики</b> jadvalidan ikkita so'rov yarating va saqlang:</p><ol><li><b>Семиклассники</b>: faqat 7-sinflar (Класс = 7), Фамилия va Класс maydonlari.</li><li><b>ТошкентБухара</b>: Город «Toshkent» yoki «Buxoro» bo'lganlar, Фамилия va Город maydonlari.</li></ol>`,
    checks: [
      ['«Семиклассники» saqlangan', d => !!d.queries()['Семиклассники']],
      ['Семиклассники: 4 ta o\'quvchi, hammasi 7-sinf', d => { const r = d.run('Семиклассники'); if (!r) return false; const k = r.cols.findIndex(c => c.n === 'Класс'); return r.rows.length === 4 && k >= 0 && r.rows.every(x => x[k] === 7); }],
      ['«ТошкентБухара» saqlangan', d => !!d.queries()['ТошкентБухара']],
      ['ТошкентБухара: 6 ta, faqat Toshkent va Buxoro', d => { const r = d.run('ТошкентБухара'); if (!r) return false; const k = r.cols.findIndex(c => c.n === 'Город'); return r.rows.length === 6 && k >= 0 && r.rows.every(x => x[k] === 'Toshkent' || x[k] === 'Buxoro'); }]
    ],
    sol: () => ({ t: PUP(), q: { 'Семиклассники': { n: 'Семиклассники', tb: 'Ученики', c: [{ f: 'Фамилия', s: '', v: true, k: '' }, { f: 'Класс', s: '', v: true, k: '7' }] }, 'ТошкентБухара': { n: 'ТошкентБухара', tb: 'Ученики', c: [{ f: 'Фамилия', s: '', v: true, k: '' }, { f: 'Город', s: '', v: true, k: '"Toshkent" Or "Buxoro"' }] } }, f: [], r: [] }) }
},
{
  t: `Formalar va hisobotlar`, min: 25,
  key: `Форма yozuvlarni birma-bir qulay ko'rish va kiritish oynasi. Отчет chop etish uchun tayyor ko'rinish. Ikkalasi ham Создание vkladkasidan bir bosishda yaratiladi.`,
  theory: M(`**Форма** ma'lumot bilan ishlash uchun qulay oyna:
- bir vaqtda **bitta yozuv** ko'rinadi;
- pastda **Запись: 1 из 8** navigatsiyasi bor (◀ ▶);
- tajribasiz foydalanuvchi uchun jadvaldan qulayroq.

**Yaratish:** jadvalni tanlang → **Создание → Форма**.

**Отчет** (hisobot): **chop etish** uchun:
- sarlavha, sana, jadval ko'rinishida ma'lumot;
- guruhlash va jami (masalan sinflar bo'yicha);
- **Предварительный просмотр** (oldindan ko'rish) va chop etish.

**Yaratish:** jadval yoki so'rovni tanlang → **Создание → Отчет**.

> Hisobot so'rov asosida ham tuzilishi mumkin: masalan faqat 7-sinflar ro'yxati.`),
  quiz: [
    Q(`Yozuvlarni birma-bir ko'rish oynasi?`, `Форма`, [`Отчет`, `Запрос`, `Таблица`]),
    Q(`Chop etish uchun obyekt?`, `Отчет`, [`Форма`, `Макрос`, `Запрос`]),
    Q(`Forma qayerdan yaratiladi?`, `Создание → Форма`, [`Главная → Форма`, `Файл → Форма`, `Конструктор запросов`]),
    Q(`«Запись: 3 из 8» nimani bildiradi?`, `8 ta yozuvdan 3-chisi ko'rinmoqda`, [`3 ta yozuv o'chgan, 8 tasi qolgan`, `8-sinfning 3-o'quvchisi ochilgan`, `3 ta jadvalda 8 tadan yozuv bor`]),
    Q(`Hisobot nimaga asoslanishi mumkin?`, `Jadval yoki so'rovga`, [`Faqat formaga`, `Faqat makrosga`, `Rasm yoki faylga`]),
    Q(`Chop etishdan oldin ko'rish?`, `Предварительный просмотр`, [`Режим конструктора`, `Режим таблицы`, `Мастер отчетов`])
  ],
  prac: { type: 'db', tables: PUP(),
    task: `<ol><li><b>Ученики</b> jadvali ochiq turganda <b>Создание → Форма</b> ni bosing. Formada ◀ ▶ bilan yozuvlarni ko'rib chiqing.</li><li>Chapdan yana <b>Ученики</b> jadvalini oching va <b>Создание → Отчет</b> ni bosing.</li></ol>`,
    checks: [
      ['Ученики bo\'yicha forma yaratilgan', d => d.forms().some(f => f.tb === 'Ученики')],
      ['Ученики bo\'yicha hisobot yaratilgan', d => d.reports().some(r => r.tb === 'Ученики')]
    ],
    sol: () => ({ t: PUP(), q: {}, f: [{ n: 'Ученики', tb: 'Ученики' }], r: [{ n: 'Ученики', tb: 'Ученики' }] }) }
},
{
  t: `Yakuniy loyiha: kutubxona bazasi`, min: 45,
  key: `To'liq baza: to'g'ri turlar va kalit bilan jadval, yozuvlar, shartli va saralangan so'rov, hamda hisobot.`,
  theory: M(`Maktab kutubxonasi uchun kichik ma'lumotlar bazasini boshidan oxirigacha tuzamiz.

**Reja:**
1. **Jadval** «Книги»: Код (Счетчик, 🔑), Название, Автор (Короткий текст), Год (Числовой), Цена (Денежный).
2. Kamida **6 ta** kitob kiritish.
3. **So'rov** «Дорогие»: narxi **50 000** dan qimmat kitoblar, narx bo'yicha **kamayish** tartibida.
4. **Hisobot**: Книги jadvali bo'yicha.

**Loyihani tekshirish:**
- Har maydon turi to'g'rimi?
- Kalit bormi?
- So'rov natijasi qo'lda sanaganingiz bilan mosmi?

Tabriklaymiz: endi siz Word, Excel, PowerPoint va Access asoslarini bilasiz!`),
  quiz: [
    Q(`Narxi 50 000 dan qimmat sharti?`, `>50000`, [`<50000`, `=50000`, `Like "50000*"`]),
    Q(`Eng qimmati birinchi chiqishi uchun saralash?`, `по убыванию`, [`по возрастанию`, `(отсутствует)`, `Фильтр`]),
    Q(`Kitob kodi uchun tur va kalit?`, `Счетчик, 🔑`, [`Числовой, kalitsiz`, `Денежный, 🔑`, `Логический, 🔑`]),
    Q(`Muallif maydoni turi?`, `Короткий текст`, [`Числовой`, `Счетчик`, `Дата и время`]),
    Q(`Ro'yxatni chop etish uchun?`, `Отчет`, [`Форма`, `Запрос`, `Конструктор`]),
    Q(`So'rov natijasini tekshirish usuli?`, `Qo'lda sanab solishtirish`, [`Bazani yopib, qayta ochish`, `So'rov nomini o'zgartirish`, `SQL matnini o'chirib ko'rish`])
  ],
  prac: { type: 'db', tables: {},
    task: `<ol><li><b>Книги</b> jadvali: Код (Счетчик, 🔑), Название, Автор (Короткий текст), Год (Числовой), Цена (Денежный).</li><li>Kamida 6 ta kitob kiriting, kamida 2 tasining narxi 50 000 dan qimmat bo'lsin.</li><li><b>Дорогие</b> so'rovi: Название va Цена, sharti <code>&gt;50000</code>, Цена bo'yicha <b>по убыванию</b>.</li><li>Книги bo'yicha <b>Отчет</b>.</li></ol>`,
    checks: [
      ['Книги: to\'g\'ri turlar', d => { const t = d.table('Книги'); return !!t && (F(t, 'Код') || {}).t === 'Счетчик' && (F(t, 'Название') || {}).t === 'Короткий текст' && (F(t, 'Автор') || {}).t === 'Короткий текст' && (F(t, 'Год') || {}).t === 'Числовой' && (F(t, 'Цена') || {}).t === 'Денежный'; }],
      ['Код: ключевое поле', d => ((F(d.table('Книги'), 'Код') || {}).key) === true],
      ['Kamida 6 ta kitob', d => !!d.table('Книги') && d.table('Книги').rows.length >= 6],
      ['«Дорогие» so\'rovi: faqat > 50 000, kamida 2 ta', d => { const r = d.run('Дорогие'); if (!r) return false; const k = r.cols.findIndex(c => c.n === 'Цена'); const want = d.table('Книги').rows.filter(x => x['Цена'] > 50000).length; return k >= 0 && r.rows.length >= 2 && r.rows.length === want && r.rows.every(x => x[k] > 50000); }],
      ['Дорогие: narx bo\'yicha kamayish tartibida', d => { const r = d.run('Дорогие'); if (!r) return false; const k = r.cols.findIndex(c => c.n === 'Цена'); return k >= 0 && r.rows.every((x, i) => i === 0 || r.rows[i - 1][k] >= x[k]); }],
      ['Книги bo\'yicha hisobot', d => d.reports().some(r => r.tb === 'Книги')]
    ],
    sol: () => ({ t: { 'Книги': { fields: BOOKF(), rows: BOOKS().concat([{ 'Код': 6, 'Название': 'Garri Potter', 'Автор': 'J. Rouling', 'Год': 1997, 'Цена': 89000 }]) } }, q: { 'Дорогие': { n: 'Дорогие', tb: 'Книги', c: [{ f: 'Название', s: '', v: true, k: '' }, { f: 'Цена', s: 'z', v: true, k: '>50000' }] } }, f: [], r: [{ n: 'Книги', tb: 'Книги' }] }) }
}
]});
}
