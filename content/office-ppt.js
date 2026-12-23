/* Office bo'limi: Microsoft PowerPoint (rus tilidagi interfeys), 8 dars. Amaliyot: chapda vazifa, o'ngda slayd muharriri. */
{
const M = KM.md, Q = (q, a, w, why) => [q, [a].concat(w), 0, why || ''];
const S0 = (lay, t, b, x) => Object.assign({ lay, t: t || '', b: (b || []).join('\n'), b2: '', img: -1, tr: 'none', an: 'none' }, x || {});
KM.kurs({ n: 'ppt', sec: 'office', o: 23, stage: 'orta', ic: 'P', tag: 'Office · PowerPoint', free: true, t: 'Microsoft PowerPoint',
  d: `Taqdimotlar: slaydlar va maketlar, matn, dizayn mavzulari, rasmlar, o'tishlar, animatsiya va slayd-shou. Interfeys rus tilida.`,
  lessons: [
{
  t: `PowerPoint bilan tanishuv`, min: 20,
  key: `Taqdimot (презентация) slaydlardan iborat. Birinchi slayd odatda «Титульный слайд»: sarlavha va muallif.`,
  theory: M(`**PowerPoint** taqdimot (презентация) tayyorlash dasturi. Taqdimot **slaydlardan** iborat. Ular ekranda ketma-ket ko'rsatiladi.

Oyna qismlari:

| Ruscha | O'zbekcha |
| Слайд | taqdimotning bitta sahifasi |
| Область эскизов | chapdagi kichik slaydlar ro'yxati |
| Заголовок слайда | slayd sarlavhasi joyi |
| Текст слайда | asosiy matn joyi |
| Макет | slayddagi joylar tartibi |

**Титульный слайд** (birinchi slayd) da:
- **Sarlavha**: taqdimot mavzusi
- **Подзаголовок**: muallif, sinf, sana

**Joylarga yozish:** «Щелкните, чтобы добавить заголовок» degan ramkani bosing va yozing.

Fayl kengaytmasi **.pptx**.`),
  quiz: [
    Q(`Taqdimotning bitta sahifasi?`, `Слайд`, [`Лист`, `Абзац`, `Книга`]),
    Q(`Birinchi, sarlavhali slayd qanday ataladi?`, `Титульный слайд`, [`Пустой слайд`, `Заголовок раздела`, `Два объекта`]),
    Q(`Chapdagi kichik slaydlar ro'yxati?`, `Область эскизов`, [`Лента`, `Строка состояния`, `Заметки`]),
    Q(`PowerPoint fayl kengaytmasi?`, `.pptx`, [`.docx`, `.xlsx`, `.accdb`]),
    Q(`Подзаголовок ga odatda nima yoziladi?`, `Muallif, sinf yoki sana`, [`Taqdimotning butun matni`, `Slaydlar soni va hajmi`, `Xulosa va rahmat`]),
    Q(`«Макет» nima?`, `Slayddagi joylar (sarlavha, matn, rasm) tartibi`, [`Slaydlar orasidagi almashish effekti`, `Taqdimotning rang va shrift mavzusi`, `Slayddagi obyektlarning harakati`])
  ],
  prac: { type: 'slides', slides: [S0('title')],
    task: `<p>Titul slaydni to'ldiring:</p><ul><li>Sarlavha: <b>Mening sevimli fanim</b></li><li>Подзаголовок: ismingiz va sinfingiz (masalan «Bobur Aliyev, 7-A»)</li></ul>`,
    checks: [
      ['1-slayd maketi: Титульный слайд', p => p.slides()[0].lay === 'title'],
      ['Sarlavha «Mening sevimli fanim»', p => /mening sevimli fanim/i.test(p.slides()[0].t)],
      ['Подзаголовок to\'ldirilgan (ism va sinf)', p => p.slides()[0].b.join(' ').trim().length >= 5]
    ],
    sol: () => ({ th: 'office', s: [S0('title', 'Mening sevimli fanim', ['Bobur Aliyev, 7-A'])] }) }
},
{
  t: `Slayd qo'shish va maketlar`, min: 25,
  key: `Главная → Создать слайд yangi slayd qo'shadi, Макет uning tuzilishini tanlaydi: Титульный, Заголовок и объект, Два объекта, Заголовок раздела, Пустой.`,
  theory: M(`**Yangi slayd:** Главная → **Создать слайд** (Ctrl+M). ▾ belgisini bossangiz, maketni tanlab qo'shasiz.

Asosiy **maketlar** (Макет):

| Maket | Qachon |
| **Титульный слайд** | birinchi slayd |
| **Заголовок и объект** | sarlavha va punktli matn (eng ko'p ishlatiladi) |
| **Два объекта** | ikki ustun: taqqoslash, «oldin/keyin» |
| **Заголовок раздела** | yangi bo'lim boshlanishi |
| **Только заголовок** | sarlavha va katta rasm/diagramma |
| **Пустой слайд** | bo'sh slayd |

Mavjud slayd maketini o'zgartirish: Главная → **Макет**.

**Slaydlar bilan ishlash** (chapdagi ro'yxatda):
- **Дублировать**: nusxa olish
- **Удалить**: o'chirish
- tortib o'rnini almashtirish`),
  quiz: [
    Q(`Yangi slayd qo'shish tugmalari?`, `Ctrl+M`, [`Ctrl+N`, `Ctrl+S`, `F5`]),
    Q(`Ikki narsani taqqoslash uchun maket?`, `Два объекта`, [`Титульный слайд`, `Пустой слайд`, `Заголовок раздела`]),
    Q(`Eng ko'p ishlatiladigan maket?`, `Заголовок и объект`, [`Пустой слайд`, `Только заголовок`, `Титульный слайд`]),
    Q(`Yangi bo'lim boshlanishini ko'rsatuvchi maket?`, `Заголовок раздела`, [`Два объекта`, `Титульный слайд`, `Сравнение`]),
    Q(`Slayd nusxasini olish?`, `Дублировать`, [`Удалить`, `Макет`, `Создать`]),
    Q(`Maketni o'zgartirish qayerda?`, `Главная → Макет`, [`Вставка → Макет`, `Дизайн → Темы`, `Переходы`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Mening maktabim', ['7-A sinf'])],
    task: `<p>Taqdimotga yangi slaydlar qo'shing (<b>Главная → Создать слайд ▾</b>):</p><ol><li>2-slayd: <b>Заголовок и объект</b>, sarlavha «Fanlar», kamida 3 ta punkt (har biri yangi qatorda).</li><li>3-slayd: <b>Два объекта</b>, sarlavha «Sinf va maktab», ikkala ustunda ham matn.</li><li>4-slayd: <b>Заголовок раздела</b>, sarlavha «Xulosa».</li></ol>`,
    checks: [
      ['Kamida 4 ta slayd', p => p.slides().length >= 4],
      ['2-slayd: Заголовок и объект, «Fanlar», ≥ 3 punkt', p => { const s = p.slides()[1]; return !!s && s.lay === 'content' && /fanlar/i.test(s.t) && s.b.length >= 3; }],
      ['3-slayd: Два объекта, ikkala ustun to\'ldirilgan', p => { const s = p.slides()[2]; return !!s && s.lay === 'two' && s.b.length >= 1 && s.b2.length >= 1; }],
      ['4-slayd: Заголовок раздела «Xulosa»', p => { const s = p.slides()[3]; return !!s && s.lay === 'sec' && /xulosa/i.test(s.t); }]
    ],
    sol: () => ({ th: 'office', s: [S0('title', 'Mening maktabim', ['7-A sinf']), S0('content', 'Fanlar', ['Matematika', 'Informatika', 'Ingliz tili']), Object.assign(S0('two', 'Sinf va maktab', ['30 o\'quvchi']), { b2: '1200 o\'quvchi' }), S0('sec', 'Xulosa')] }) }
},
{
  t: `Matn va punktlar: 6×6 qoidasi`, min: 25,
  key: `Slaydga to'liq matn emas, qisqa punktlar yoziladi. 6×6 qoidasi: bir slaydda 6 tadan ko'p punkt bo'lmasin, har punktda 6 tadan ko'p so'z bo'lmasin.`,
  theory: M(`Taqdimot **kitob emas**: tinglovchi o'qimaydi, tinglaydi. Shuning uchun slaydda **qisqa punktlar** bo'ladi, batafsil gapni ma'ruzachi aytadi.

**6×6 qoidasi:**
- bir slaydda **6 tadan ko'p** punkt emas;
- har punktda **6 tadan ko'p** so'z emas.

**Yomon:** «Kompyuter bu ma'lumotlarni qayta ishlaydigan, saqlaydigan va uzatadigan elektron qurilma bo'lib, u bir necha qismdan iborat…»

**Yaxshi:**
- Protsessor: hisoblaydi
- Xotira: saqlaydi
- Monitor: ko'rsatadi

**Shrift o'lchami:** sarlavha 36–44 pt, matn kamida 24 pt. Orqa qatorda o'tirganlar ham o'qiy olsin.

Yangi punkt uchun **Enter** bosiladi.`),
  quiz: [
    Q(`6×6 qoidasi nima?`, `Slaydda 6 tadan ko'p punkt va punktda 6 tadan ko'p so'z bo'lmasin`, [`Taqdimotda 6 ta slayd va har slaydda 6 daqiqadan gapirish bo'lsin`, `Slaydda kamida 6 ta rasm va kamida 6 xil shrift bo'lsin`, `Har 6 slayddan keyin 6 daqiqa tanaffus qilinsin`]),
    Q(`Slaydga qanday matn yoziladi?`, `Qisqa punktlar`, [`To'liq insho`, `Uzun abzaclar`, `Kitobdan ko'chirma`]),
    Q(`Slayd matni uchun minimal shrift?`, `24 pt`, [`10 pt`, `12 pt`, `72 pt`]),
    Q(`Yangi punkt qanday qo'shiladi?`, `Enter`, [`Tab`, `Ctrl+M`, `F5`]),
    Q(`Batafsil ma'lumotni kim aytadi?`, `Ma'ruzachi (taqdimot qiluvchi)`, [`Slaydning o'zi (mayda matnda)`, `Tinglovchi (savol berib)`, `Keyingi slayd (davomida)`]),
    Q(`Bu punkt 6×6 ga mosmi: «Monitor: ko'rsatadi»?`, `Ha`, [`Yo'q, u juda qisqa`, `Yo'q, raqam yetishmaydi`, `Yo'q, kamida 6 so'z kerak`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Kompyuter', ['Informatika darsi'])],
    task: `<p>2-slayd qo'shing (<b>Заголовок и объект</b>):</p><ul><li>Sarlavha: <b>Kompyuter qismlari</b></li><li>4–6 ta punkt, har biri <b>6 so'zdan oshmasin</b> (masalan «Protsessor: hisoblaydi»).</li></ul>`,
    checks: [
      ['2-slayd sarlavhasi «Kompyuter qismlari»', p => { const s = p.slides()[1]; return !!s && /kompyuter qismlari/i.test(s.t); }],
      ['4 tadan 6 tagacha punkt', p => { const s = p.slides()[1]; return !!s && s.b.length >= 4 && s.b.length <= 6; }],
      ['Har bir punktda 6 tadan ko\'p so\'z yo\'q', p => { const s = p.slides()[1]; return !!s && s.b.length > 0 && s.b.every(x => x.split(/\s+/).length <= 6); }]
    ],
    sol: () => ({ th: 'office', s: [S0('title', 'Kompyuter', ['Informatika darsi']), S0('content', 'Kompyuter qismlari', ['Protsessor: hisoblaydi', 'Xotira: saqlaydi', 'Monitor: ko\'rsatadi', 'Klaviatura: kiritadi'])] }) }
},
{
  t: `Dizayn: mavzular (Темы)`, min: 20,
  key: `Дизайн → Темы butun taqdimotga bir xil fon, rang va shrift beradi. Fon va matn ranglari kontrastli bo'lishi kerak.`,
  theory: M(`**Дизайн → Темы**: tayyor dizayn to'plamlari. Mavzu **hamma slaydga birdaniga** qo'llanadi:
- fon rangi,
- sarlavha va matn ranglari,
- shriftlar,
- bezak elementlari.

**Yaxshi dizayn qoidalari:**
1. **Kontrast**: to'q fonda och matn yoki och fonda to'q matn.
2. Butun taqdimotda **bitta mavzu**.
3. Ranglar ko'p bo'lmasin: 2–3 asosiy rang.
4. Fon rasmi matnni o'qishga xalaqit bermasin.

**Варианты** guruhida tanlangan mavzuning boshqa rang variantlari bor.

> Mavzu taqdimotni «bir oila» qilib ko'rsatadi. Har slayd boshqacha rangda bo'lsa, bu tartibsiz ko'rinadi.`),
  quiz: [
    Q(`Mavzu qaysi vkladkada?`, `Дизайн`, [`Главная`, `Вставка`, `Переходы`]),
    Q(`Mavzu nechta slaydga qo'llanadi?`, `Hammasiga`, [`Faqat birinchisiga`, `Faqat tanlanganiga`, `Faqat oxirgisiga`]),
    Q(`To'q ko'k fonda qaysi matn rangi yaxshi?`, `Oq`, [`To'q ko'k`, `Qora`, `To'q yashil`]),
    Q(`Taqdimotda nechta asosiy rang tavsiya etiladi?`, `2–3`, [`10`, `Faqat 1`, `Har slaydda boshqa`]),
    Q(`«Контраст» nima?`, `Fon va matn rangi farqi`, [`Matn va rasm orasidagi masofa`, `Sarlavha shriftining o'lchami`, `Slaydlar almashish tezligi`]),
    Q(`Mavzuning rang variantlari qayerda?`, `Варианты`, [`Макет`, `Переходы`, `Анимация`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Ona tabiat', ['Ekologiya']), S0('content', 'Muammolar', ['Havo ifloslanishi', 'Suv tanqisligi', 'Chiqindilar']), S0('content', 'Yechimlar', ['Daraxt ekish', 'Suvni tejash', 'Chiqindini saralash'])],
    task: `<p>Taqdimotga <b>Дизайн → Темы</b> dan «Office» dan boshqa mavzu tanlang (masalan «Ион» yoki «Грань»). Keyin 4-slayd qo'shib, unga «Rahmat!» sarlavhasini yozing.</p>`,
    checks: [
      ['Office dan boshqa mavzu tanlangan', p => p.theme() !== 'office'],
      ['Kamida 4 ta slayd', p => p.slides().length >= 4],
      ['Oxirgi slayd sarlavhasi «Rahmat»', p => /rahmat/i.test(p.slides().slice(-1)[0].t)]
    ],
    sol: () => ({ th: 'ion', s: [S0('title', 'Ona tabiat', ['Ekologiya']), S0('content', 'Muammolar', ['Havo ifloslanishi', 'Suv tanqisligi', 'Chiqindilar']), S0('content', 'Yechimlar', ['Daraxt ekish', 'Suvni tejash', 'Chiqindini saralash']), S0('sec', 'Rahmat!')] }) }
},
{
  t: `Rasmlar`, min: 20,
  key: `Вставка → Рисунки slaydga rasm qo'shadi. Rasm mavzuga mos bo'lishi va matnni to'smasligi kerak.`,
  theory: M(`Rasm so'zdan tezroq tushuniladi. **Вставка → Рисунки** (kompyuterdan) yoki **Изображения из Интернета**.

**Rasm qoidalari:**
- Rasm **mavzuga mos** bo'lsin, faqat bezak uchun emas.
- **Sifatli** bo'lsin: xira, cho'zilgan rasm taqdimotni buzadi.
- Matnni **to'smasin**.
- Bitta slaydda 1–2 rasm yetarli.

Rasm bosilganda **Формат рисунка** vkladkasi chiqadi: ramka, soya, kesish (Обрезать).

**Boshqa obyektlar** (Вставка): Фигуры (shakllar), SmartArt (sxemalar), Диаграмма, Таблица, Видео.

> Internetdagi rasmning manbasini oxirgi slaydda ko'rsating.`),
  quiz: [
    Q(`Rasm qaysi vkladkadan?`, `Вставка`, [`Дизайн`, `Главная`, `Слайд-шоу`]),
    Q(`Bir slaydda nechta rasm yetarli?`, `1–2`, [`5–6`, `10`, `8–9`]),
    Q(`Rasmni kesish tugmasi?`, `Обрезать`, [`Удалить`, `Вырезать`, `Сжать`]),
    Q(`Sxemalar uchun obyekt?`, `SmartArt`, [`WordArt`, `Колонтитул`, `Примечание`]),
    Q(`Rasm qanday bo'lishi kerak?`, `Mavzuga mos va sifatli`, [`Mavzuga aloqasiz, lekin kulgili`, `Katta va matnning ustida`, `Mayda va juda ko'p`]),
    Q(`Internet rasmlari uchun nima kerak?`, `Manbani ko'rsatish`, [`Rasmni bo'yab o'zgartirish`, `Rasmni kichraytirish`, `Nomini o'chirish`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Koinot', ['Astronomiya']), S0('content', 'Kosmosga parvoz', ['Birinchi kosmonavt: 1961', 'Oyga qadam: 1969']), S0('content', 'Bizning maktab', ['Kutubxona', 'Kompyuter xonasi'])],
    task: `<ul><li>«Kosmosga parvoz» slaydiga <b>Вставка → Рисунки</b> dan «Raketa» rasmini qo'ying.</li><li>«Bizning maktab» slaydiga «Maktab» rasmini qo'ying.</li></ul>`,
    checks: [
      ['«Kosmosga parvoz» slaydida Raketa rasmi', p => p.slides().some(s => /kosmos/i.test(s.t) && s.img === 'Raketa')],
      ['«Bizning maktab» slaydida Maktab rasmi', p => p.slides().some(s => /maktab/i.test(s.t) && s.img === 'Maktab')],
      ['Titul slaydda rasm yo\'q (toza qolsin)', p => !p.slides()[0].img]
    ],
    sol: () => ({ th: 'office', s: [S0('title', 'Koinot', ['Astronomiya']), S0('content', 'Kosmosga parvoz', ['Birinchi kosmonavt: 1961', 'Oyga qadam: 1969'], { img: 4 }), S0('content', 'Bizning maktab', ['Kutubxona', 'Kompyuter xonasi'], { img: 5 })] }) }
},
{
  t: `O'tishlar (Переходы)`, min: 20,
  key: `Переходы slayddan slaydga o'tish effektini beradi. «Применить ко всем» hamma slaydga bir xil o'tish qo'yadi.`,
  theory: M(`**Переход** (o'tish) slayd almashganda ko'rinadigan effekt.

**Переходы** vkladkasida effektni tanlang:
- **Выцветание**: muloyim xira o'tish
- **Сдвиг**: yangi slayd yondan suriladi
- **Появление**: asta ochiladi
- **Масштабирование**: kattalashib chiqadi

Tanlangan effekt **joriy slaydga** qo'llanadi. Hammasiga bir xil qo'yish uchun **Применить ко всем** tugmasi bor.

**Qoidalar:**
- Butun taqdimotda **bitta** muloyim o'tish ishlating.
- Juda «shovqinli» effektlar (aylanish, portlash) diqqatni chalg'itadi.

Chapdagi ro'yxatda o'tishi bor slayd yonida ★ belgisi chiqadi.`),
  quiz: [
    Q(`Slayd almashish effekti ruscha?`, `Переход`, [`Анимация`, `Макет`, `Тема`]),
    Q(`Hamma slaydga bir xil o'tish?`, `Применить ко всем`, [`Дублировать слайд`, `Создать слайд`, `Сбросить настройки`]),
    Q(`Muloyim, xira o'tish?`, `Выцветание`, [`Сдвиг`, `Масштабирование`, `Вращение`]),
    Q(`Nechta xil o'tish tavsiya etiladi?`, `Bitta`, [`Uchta`, `Beshta`, `Har slaydga boshqa`]),
    Q(`Переход qaysi slaydga qo'llanadi?`, `Joriy (tanlangan) slaydga`, [`Faqat birinchi slaydga`, `Faqat oxirgi slaydga`, `Hamma slaydga avtomatik`]),
    Q(`O'tishi bor slayd ro'yxatda qanday belgilanadi?`, `★ belgisi bilan`, [`Qizil rang bilan`, `Tartib raqamisiz`, `✔ belgisi bilan`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Sport', ['Sog\'lom turmush']), S0('content', 'Futbol', ['Jamoa o\'yini', '11 o\'yinchi']), S0('content', 'Shaxmat', ['Aql o\'yini', '64 katak']), S0('content', 'Suzish', ['Butun tana ishlaydi'])],
    task: `<p><b>Переходы</b> vkladkasida bitta o'tish tanlang (masalan «Выцветание») va <b>Применить ко всем</b> ni bosing. Hamma slaydda bir xil o'tish bo'lsin.</p>`,
    checks: [
      ['Hamma slaydda o\'tish bor', p => p.slides().every(s => s.tr !== 'none')],
      ['Hammasida bir xil o\'tish', p => new Set(p.slides().map(s => s.tr)).size === 1]
    ],
    sol: () => ({ th: 'office', s: [S0('title', 'Sport', ['Sog\'lom turmush'], { tr: 'fade' }), S0('content', 'Futbol', ['Jamoa o\'yini', '11 o\'yinchi'], { tr: 'fade' }), S0('content', 'Shaxmat', ['Aql o\'yini', '64 katak'], { tr: 'fade' }), S0('content', 'Suzish', ['Butun tana ishlaydi'], { tr: 'fade' })] }) }
},
{
  t: `Animatsiya`, min: 25,
  key: `Анимация slayd ichidagi obyektni harakatlantiradi: punktlar bosilganda birma-bir chiqadi. Bu ma'ruzachiga tinglovchi diqqatini boshqarishga yordam beradi.`,
  theory: M(`**Переход** butun slaydga, **Анимация** esa slayd **ichidagi** obyektga (matn, rasm) qo'llanadi.

Animatsiya turlari:
- **Вход** (kirish): Появление, Выцветание, Вылет
- **Выделение** (ajratish): Пульсация, Вращение
- **Выход** (chiqish)

**Nima uchun kerak?** Punktlar bosilganda **birma-bir** chiqadi. Tinglovchi oldinga o'qib ketmaydi va siz aytayotgan fikrga e'tibor beradi.

**Область анимации**: animatsiyalar tartibi va vaqtini sozlash paneli.

**Qoidalar:**
- Faqat kerakli joyda ishlating.
- Bir taqdimotda 1–2 xil animatsiya yetarli.

> Bizning muharrirda animatsiya slayddagi asosiy matnga qo'llanadi va slayd-shouda har bosishda bitta punkt chiqadi.`),
  quiz: [
    Q(`Slayd ichidagi obyekt harakati?`, `Анимация`, [`Переход`, `Тема`, `Макет`]),
    Q(`Punktlarni birma-bir chiqarish nimaga yordam beradi?`, `Tinglovchi diqqatini boshqarishga`, [`Fayl hajmini kichraytirishga`, `Slayd fonini o'zgartirishga`, `Matn xatolarini tuzatishga`]),
    Q(`Kirish animatsiyasi guruhi?`, `Вход`, [`Выход`, `Выделение`, `Пути перемещения`]),
    Q(`Animatsiyalar tartibini sozlash paneli?`, `Область анимации`, [`Область эскизов`, `Область заметок`, `Образец слайдов`]),
    Q(`Переход bilan Анимация farqi?`, `Переход butun slaydga, Анимация slayd ichidagi obyektga`, [`Анимация butun slaydga, Переход slayd ichidagi obyektga`, `Анимация faqat rasmga, Переход esa faqat matnga qo'yiladi`, `Ikkalasi bir xil, faqat nomi boshqacha`]),
    Q(`Bir taqdimotda nechta xil animatsiya yetarli?`, `1–2`, [`5–6`, `10`, `Har punktga boshqa`])
  ],
  prac: { type: 'slides', slides: [S0('title', 'Suv aylanishi', ['Tabiatshunoslik']), S0('content', 'Bosqichlar', ['Bug\'lanish', 'Bulut hosil bo\'lishi', 'Yog\'in', 'Daryo va dengiz']), S0('content', 'Suvni tejash', ['Jo\'mrakni yoping', 'Tomchilarni tuzating', 'Yomg\'ir suvini yig\'ing'])],
    task: `<p>«Bosqichlar» va «Suvni tejash» slaydlariga <b>Анимация</b> qo'ying (masalan «Вылет» yoki «Появление»). Keyin <b>Слайд-шоу → С начала</b> bilan tekshirib ko'ring: punktlar bosilganda chiqishi kerak.</p>`,
    checks: [
      ['«Bosqichlar» slaydida animatsiya', p => p.slides().some(s => /bosqichlar/i.test(s.t) && s.an !== 'none')],
      ['«Suvni tejash» slaydida animatsiya', p => p.slides().some(s => /tejash/i.test(s.t) && s.an !== 'none')],
      ['Slayd-shou bir marta ko\'rildi', p => p.shown()]
    ],
    sol: () => ({ th: 'office', shown: true, s: [S0('title', 'Suv aylanishi', ['Tabiatshunoslik']), S0('content', 'Bosqichlar', ['Bug\'lanish', 'Bulut hosil bo\'lishi', 'Yog\'in', 'Daryo va dengiz'], { an: 'fly' }), S0('content', 'Suvni tejash', ['Jo\'mrakni yoping', 'Tomchilarni tuzating', 'Yomg\'ir suvini yig\'ing'], { an: 'fly' })] }) }
},
{
  t: `Yakuniy loyiha: o'z taqdimotingiz`, min: 45,
  key: `Yaxshi taqdimot: titul slayd, mazmunli qisqa slaydlar, bitta dizayn, mos rasmlar, muloyim o'tishlar va «Rahmat» slaydi. Слайд-шоу F5 bilan boshlanadi.`,
  theory: M(`**Taqdimot tuzilmasi:**
1. **Titul slayd**: mavzu, muallif
2. **Reja** yoki kirish
3. **Asosiy qism**: 3–5 slayd
4. **Xulosa**
5. **Rahmat** («Спасибо за внимание!» / «E'tiboringiz uchun rahmat!»)

**Слайд-шоу** vkladkasi:
- **С начала** (F5): birinchi slayddan
- **С текущего слайда** (Shift+F5)
- Namoyish paytida: → yoki bosish keyingisi, ← oldingisi, **Esc** chiqish.

**Ma'ruza maslahatlari:**
- Slaydni o'qib bermang, tushuntiring.
- Tinglovchilarga qarang.
- Har slaydga taxminan 1 daqiqa.

**Tekshiruv ro'yxati:** bitta dizayn ✓, 6×6 ✓, rasmlar mos ✓, o'tishlar bir xil ✓, imlo xatosiz ✓.`),
  quiz: [
    Q(`Slayd-shouni boshidan boshlash?`, `F5`, [`F2`, `Ctrl+P`, `Esc`]),
    Q(`Namoyishdan chiqish?`, `Esc`, [`Enter`, `F5`, `Delete`]),
    Q(`Oxirgi slayd odatda?`, `Rahmat (Спасибо за внимание)`, [`Titul (Титульный слайд)`, `Reja (Содержание доклада)`, `Bo'sh slayd (Пустой слайд)`]),
    Q(`Joriy slayddan boshlash?`, `Shift+F5`, [`Ctrl+F5`, `F5`, `Alt+F5`]),
    Q(`Ma'ruzada nima qilmaslik kerak?`, `Slaydni so'zma-so'z o'qib berish`, [`Tinglovchilarga qarab gapirish`, `Misol bilan tushuntirish`, `Savollarga javob berish`]),
    Q(`Asosiy qismda nechta slayd tavsiya etiladi?`, `3–5`, [`20–30`, `1`, `12–15`])
  ],
  prac: { type: 'slides', slides: [S0('title')],
    task: `<p>O'zingiz tanlagan mavzuda (masalan «Mening shahrim», «Sevimli hayvonim») taqdimot tayyorlang:</p><ol><li>1-slayd: Титульный, sarlavha va muallif.</li><li>Kamida 3 ta mazmunli slayd (Заголовок и объект yoki Два объекта), har birida sarlavha va 2+ punkt.</li><li>Oxirgi slayd: «Rahmat» so'zi bor sarlavha.</li><li>Office dan boshqa mavzu (Дизайн).</li><li>Kamida 1 ta rasm.</li><li>Hamma slaydda bir xil o'tish.</li><li>Oxirida <b>Слайд-шоу → С начала</b> bilan ko'rib chiqing.</li></ol>`,
    checks: [
      ['1-slayd: Титульный, sarlavha va muallif', p => { const s = p.slides()[0]; return s.lay === 'title' && s.t.length >= 3 && s.b.join('').length >= 3; }],
      ['Kamida 3 ta mazmunli slayd (sarlavha + 2 punkt)', p => p.slides().filter(s => (s.lay === 'content' || s.lay === 'two') && s.t && s.b.length + s.b2.length >= 2).length >= 3],
      ['Oxirgi slaydda «Rahmat»', p => /rahmat|спасибо/i.test(p.slides().slice(-1)[0].t)],
      ['Office dan boshqa mavzu', p => p.theme() !== 'office'],
      ['Kamida 1 ta rasm', p => p.slides().some(s => s.img)],
      ['Hamma slaydda bir xil o\'tish', p => p.slides().every(s => s.tr !== 'none') && new Set(p.slides().map(s => s.tr)).size === 1],
      ['Slayd-shou ko\'rildi', p => p.shown()]
    ],
    sol: () => ({ th: 'fac', shown: true, s: [S0('title', 'Mening shahrim', ['Bobur Aliyev, 7-A'], { tr: 'push' }), S0('content', 'Tarix', ['2200 yillik shahar', 'Buyuk ipak yo\'li'], { tr: 'push' }), S0('content', 'Diqqatga sazovor joylar', ['Registon', 'Shohizinda'], { tr: 'push', img: 5 }), S0('content', 'Bugungi shahar', ['Universitetlar', 'Bog\'lar'], { tr: 'push' }), S0('sec', 'E\'tiboringiz uchun rahmat!', [], { tr: 'push' })] }) }
}
]});
}
