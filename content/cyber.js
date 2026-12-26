/* Cyber bilim: kiberxavfsizlik va tarmoq darslari (matn, mashq, test). Sahifa va o'yinlar: assets/js/cyber.js
   Dars: { id, t: nom, b: 'b' 1–4 | 'o' 5–7 | 'y' 8–11, min, ic, lead, h: matn (HTML), note: esda tuting, m: mashq, q: test }
   Mashq turlari:
     { k: 'match', d, p: [[chap, o'ng], ...] }            juftlash
     { k: 'order', d, s: ['1-qadam', '2-qadam', ...] }    to'g'ri tartibda bosish
     { k: 'sort',  d, c: ['A', 'B'], i: [[matn, 0|1, izoh]] }  ikki guruhga ajratish
   Test: [savol, variantlar, to'g'ri indeks, izoh] */
KM.cyber = {
  mods: [
    { id: 'gigiyena', ic: '🛡️', t: 'Raqamli gigiyena', d: 'Parol, akkaunt, karta va soxta havolalar', c1: '#bbf7d0', c2: '#0f9d7a', l: [
      { id: 'parol', t: 'Parol va parol menejeri', b: 'o', min: 7, ic: '🔐', lead: 'Kuchli parol murakkab emas, uzun bo\'ladi.',
        h: `<h3>Parolni qanday topishadi?</h3><p>Buzuvchi parolni qo'lda termaydi. Maxsus dastur avval eng mashhur parollarni (123456, qwerty, ism va tug'ilgan yil), keyin lug'atdagi so'zlarni, oxirida hamma belgilar birikmasini sinaydi.</p>
<h3>Uzunlik kuch beradi</h3><p>Har bir qo'shimcha belgi variantlar sonini o'nlab marta oshiradi. Faqat kichik harflardan 6 belgi: 26<sup>6</sup>, taxminan 309 million variant. Kompyuter uchun bu bir lahza. 14 belgida esa variantlar soni 200 milliard marta ko'payadi.</p><p>Eng qulay usul: <b>parol-ibora</b>. Bir-biriga bog'liq bo'lmagan 4 ta so'zni oling: <code>choynak-raketa-limon-piyoda</code>. Eslab qolish oson, topish juda qiyin.</p>
<h3>Bir joyda bitta parol</h3><p>Bitta sayt buzilsa, o'g'rilar o'sha login va parolni boshqa saytlarda ham sinab ko'radi. Shuning uchun har bir akkauntga alohida parol kerak. Ularni <b>parol menejeri</b> saqlaydi: siz bitta asosiy parolni eslaysiz, qolganini dastur yaratadi va o'zi kiritadi.</p>`,
        note: `Uzun parol-ibora, har bir sayt uchun alohida parol, qolganini parol menejeri eslab qoladi.`,
        m: { k: 'sort', d: 'Parollarni ikki guruhga ajrating.', c: ['Zaif', 'Kuchli'], i: [['aziza2013', 0, 'Ism va yil: birinchi sinab ko\'riladigan andoza.'], ['qovun-samolyot-derazam-7', 1, 'Uzun va so\'zlar bir-biriga bog\'liq emas.'], ['qwerty123', 0, 'Klaviatura qatori, eng mashhur parollardan.'], ['P@rol1', 0, 'a o\'rniga @ qo\'yish yordam bermaydi: dasturlar buni biladi. Ustiga juda qisqa.'], ['Bulut.Yettinchi.Xamir.Dengiz', 1, 'To\'rtta tasodifiy so\'z.'], ['+998901234567', 0, 'Telefon raqamingizni ko\'pchilik biladi.']] },
        q: [
          ['Qaysi parolni topish eng qiyin?', ['Tashkent-2026-Yunusobod', 'qovun-samolyot-deraza-limon', 'Pa$$w0rd!Pa$$w0rd', 'qwertyuiop-1234567890'], 1, 'Uzun va tasodifiy so\'zlardan tuzilgan. Qolganlari qisqa yoki mashhur andoza.'],
          ['Nega hamma saytda bitta parol ishlatish xavfli?', ['Saytlar takror parolni qabul qilmaydi', 'Parol ko\'p ishlatilsa, o\'zi o\'chib ketadi', 'Bitta sayt buzilsa, qolgan akkauntlar ham ochiladi', 'Brauzer parolni boshqa saytga yubora olmaydi'], 2, 'O\'g\'irlangan login va parol boshqa saytlarda ham avtomatik sinab ko\'riladi.'],
          ['Parol menejeri nima qiladi?', ['Parollarni shifrlangan holda saqlaydi va yangisini yaratadi', 'Parollarni tekshirish uchun do\'stlarga yuboradi', 'Kompyuterni viruslardan tozalab, tezlashtiradi', 'Hamma saytga bitta umumiy parol qo\'yib chiqadi'], 0, 'Siz faqat bitta asosiy parolni eslaysiz.'],
          ['Parolga bitta belgi qo\'shilsa, variantlar soni qanday o\'zgaradi?', ['Bittaga ko\'payadi', 'O\'zgarmaydi', 'Ikki baravar kamayadi', 'O\'nlab marta ko\'payadi'], 3, 'Kichik harflar ishlatilsa, har belgi variantlarni 26 marta oshiradi.'],
          ['Do\'stingiz parolingizni so\'radi. Nima qilasiz?', ['Aytaman, lekin keyin almashtiraman', 'Aytmayman: parol faqat o\'zimniki', 'Faqat birinchi yarmini aytaman', 'Aytaman: yaqin do\'stga mumkin'], 1, 'Do\'stlik uchun parol kerak emas. Parolni ota-onangiz bilishi mumkin.']
        ] },
      { id: 'ikki', t: 'Ikki bosqichli himoya', b: 'o', min: 5, ic: '📲', lead: 'Parol o\'g\'irlansa ham, eshik yopiq qoladi.',
        h: `<h3>Uch xil isbot</h3><p>Sayt sizni uch usulda taniydi:</p><ul><li><b>Bilganingiz</b>: parol yoki PIN-kod.</li><li><b>Sizda bor narsa</b>: telefon yoki xavfsizlik kaliti.</li><li><b>O'zingiz</b>: barmoq izi yoki yuz.</li></ul><p>Ikki bosqichli himoyada shulardan <b>ikki xili</b> birga so'raladi. Ikkita parol bu ikki bosqichli himoya emas, chunki ikkalasi ham «bilganingiz».</p>
<h3>Qaysi usul yaxshiroq?</h3><p>SMS kod himoyasizlikdan ancha yaxshi, lekin raqamni egallab olgan odam SMS'ni ham oladi. Kod yaratuvchi ilova (autentifikator) ishonchliroq: kod telefonning o'zida, internetsiz yaratiladi va odatda har 30 soniyada yangilanadi. Eng kuchlisi jismoniy kalit yoki passkey: u soxta saytda ishlamaydi.</p>
<h3>Zaxira kodlar</h3><p>Telefon yo'qolsa, akkauntga zaxira kodlar bilan kirasiz. Ularni qog'ozga yozib, uyda saqlang.</p>`,
        note: `Tasdiqlash kodini so'ragan har qanday odam firibgar. Kod faqat saytning o'ziga kiritiladi.`,
        m: { k: 'match', d: 'Isbot turini misoli bilan juftlang.', p: [['Bilganingiz', 'PIN-kod'], ['Sizda bor narsa', 'Xavfsizlik kaliti'], ['O\'zingiz', 'Barmoq izi'], ['Telefon yo\'qolganda', 'Zaxira kod']] },
        q: [
          ['Qaysi biri haqiqiy ikki bosqichli himoya?', ['Parol va yana bitta parol', 'Parol va telefondagi ilova kodi', 'Login va parol', 'Uzun login'], 1, 'Ikki xil isbot kerak: bilganingiz va sizda bor narsa.'],
          ['Barmoq izi qaysi isbot turiga kiradi?', ['Bilganingiz', 'Sizda bor narsa', 'Zaxira kod', 'O\'zingiz'], 3, 'Bu sizning tanangizga tegishli belgi.'],
          ['Autentifikator ilovasi SMS koddan nega ishonchliroq?', ['Kodi uzunroq, shuning uchun topish qiyinroq', 'Kod telefonning o\'zida yaratiladi, SMS orqali yurmaydi', 'Kodi hech qachon o\'zgarmaydi, eslab qolish oson', 'U pullik, tekin SMS esa himoyalanmagan'], 1, 'Raqam egallab olinsa ham ilova kodi begonaga bormaydi.'],
          ['Sizga so\'ramagan holda kirish kodi keldi. Bu nimani bildiradi?', ['Ilova yangilanib, parolingizni o\'zi almashtirdi', 'Operator raqamingizni tekshirib ko\'ryapti', 'Kimdir akkauntingizga kirishga urinyapti', 'Xizmat sizga sovg\'a taqdim qilmoqchi'], 2, 'Kodni hech kimga bermang va parolni almashtiring.'],
          ['Zaxira kodlarni qayerda saqlagan ma\'qul?', ['Telegram guruhida', 'Uyda, qog\'ozda', 'Profil rasmida', 'Sinf doskasida'], 1, 'Telefon yo\'qolganda ham qo\'l ostida bo\'ladi.']
        ] },
      { id: 'fishing', t: 'Fishing: soxta havolalar', b: 'o', min: 7, ic: '🎣', lead: 'Baliqchi qarmoqqa yem iladi. Firibgar esa havolaga.',
        h: `<h3>Fishing nima?</h3><p>Fishingda firibgar o'zini bank, maktab yoki do'st qilib ko'rsatadi va sizni soxta sahifaga olib boradi. U yerga yozgan parol yoki karta raqamingiz to'g'ri firibgarga ketadi.</p>
<h3>Manzilni o'ngdan chapga o'qing</h3><p>Saytning haqiqiy egasini <b>domen</b> ko'rsatadi. Birinchi qiya chiziqqacha bo'lgan qismni oling va o'ngdan o'qing:</p><ul><li><code>kabinet.maktab.uz/kirish</code>: egasi <b>maktab.uz</b>.</li><li><code>maktab.uz.sovga-top.click/kirish</code>: egasi <b>sovga-top.click</b>. Boshidagi «maktab.uz» shunchaki niqob.</li></ul><p>O'xshash belgilarga ham qarang: <code>rn</code> uzoqdan <code>m</code> bo'lib ko'rinadi, <code>0</code> esa <code>o</code> ga o'xshaydi.</p>
<h3>Qulf belgisi nimani anglatadi?</h3><p><b>https</b> va qulf faqat aloqa shifrlanganini bildiradi. Firibgar ham o'z saytiga qulf qo'ya oladi. Qulf bor degani sayt halol degani emas.</p>
<h3>Uchta ogohlantiruvchi belgi</h3><p>Shoshiltirish («10 daqiqa qoldi»), qo'rqitish («akkaunt o'chiriladi») va tekin sovg'a. Bittasini ko'rsangiz, to'xtang.</p>`,
        note: `Havolani bosmang: saytni o'zingiz terib oching yoki rasmiy ilovadan kiring.`,
        m: { k: 'sort', d: 'Haqiqiy egasi maktab.uz bo\'lgan manzillarni toping.', c: ['maktab.uz ga tegishli', 'Soxta'], i: [['kabinet.maktab.uz', 0, 'Domen oxirida maktab.uz turibdi.'], ['maktab.uz.kirish-sovga.click', 1, 'Egasi kirish-sovga.click.'], ['maktab-uz.com', 1, 'Bu butunlay boshqa domen: maktab-uz.com.'], ['maktab.uz/baholar/7-sinf', 0, 'Qiya chiziqdan keyingi qism sahifa yo\'li, domen maktab.uz.'], ['rnaktab.uz', 1, 'm emas, r va n harflari yozilgan.'], ['test.maktab.uz/kirish', 0, 'test bu maktab.uz ning ichki bo\'limi.']] },
        q: [
          ['«bank.uz.tolov-24.top/karta» manzilining egasi kim?', ['bank.uz', 'karta', 'tolov-24.top', 'uz'], 2, 'Birinchi qiya chiziqqacha bo\'lgan qism o\'ngdan o\'qiladi: tolov-24.top.'],
          ['Brauzerdagi qulf belgisi nimani bildiradi?', ['Sayt davlat tomonidan tekshirilgan', 'Sayt bilan aloqa shifrlangan', 'Saytda virus va firibgarlik yo\'q', 'Saytga faqat parol bilan kiriladi'], 1, 'Qulf aloqani himoya qiladi, sayt egasining halolligini emas.'],
          ['Qaysi jumla fishing belgisi?', ['Ertaga dars 8:30 da boshlanadi', 'Kitobni kutubxonaga qaytaring', '10 daqiqada kirmasangiz, akkaunt o\'chiriladi!', 'Majlis bayoni ilova qilindi'], 2, 'Qo\'rqitish va shoshiltirish o\'ylashga vaqt qoldirmaydi.'],
          ['Bankdan shubhali havola keldi. Eng to\'g\'ri yo\'l?', ['Havolani tezroq ochish', 'Havolani do\'stlarga yuborish', 'Karta raqamini javob qilib yozish', 'Rasmiy ilovani o\'zim ochib tekshirish'], 3, 'Xabardagi havoladan emas, o\'zingiz bilgan yo\'ldan kiring.'],
          ['Soxta sahifaga parolingizni yozib qo\'ydingiz. Birinchi navbatda nima qilasiz?', ['Haqiqiy saytda parolni darhol almashtiraman', 'Soxta saytdagi parolni o\'chirishni so\'rayman', 'Hech narsa bo\'lmasa, bir hafta kutaman', 'Kompyuterni o\'chirib, qayta yoqaman'], 0, 'Parolni almashtiring, boshqa qurilmalardagi seanslarni yoping va kattalarga ayting.']
        ] },
      { id: 'karta', t: 'Bank kartasi va SMS kod', b: 'o', min: 6, ic: '💳', lead: 'Kartani o\'g\'irlash uchun uni cho\'ntakdan olish shart emas.',
        h: `<h3>Kartada nima bor?</h3><ul><li><b>Karta raqami</b>: pul qabul qilish uchun shu raqamning o'zi yetarli.</li><li><b>Amal qilish muddati</b>: internetda to'lashda so'raladi.</li><li><b>CVV/CVC</b>: orqasidagi 3 ta raqam (ba'zi kartalarda bo'lmaydi).</li><li><b>PIN-kod</b>: bankomat va terminal uchun.</li><li><b>SMS kod</b>: to'lovga beradigan imzoingiz.</li></ul>
<h3>Oddiy qoida</h3><p>Sizga pul yubormoqchi bo'lgan odamga <b>faqat karta raqami</b> kerak. Muddat, CVV yoki SMS kod so'ralsa, u pul yubormaydi, pul yechadi.</p>
<h3>Mashhur hiylalar</h3><p><b>«Bank xodimi»</b> qo'ng'iroq qilib, kartangiz bloklanganini aytadi. <b>«Xaridor»</b> e'lon bo'yicha yozib, to'lov uchun havola yuboradi. <b>«Yordam puli»</b> haqidagi xabarda ilova o'rnatish so'raladi: bunday ilova SMS'laringizni o'qiy oladi.</p>
<h3>Pul ketib qolsa</h3><p>Kartani ilova orqali yoki bankka qo'ng'iroq qilib darhol bloklang. Keyin ota-onangiz bilan bankka va ichki ishlar organlariga (102) murojaat qiling. Yozishmalarni o'chirmang, ular dalil.</p>`,
        note: `Pul olish uchun faqat karta raqami kerak. SMS kod faqat pul chiqishi uchun so'raladi.`,
        m: { k: 'sort', d: 'Sizga pul o\'tkazmoqchi bo\'lgan tanishga nimani aytsa bo\'ladi?', c: ['Aytsa bo\'ladi', 'Hech qachon'], i: [['Karta raqami', 0, 'Pul qabul qilishga shu yetarli.'], ['SMS kod', 1, 'Bu to\'lovni tasdiqlash imzosi.'], ['PIN-kod', 1, 'PIN faqat bankomat va terminalga kiritiladi.'], ['Orqasidagi 3 ta raqam', 1, 'CVV internetdagi to\'lov uchun kerak.'], ['Karta egasining ismi', 0, 'O\'tkazmada ism baribir ko\'rinadi.'], ['Bank ilovasining paroli', 1, 'Parol hech kimga aytilmaydi.']] },
        q: [
          ['Sizga pul o\'tkazish uchun nima yetarli?', ['Karta raqami', 'Karta raqami va SMS kod', 'PIN-kod', 'CVV'], 0, 'Boshqa ma\'lumot so\'ralsa, bu firibgarlik.'],
          ['«Bank xodimi» SMS kodni aytishni so\'rayapti. Nima qilasiz?', ['Avval ismini so\'rayman, aytsa, kodni beraman', 'Kodning yarmini aytib, qolganini keyin beraman', 'Go\'shakni qo\'yib, kartaning orqasidagi raqamga o\'zim qo\'ng\'iroq qilaman', 'Kodni aytmayman, lekin SMS qilib yuboraman'], 2, 'Bank xodimi kodni hech qachon so\'ramaydi.'],
          ['Notanish odam yuborgan .apk ilova nimasi bilan xavfli?', ['Telefon ekranining rangini o\'zgartirib qo\'yadi', 'SMS\'larni o\'qib, kodlarni o\'g\'irlashi mumkin', 'Faqat xotirada ko\'p joy egallab qo\'yadi', 'Antivirus bor bo\'lsa, hech qanday xavfi yo\'q'], 1, 'Ilovalarni faqat rasmiy do\'kondan o\'rnating.'],
          ['Kartadan pul yechilganini ko\'rdingiz. Birinchi qadam?', ['Kartani bloklash', 'Yozishmani o\'chirish', 'Ertagacha kutish', 'Yangi telefon olish'], 0, 'Har daqiqa muhim: avval bloklang, keyin murojaat qiling.'],
          ['Firibgar bilan yozishmani nega o\'chirmaslik kerak?', ['U chiroyli', 'Joy egallamaydi', 'U dalil bo\'ladi', 'Telegram ruxsat bermaydi'], 2, 'Murojaat qilganda yozishma va raqamlar kerak bo\'ladi.']
        ] },
      { id: 'telegram', t: 'Telegram akkauntini himoyalash', b: 'o', min: 6, ic: '✈️', lead: 'Besh daqiqalik sozlash akkauntni o\'g\'irlashdan saqlaydi.',
        h: `<h3>Akkaunt qanday o'g'irlanadi?</h3><p>Telegramga kirish uchun telefon raqami va bir martalik kod kerak. Firibgar raqamingizni o'z telefonida teradi, kod esa sizga keladi. Endi unga faqat bitta narsa qoldi: kodni sizdan so'rab olish. Buning uchun «ovoz bering», «sovg'a yutdingiz» kabi bahonalar ishlatiladi.</p>
<h3>1. Ikki bosqichli tekshiruv</h3><p>Sozlamalar → Maxfiylik va xavfsizlik → Ikki bosqichli tekshiruv. O'zingiz parol o'ylab topasiz va tiklash uchun email yozasiz. Endi kodni bilgan odam ham parolsiz kira olmaydi.</p>
<h3>2. Qurilmalar ro'yxati</h3><p>Sozlamalar → Qurilmalar. Akkauntingiz ochiq turgan hamma qurilma shu yerda. Notanishini ko'rsangiz, seansni yakunlang.</p>
<h3>3. Raqamni yashirish</h3><p>Maxfiylik bo'limida telefon raqamini kim ko'rishini va sizni guruhga kim qo'sha olishini «Kontaktlarim» qilib qo'ying.</p>
<h3>Akkaunt o'g'irlangan bo'lsa</h3><p>Hali kira olsangiz, boshqa seanslarni yoping va parol qo'ying. Kira olmasangiz, do'stlaringizni boshqa yo'l bilan ogohlantiring: sizning nomingizdan pul so'rashlari mumkin.</p>`,
        note: `Telegram kodni chatda hech qachon so'ramaydi. Kod so'ragan bot ham, do'st ham firibgar bo'lishi mumkin.`,
        m: { k: 'order', d: 'Notanish qurilma akkauntingizga kirib olgan. Qadamlarni tartibi bilan bosing.', s: ['Sozlamalarni ochish', 'Qurilmalar bo\'limiga kirish', 'Notanish seansni yakunlash', 'Ikki bosqichli tekshiruvga parol qo\'yish', 'Do\'stlarni ogohlantirish'] },
        q: [
          ['Telegramga kirish kodini kimga aytish mumkin?', ['Eng yaqin do\'stga', 'Telegram botiga', 'Hech kimga', 'Guruh adminiga'], 2, 'Kod faqat ilovaning o\'ziga kiritiladi.'],
          ['Notanish qurilma akkauntga kirganini qayerdan bilasiz?', ['Sozlamalar → Qurilmalar', 'Profil rasmidan', 'Stikerlar bo\'limidan', 'Kalkulyatordan'], 0, 'U yerda hamma ochiq seanslar ko\'rinadi.'],
          ['Ikki bosqichli tekshiruv yoqilgan. Firibgar SMS kodni bilib oldi. U kira oladimi?', ['Ha, darhol', 'Yo\'q, unga parol ham kerak', 'Ha, lekin faqat kechasi', 'Faqat kompyuterdan'], 1, 'Aynan shu holat uchun ikkinchi bosqich qo\'yiladi.'],
          ['Do\'stingiz «tanlovda ovoz ber» deb havola yubordi, sahifa raqam va kod so\'rayapti. Bu nima?', ['Oddiy so\'rovnoma', 'Telegram yangilanishi', 'Reklama', 'Akkauntni o\'g\'irlash usuli'], 3, 'Do\'stingizning akkaunti ham o\'g\'irlangan bo\'lishi mumkin.'],
          ['Sizni notanish guruhlarga qo\'shishlarining oldini qanday olasiz?', ['Profil rasmi va ismni tez-tez almashtirib', 'Maxfiylikda «Guruhlar»ni kontaktlarga cheklab', 'Bildirishnomalar ovozini o\'chirib qo\'yib', 'Har safar guruhdan chiqib, tarixni tozalab'], 1, 'Maxfiylik sozlamalarida tanlanadi.']
        ] }
    ] },
    { id: 'xavf', ic: '🧭', t: 'Kibermakondagi xavf', d: 'Notanishlar, haqorat, soxta video va o\'yinlar', c1: '#fbcfe8', c2: '#db2777', l: [
      { id: 'sir', t: 'Shaxsiy ma\'lumot nima?', b: 'b', min: 4, ic: '🤫', lead: 'Ba\'zi narsalar faqat oilangizniki.',
        h: `<h3>Uy kaliti kabi</h3><p>Siz uy kalitini notanish odamga bermaysiz. Shaxsiy ma'lumot ham kalitga o'xshaydi: u bilan sizni topish yoki aldash mumkin.</p>
<h3>Bular sir</h3><ul><li>Uy manzili va telefon raqami</li><li>Maktab nomi va sinfingiz</li><li>Parollar</li><li>Ota-onangizning kartasi va ish joyi</li><li>Uyda yolg'iz qolgan vaqtingiz</li></ul>
<h3>Bularni aytsa bo'ladi</h3><p>Sevimli rang, sevimli multfilm, qaysi hayvonni yaxshi ko'rishingiz. Bu ma'lumot bilan sizni topib bo'lmaydi.</p>
<h3>Rasm ham gapiradi</h3><p>Suratda maktab formasi, ko'cha nomi yoki uy raqami ko'rinib qolishi mumkin. Rasm qo'yishdan oldin orqa fonga qarang va kattalardan so'rang.</p>`,
        note: `Ishonchingiz komil bo'lmasa, avval ota-onangizdan so'rang.`,
        m: { k: 'sort', d: 'Internetdagi notanish odamga nimani aytsa bo\'ladi?', c: ['Aytsa bo\'ladi', 'Bu sir'], i: [['Sevimli rangim', 0, 'Rang bilan sizni topib bo\'lmaydi.'], ['Uy manzilim', 1, 'Manzil bilan uyingizni topish mumkin.'], ['Mushukni yaxshi ko\'raman', 0, 'Bu xavfsiz gap.'], ['Parolim', 1, 'Parol hech kimga aytilmaydi.'], ['Hozir uyda yolg\'izman', 1, 'Buni begona bilmasligi kerak.'], ['Sevimli multfilmim', 0, 'Bemalol aytsa bo\'ladi.']] },
        q: [
          ['Qaysi biri shaxsiy ma\'lumot?', ['Sevimli meva', 'Uy manzili', 'Bugungi ob-havo', 'Multfilm nomi'], 1, 'Manzil bilan sizni topish mumkin.'],
          ['O\'yinda notanish bola maktabingizni so\'radi. Nima deysiz?', ['Maktab raqamini aytaman', 'Rasmini yuboraman', 'Aytmayman va kattalarga aytaman', 'Sinfimni ham aytaman'], 2, 'Maktab nomi ham sir.'],
          ['Rasm qo\'yishdan oldin nimaga qaraysiz?', ['Orqa fonda manzil yoki maktab ko\'rinmayaptimi', 'Rasm yetarlicha katta va yorug\'mi', 'Rasmda sevimli o\'yinchog\'im ko\'rinyaptimi', 'Rasmga nechta layk yig\'ish mumkin'], 0, 'Fondagi yozuvlar sizning joyingizni bildirib qo\'yadi.'],
          ['Parolingizni kim bilishi mumkin?', ['Sinfdoshlar', 'O\'yindagi do\'st', 'Hamma', 'Ota-onangiz'], 3, 'Boshqalarga parol aytilmaydi.'],
          ['Bilmagan narsangiz chiqsa, nima qilasiz?', ['Hammasiga «Ha» bosaman', 'Kattalardan so\'rayman', 'Telefonni yashiraman', 'Do\'stimga bosdiraman'], 1, 'So\'rash uyat emas, bu aqllilik.']
        ] },
      { id: 'notanish', t: 'Internetdagi notanish «do\'st»', b: 'b', min: 5, ic: '🎭', lead: 'Profil rasmi kim yozayotganini isbotlamaydi.',
        h: `<h3>Rasm ortida kim bor?</h3><p>Internetda har kim istagan ism, yosh va rasmni qo'yishi mumkin. «12 yoshli Nodira» deb yozgan odam aslida katta kishi bo'lishi mumkin.</p>
<h3>Xavfli belgilar</h3><ul><li>«Buni ota-onangga aytma, bu bizning sirimiz» deydi.</li><li>Sovg'a, o'yin puli yoki tanga va'da qiladi.</li><li>Rasm yoki video so'raydi.</li><li>Boshqa ilovaga o'tib gaplashishni taklif qiladi.</li><li>Yolg'iz uchrashmoqchi bo'ladi.</li></ul><p>Bittasini ko'rsangiz ham suhbatni to'xtating.</p>
<h3>Uch qadam</h3><p><b>To'xta</b>: javob yozma. <b>Saqla</b>: yozishmani o'chirma, ekran rasmini ol. <b>Ayt</b>: ota-onangga, ustozingga yoki ishongan kattangga ko'rsat.</p>
<h3>Bu sening aybing emas</h3><p>Agar allaqachon rasm yuborgan yoki sir aytgan bo'lsang ham, aybdor sen emassan. Qancha tez aytsang, kattalar shuncha tez yordam beradi.</p>`,
        note: `Ota-onangdan yashirishni so'ragan odam senga do'st emas.`,
        m: { k: 'order', d: 'Notanish odam «bu sirimiz» deb rasm so\'radi. Nima qilish kerak? Tartibi bilan bosing.', s: ['Javob yozmayman', 'Yozishmaning ekran rasmini olaman', 'Ota-onamga ko\'rsataman', 'U odamni bloklaymiz va shikoyat qilamiz'] },
        q: [
          ['Internetdagi profil rasmi nimani isbotlaydi?', ['Yoshini', 'Hech narsani', 'Ismini', 'Yaxshi odamligini'], 1, 'Istalgan rasmni qo\'yish mumkin.'],
          ['Qaysi gap xavf belgisi?', ['«Ota-onangga aytma»', '«Uy vazifani qildingmi?»', '«Bugun havo yaxshi»', '«Xayrli tong»'], 0, 'Sir saqlashni so\'rash eng katta belgi.'],
          ['Internetda tanishgan odam uchrashmoqchi. Nima qilasan?', ['Yolg\'iz boraman', 'Do\'stim bilan yashirincha boraman', 'Ota-onamga aytaman va yolg\'iz bormayman', 'Manzilimni yuboraman'], 2, 'Bunday uchrashuvga yolg\'iz borilmaydi.'],
          ['Yozishmani nega o\'chirmaslik kerak?', ['Keyin o\'qish uchun', 'Kattalarga ko\'rsatish uchun', 'Do\'stlarga yuborish uchun', 'Joy to\'ldirish uchun'], 1, 'U dalil bo\'ladi.'],
          ['Adashib rasm yuborib qo\'yding. Endi nima qilasan?', ['Hech kimga aytmayman', 'Yana yuboraman', 'Telefonni sindiraman', 'Darhol ota-onamga aytaman'], 3, 'Bu sening aybing emas. Kattalar yordam beradi.']
        ] },
      { id: 'bulling', t: 'Kiberbulling: internetdagi haqorat', b: 'o', min: 5, ic: '💬', lead: 'Ekran ortida ham tirik odam o\'tiradi.',
        h: `<h3>Hazilmi yoki bullingmi?</h3><p>Hazilda ikkala tomon ham kuladi. Kiberbulling esa bir odamni internetda <b>qayta-qayta</b> ranjitish: haqorat, soxta sahifa ochish, rasmini masxara qilish, guruhdan ataylab chiqarib tashlash.</p>
<h3>Nega u og'irroq?</h3><p>Maktabdagi janjal darsdan keyin tugaydi. Internetda esa xabar kechasi ham keladi, uni yuzlab odam ko'radi va nusxasi qolib ketadi.</p>
<h3>Senga yozishsa</h3><ul><li>Javob qaytarma: unga aynan shu kerak.</li><li>Ekran rasmini ol.</li><li>Blokla va ilovaning «Shikoyat» tugmasini bos.</li><li>Ota-ona yoki sinf rahbariga ayt.</li></ul>
<h3>Guvoh bo'lsang</h3><p>Jim turish ham haqorat qiluvchiga yordam beradi. «Layk» bosma, tarqatma. Ranjigan bolaga shaxsan yoz: «Men sen tomondaman». Ko'pincha shu bitta gap katta yordam bo'ladi.</p>`,
        note: `Yuziga ayta olmaydigan gapingni internetda ham yozma.`,
        m: { k: 'sort', d: 'Vaziyatlarni ajrating.', c: ['Oddiy hazil', 'Kiberbulling'], i: [['Do\'stlar bir-biriga kulgili stiker yubordi, ikkalasi ham kuldi', 0, 'Hech kim ranjimadi.'], ['Sinfdoshning nomidan soxta sahifa ochildi', 1, 'Bu odamning nomini suiiste\'mol qilish.'], ['Har kuni bir bolaga «sen keraksizsan» deb yozishadi', 1, 'Qayta-qayta ranjitish.'], ['Bolaning rasmi masxara qilinib guruhda tarqatildi', 1, 'Rasm uning ruxsatisiz ishlatilgan.'], ['O\'yinda yutqazgan do\'stga «keyingi safar yutasan» deyishdi', 0, 'Bu qo\'llab-quvvatlash.'], ['Bir o\'quvchini ataylab guruhdan chiqarib, ustidan kulishdi', 1, 'Ataylab yolg\'izlatish ham bulling.']] },
        q: [
          ['Kiberbullingning asosiy belgisi nima?', ['Kechqurun va uzun xabar yozish', 'Qayta-qayta va ataylab ranjitish', 'Stiker va kulgili rasm yuborish', 'Guruhda ko\'p savol so\'rash'], 1, 'Hazilda ikkala tomon ham kuladi.'],
          ['Haqoratli xabar keldi. Eng yaxshi birinchi qadam?', ['Qattiqroq haqorat yozish', 'Akkauntni sotish', 'Javob bermay, ekran rasmini olish', 'Hammaga tarqatish'], 2, 'Dalil saqlanadi, janjal esa kuchaymaydi.'],
          ['Guruhda bir bolani masxara qilishyapti. Sen nima qilasan?', ['Indamay kuzatib turaman, bu mening ishim emas', 'Kulgili stiker qo\'yib, gapni boshqa yoqqa buraman', 'Haqorat qilganlarni undan ham qattiq haqorat qilaman', 'Qo\'shilmayman, bolani qo\'llayman va kattaga aytaman'], 3, 'Guvohning yordami juda muhim.'],
          ['Nega internetdagi haqorat uzoq saqlanadi?', ['Nusxasi tarqalib ketadi', 'Internet sekin', 'Telefon eski', 'Serverlar o\'chgan'], 0, 'O\'chirilgan xabarning ham ekran rasmi qolishi mumkin.'],
          ['Boshqa odam nomidan soxta sahifa ochish bu...', ['hech kimga zarari yo\'q hazil', 'do\'stlar orasida ruxsat etilgan ish', 'zo\'ravonlik va qoidabuzarlik', 'faqat parol so\'ralsa yomon ish'], 2, 'Bunday sahifaga shikoyat qilinadi va u o\'chiriladi.']
        ] },
      { id: 'deepfake', t: 'Deepfake: soxta video va ovoz', b: 'o', min: 6, ic: '🎬', lead: 'Endi «o\'z ko\'zim bilan ko\'rdim» yetarli isbot emas.',
        h: `<h3>Bu qanday ishlaydi?</h3><p>Sun'iy intellekt odamning ko'plab rasm va ovoz yozuvlarini o'rganadi, keyin uning yuzi va ovozi bilan yangi video yaratadi. Ovozni o'xshatish uchun ba'zan bir necha soniyalik yozuv ham kifoya.</p>
<h3>Firibgar undan qanday foydalanadi?</h3><p>Qarindoshingiz ovozida «Tezda pul kerak» degan ovozli xabar keladi. Yoki mashhur odam videoda «pulingizni ikki baravar qilib beraman» deydi.</p>
<h3>Nimaga qarash kerak?</h3><ul><li>Lab harakati ovozga mos kelmaydi.</li><li>Yuz chetlari, soch va ko'zoynak xiralashadi.</li><li>Yorug'lik va soya g'alati tushadi.</li><li>Ovoz bir tekis, nafas eshitilmaydi.</li></ul><p>Texnologiya tez yaxshilanyapti, shuning uchun bu belgilar har doim ham ko'rinmaydi.</p>
<h3>Eng ishonchli usul</h3><p>O'zingiz bilgan raqamga qo'ng'iroq qiling. Oilada <b>maxfiy so'z</b> kelishib oling: pul so'ragan odam o'sha so'zni ayta olmasa, bu firibgar.</p>`,
        note: `Video va ovozga emas, tekshirilgan manbaga ishoning. Pul so'ralsa, albatta qayta qo'ng'iroq qiling.`,
        m: { k: 'match', d: 'Vaziyatga mos tekshirish usulini toping.', p: [['Akangiz ovozida pul so\'rashdi', 'O\'z raqamiga qo\'ng\'iroq qilish'], ['Mashhur odam tekin pul va\'da qilyapti', 'Rasmiy sahifasini tekshirish'], ['Shov-shuvli rasm tarqaldi', 'Rasm bo\'yicha teskari qidiruv'], ['Oilada oldindan himoya kerak', 'Maxfiy so\'z kelishish']] },
        q: [
          ['Deepfake nima?', ['Juda yuqori sifatli kamerada olingan video', 'Sun\'iy intellekt yaratgan soxta video yoki ovoz', 'Internetdan o\'chirib tashlangan eski video', 'Telefonga yashirincha o\'rnatilgan josus dastur'], 1, 'U haqiqiy odamga juda o\'xshashi mumkin.'],
          ['Onangiz ovozida notanish raqamdan pul so\'rashdi. Nima qilasiz?', ['Ovoz o\'xshasa, darhol pul yuboraman', 'O\'sha notanish raqamdan qayta so\'rayman', 'Onamning o\'z raqamiga qo\'ng\'iroq qilaman', 'Kichikroq summa yuborib, sinab ko\'raman'], 2, 'O\'zingiz bilgan raqam orqali tekshirish eng ishonchli yo\'l.'],
          ['Oilaviy maxfiy so\'z nimaga kerak?', ['Uydagi Wi-Fi parolini unutib qo\'ymaslikka', 'Qo\'ng\'iroq qilgan odam haqiqiyligini tekshirishga', 'Hamma akkauntga bitta umumiy parol qo\'yishga', 'Telefonni barmoq izisiz ochish uchun ishlatishga'], 1, 'Firibgar bu so\'zni bilmaydi.'],
          ['Qaysi belgi soxta videoni ko\'rsatishi mumkin?', ['Video bir daqiqadan uzun', 'Videoda musiqa va matn bor', 'Video telefonda olingan', 'Lab harakati ovozga mos emas'], 3, 'Lekin yaxshi deepfake\'da bu ham bo\'lmasligi mumkin.'],
          ['Belgilar topilmadi. Demak, video haqiqiymi?', ['Ha, belgi bo\'lmasa, video albatta haqiqiy', 'Yo\'q, baribir manbani tekshirish kerak', 'Ha, agar video yuqori sifatda bo\'lsa', 'Ha, agar uni ko\'p odam ulashgan bo\'lsa'], 1, 'Texnologiya kuchli, manba tekshiruvi har doim kerak.']
        ] },
      { id: 'oyin', t: 'O\'yin akkaunti va «tekin tangalar»', b: 'b', min: 4, ic: '🎮', lead: 'Tekin tanga va\'da qilgan sayt ko\'pincha akkauntingizni oladi.',
        h: `<h3>Tekin tanga siri</h3><p>«Nikingni yoz, 10 000 tanga beramiz!» degan saytlar bor. Ular avval nikni, keyin parolni so'raydi. Tanga kelmaydi, akkaunt esa ketadi.</p>
<h3>Mod va chit fayllar</h3><p>Internetdan olingan «cheksiz hayot» fayli ichida virus yashirinishi mumkin. O'yin qo'shimchalarini faqat rasmiy do'kondan o'rnating.</p>
<h3>Akkaunt almashish</h3><p>«Akkauntingni ber, darajangni oshirib beraman» degan odam uni qaytarmasligi mumkin.</p>
<h3>O'yin chatida</h3><p>Chatda ism, maktab va telefon raqamini yozmang. Yomon gapirgan o'yinchini ovozsiz qilib, shikoyat tugmasini bosing.</p>
<h3>Xarid qilishdan oldin</h3><p>O'yindagi tangalar haqiqiy pulga sotiladi. Har safar ota-onangizdan ruxsat so'rang.</p>`,
        note: `O'yin ishlab chiqaruvchisi parolingizni hech qachon chatda so'ramaydi.`,
        m: { k: 'sort', d: 'O\'yinchi to\'g\'ri ish qildimi?', c: ['To\'g\'ri', 'Xavfli'], i: [['Qo\'shimchani rasmiy do\'kondan oldi', 0, 'Rasmiy do\'konda fayllar tekshiriladi.'], ['«Tekin tanga» saytiga parolini yozdi', 1, 'Akkaunt o\'g\'irlanadi.'], ['Tanga olishdan oldin otasidan so\'radi', 0, 'Bu haqiqiy pul.'], ['Notanish yuborgan modni ochdi', 1, 'Ichida virus bo\'lishi mumkin.'], ['Haqorat qilgan o\'yinchiga shikoyat qildi', 0, 'Bu boshqalarni ham himoya qiladi.'], ['Akkauntini notanishga vaqtincha berdi', 1, 'Qaytarib bermasligi mumkin.']] },
        q: [
          ['«Tekin tanga» sayti parol so\'rayapti. Bu nima?', ['Sovg\'a', 'Yangilanish', 'Aldov', 'Musobaqa'], 2, 'Tanga berish uchun parol kerak emas.'],
          ['O\'yin qo\'shimchasini qayerdan olasiz?', ['Rasmiy do\'kondan', 'Notanish yuborgan havoladan', 'Reklamadan', 'Chatdagi fayldan'], 0, 'Boshqa fayllarda virus bo\'lishi mumkin.'],
          ['Kimdir darajangni oshirish uchun akkaunt so\'radi. Nima deysan?', ['Mayli, ol', 'Yo\'q, akkauntimni bermayman', 'Parolini aytaman', 'Ikkita akkaunt beraman'], 1, 'Akkaunt qaytmasligi mumkin.'],
          ['O\'yin chatida nimani yozmaslik kerak?', ['«Zo\'r o\'yin!»', '«Chapga yur»', '«Rahmat»', 'Telefon raqamini'], 3, 'Chatni notanishlar ham o\'qiydi.'],
          ['O\'yinda tanga sotib olishdan oldin...', ['ota-onadan so\'rayman', 'kartani yashirincha olaman', 'do\'stimga oldiraman', 'hech narsa qilmayman'], 0, 'Tangalar haqiqiy pulga sotiladi.']
        ] }
    ] },
    { id: 'aloqa', ic: '🌐', t: 'Tarmoq asoslari', d: 'SIM-karta, IP, DHCP, NAT, DNS, TCP', c1: '#bfdbfe', c2: '#2f6bff', l: [
      { id: 'sim', t: 'SIM-karta qanday ishlaydi?', b: 'o', min: 6, ic: '📇', lead: 'Tirnoqdek plastik ichida kichkina kompyuter bor.',
        h: `<h3>Ichida nima bor?</h3><p>SIM-kartadagi oltinrang chip o'z protsessori, xotirasi va dasturiga ega. Uning vazifasi bitta: tarmoqqa «men haqiqiy abonentman» deb isbotlash.</p><ul><li><b>IMSI</b>: abonentning xalqaro raqami, ko'pi bilan 15 xona. Boshidagi 3 ta raqam davlatni bildiradi, O'zbekiston uchun 434.</li><li><b>Maxfiy kalit (Ki)</b>: faqat SIM va operator biladi, u kartadan tashqariga chiqmaydi.</li><li><b>ICCID</b>: kartaning o'z seriya raqami.</li></ul>
<h3>Kalitni aytmasdan isbotlash</h3><p>Operator tasodifiy son yuboradi. SIM uni maxfiy kalit bilan hisoblab, javob qaytaradi. Operator ham xuddi shu hisobni qiladi. Javoblar bir xil bo'lsa, telefon tarmoqqa qo'yiladi. Kalitning o'zi havoda uchib yurmaydi.</p>
<h3>PIN, PUK va eSIM</h3><p>PIN uch marta xato kiritilsa, karta qulflanadi va PUK so'raydi. <b>eSIM</b> esa telefonga oldindan o'rnatilgan chip: karta almashtirish o'rniga operator profili yuklab olinadi.</p>
<h3>SIM-svop hujumi</h3><p>Firibgar operatorni aldab, sizning raqamingizni o'z kartasiga ko'chiradi va SMS kodlaringizni oladi. Belgisi: telefoningizda birdan aloqa yo'qoladi. Darhol operatorga murojaat qiling.</p>`,
        note: `Telefon raqami SIM ichida emas, operator bazasida IMSI ga bog'langan. Shuning uchun karta yo'qolsa, raqamni tiklash mumkin.`,
        m: { k: 'match', d: 'Atamani ma\'nosi bilan juftlang.', p: [['IMSI', 'Abonentning xalqaro raqami'], ['Ki', 'Tashqariga chiqmaydigan maxfiy kalit'], ['PUK', 'PIN qulflanganda ochadigan kod'], ['eSIM', 'Telefonga o\'rnatilgan chip'], ['SIM-svop', 'Raqamni o\'g\'irlash hujumi']] },
        q: [
          ['SIM-kartaning asosiy vazifasi nima?', ['Rasm saqlash', 'Abonentni tarmoqqa tanitish', 'Batareyani zaryadlash', 'Ovozni kuchaytirish'], 1, 'U operatorga abonent haqiqiyligini isbotlaydi.'],
          ['IMSI boshidagi 434 nimani bildiradi?', ['Operator parolini', 'Telefon modelini', 'Karta narxini', 'O\'zbekistonni'], 3, 'Dastlabki uch raqam davlat kodi.'],
          ['Tarmoqqa kirishda maxfiy kalit operatorga yuboriladimi?', ['Yo\'q, faqat u bilan hisoblangan javob yuboriladi', 'Ha, har safar shifrlanmagan holda yuboriladi', 'Ha, lekin faqat SMS xabar ichida yuboriladi', 'Yo\'q, uni foydalanuvchi qo\'lda kiritadi'], 0, 'Shuning uchun kalitni havodan ushlab bo\'lmaydi.'],
          ['Telefonda birdan aloqa yo\'qoldi va bankdan kirish xabarlari keldi. Bu nimaga o\'xshaydi?', ['Ob-havo yomon', 'Batareya tugayapti', 'SIM-svop hujumi', 'Yangi yil aksiyasi'], 2, 'Zudlik bilan operator va bankka murojaat qiling.'],
          ['eSIM oddiy SIM dan nimasi bilan farq qiladi?', ['U operatorsiz, bepul internet beradi', 'Chip telefonning ichida, profil yuklab olinadi', 'Unda telefon raqami umuman bo\'lmaydi', 'U faqat bitta mamlakat ichida ishlaydi'], 1, 'Kartani almashtirish shart emas.']
        ] },
      { id: 'uyali', t: 'Qo\'ng\'iroq do\'stingizga qanday yetadi?', b: 'o', min: 5, ic: '📡', lead: 'Telefonlar bir-biri bilan to\'g\'ridan-to\'g\'ri gaplashmaydi.',
        h: `<h3>Uyalar</h3><p>Shahar asalari uyasiga o'xshash bo'laklarga bo'lingan. Har birida <b>tayanch stansiya</b> (antennali minora) turadi. Shuning uchun aloqa «uyali» deyiladi. Telefon doim eng yaxshi eshitilgan minoraga ulanadi.</p>
<h3>Qo'ng'iroq yo'li</h3><p>Siz raqam terasiz. Telefon radio to'lqin bilan minoraga so'rov yuboradi. Minora uni kabel orqali operatorning markaziy tarmog'iga uzatadi. Markaz do'stingiz hozir qaysi hududda ekanini bazadan topadi va o'sha yerdagi minora uning telefonini chaqiradi.</p>
<h3>Yo'lda ketayotganda</h3><p>Mashinada siz bir uyadan ikkinchisiga o'tasiz. Tarmoq suhbatni uzmasdan yangi minoraga topshiradi. Bu <b>handover</b> deyiladi.</p>
<h3>Xavfsizlik tomoni</h3><p>Telefon bilan minora orasidagi aloqa shifrlanadi, lekin operator markazida qo'ng'iroq ochiladi. Messenjerlardagi <b>uchidan-uchigacha shifrlash</b>da esa suhbatni faqat ikki telefon o'qiy oladi. Soxta minoralar ham bo'ladi: ular telefonni eski, zaif 2G tarmog'iga tushirishga urinadi.</p>`,
        note: `Yo'l: telefon → minora → operator markazi → minora → telefon.`,
        m: { k: 'order', d: 'Qo\'ng\'iroq yo\'lini tartibi bilan bosing.', s: ['Siz raqam terasiz', 'Telefon minoraga radio so\'rov yuboradi', 'Minora so\'rovni operator markaziga uzatadi', 'Markaz do\'stingiz turgan hududni topadi', 'O\'sha hududdagi minora do\'stingizni chaqiradi'] },
        q: [
          ['Aloqa nega «uyali» deyiladi?', ['Telefon uyda ham, ko\'chada ham ishlagani uchun', 'Hudud uyalarga o\'xshash bo\'laklarga bo\'lingani uchun', 'Antennalar uylarning tomiga o\'rnatilgani uchun', 'Birinchi telefonlar uy telefoniga ulangani uchun'], 1, 'Har bir uyani o\'z minorasi qamrab oladi.'],
          ['Handover nima?', ['Suhbatni uzmasdan boshqa minoraga o\'tkazish', 'Raqamni boshqa operatorga ko\'chirish', 'Telefonni qayta yoqib, tarmoqqa ulash', 'Qo\'ng\'iroqni boshqa odamga yo\'naltirish'], 0, 'Shu tufayli yo\'lda ham gaplasha olasiz.'],
          ['Do\'stingiz qaysi hududda ekanini kim biladi?', ['Sizning telefoningiz', 'Do\'stingizning SIM-kartasi', 'Operator markazi', 'Hech kim'], 2, 'Telefon joylashgan hudud operator bazasida yangilanib turadi.'],
          ['Uchidan-uchigacha shifrlashda suhbatni kim o\'qiy oladi?', ['Operator va davlat idoralari', 'Messenjer serveri administratori', 'Shu Wi-Fi tarmog\'idagi hamma', 'Faqat suhbatdagi qurilmalar'], 3, 'O\'rtadagi hech kimda kalit yo\'q.'],
          ['Ikki telefon yonma-yon turibdi. Oddiy qo\'ng\'iroq qanday boradi?', ['To\'g\'ridan-to\'g\'ri', 'Minora va operator orqali', 'Bluetooth orqali', 'Sun\'iy yo\'ldosh orqali'], 1, 'Yaqin tursa ham yo\'l tarmoq orqali o\'tadi.']
        ] },
      { id: 'ip', t: 'IP, MAC va ARP', b: 'o', min: 6, ic: '🏷️', lead: 'Har bir qurilmaning ikki manzili bor.',
        h: `<h3>IP: yashash manzili</h3><p>IP manzil tarmoqdagi joyingizni bildiradi: <code>192.168.1.15</code>. Boshqa tarmoqqa o'tsangiz, u ham o'zgaradi. IPv4 to'rtta sondan iborat, har biri 0 dan 255 gacha.</p>
<h3>MAC: seriya raqami</h3><p>MAC manzil tarmoq kartasiga zavodda yoziladi: <code>3C:5A:B4:12:7F:09</code>. U faqat bitta mahalliy tarmoq ichida ishlatiladi. Zamonaviy telefonlar maxfiylik uchun Wi-Fi'da tasodifiy MAC ko'rsatadi.</p>
<h3>ARP: kim bu manzilda?</h3><p>Kompyuter IP ni biladi, lekin kabel bo'ylab yuborish uchun MAC kerak. U hammaga baqiradi: «192.168.1.1 kim?» Router javob beradi: «Men, MAC manzilim mana». Javob vaqtincha <b>ARP jadvali</b>ga yoziladi.</p>
<h3>Zaif joyi</h3><p>ARP javobni tekshirmaydi. Hujumchi «192.168.1.1 menman» deb yolg'on aytsa, trafik u orqali o'tadi. Bu <b>ARP-spufing</b>. Shu sabab ochiq Wi-Fi'da https bo'lmagan saytlarga parol yozilmaydi.</p>`,
        note: `IP qayerga borishni, MAC shu xonada aynan kimga berishni ko'rsatadi.`,
        m: { k: 'sort', d: 'Gap qaysi manzil haqida?', c: ['IP', 'MAC'], i: [['192.168.1.15', 0, 'To\'rtta son, nuqta bilan ajratilgan.'], ['3C:5A:B4:12:7F:09', 1, 'Olti juft o\'n oltilik raqam.'], ['Boshqa tarmoqqa o\'tsa, o\'zgaradi', 0, 'IP joylashuvga bog\'liq.'], ['Tarmoq kartasiga zavodda yoziladi', 1, 'MAC qurilmaga tegishli.'], ['Paketni boshqa shahardagi serverga olib boradi', 0, 'Marshrutlash IP bo\'yicha ishlaydi.'], ['ARP yordamida topiladi', 1, 'ARP IP bo\'yicha MAC ni topadi.']] },
        q: [
          ['Qaysi biri to\'g\'ri IPv4 manzil?', ['192.168.1.300', '10.0.0.7', '3C:5A:B4:12', '10.0.7'], 1, 'To\'rtta son, har biri 0 dan 255 gacha.'],
          ['ARP nima qiladi?', ['IP bo\'yicha MAC manzilni topadi', 'Sayt nomini IP ga o\'giradi', 'Parolni shifrlaydi', 'Internet narxini hisoblaydi'], 0, 'Sayt nomini DNS o\'giradi.'],
          ['MAC manzil qayerda ishlaydi?', ['Butun internetda', 'Faqat brauzerda', 'Mahalliy tarmoq ichida', 'Faqat telefonda'], 2, 'Routerdan keyin paketga yangi MAC qo\'yiladi.'],
          ['ARP-spufing nima?', ['Qurilmaga yangi IP manzil olib berish', 'Tarmoqdagi keshni tozalab turish', 'Ikki routerni kabel bilan ulash', 'O\'zini boshqa qurilma qilib ko\'rsatish'], 3, 'Yolg\'on ARP javobi trafikni hujumchiga buradi.'],
          ['Uydan maktabga noutbuk olib bordingiz. Odatda nima o\'zgaradi?', ['Klaviatura', 'IP manzil', 'Ekran o\'lchami', 'Operatsion tizim'], 1, 'Yangi tarmoq yangi IP beradi.']
        ] },
      { id: 'dhcp', t: 'DHCP: IP manzilni kim beradi?', b: 'y', min: 6, ic: '🎫', lead: 'Wi-Fi\'ga ulandingiz va hammasi o\'zi ishladi. Buning ortida DHCP turibdi.',
        h: `<h3>Muammo</h3><p>Maktabda 200 ta qurilma bor. Har biriga qo'lda IP yozilsa, xato ko'payadi: ikki qurilma bitta manzil olsa, ikkalasi ham ishlamaydi. <b>DHCP</b> (Dynamic Host Configuration Protocol) buni avtomatik qiladi.</p>
<h3>To'rt qadam: DORA</h3><ol><li><b>Discover</b>: «Bu yerda DHCP server bormi?» Qurilma hali manzilsiz, shuning uchun hammaga yozadi.</li><li><b>Offer</b>: server bo'sh manzilni taklif qiladi: «192.168.1.23 bo'ladimi?»</li><li><b>Request</b>: «Ha, shuni olaman».</li><li><b>Acknowledge</b>: «Kelishdik, u bir sutka sizniki».</li></ol>
<h3>Faqat IP emas</h3><p>Server tarmoq niqobi, shlyuz (router manzili) va DNS server manzilini ham beradi. Manzil <b>ijaraga</b> beriladi. Muddatning yarmi o'tganda qurilma uni uzaytirishni so'raydi.</p>
<h3>Xavf</h3><p>Kimdir tarmoqqa soxta DHCP server ulasa, qurilmalarga noto'g'ri shlyuz berib, trafikni o'zi orqali o'tkazadi. Himoya: kommutatordagi <b>DHCP snooping</b> faqat ishonchli portdan kelgan takliflarni o'tkazadi.</p>`,
        note: `DORA: Discover, Offer, Request, Acknowledge. Server 67-port, mijoz 68-port, UDP.`,
        m: { k: 'order', d: 'DHCP suhbatini tartibi bilan bosing.', s: ['Discover: server bormi?', 'Offer: 192.168.1.23 ni taklif qilaman', 'Request: shu manzilni olaman', 'Acknowledge: manzil sizniki'] },
        q: [
          ['DHCP nima uchun kerak?', ['Sayt nomlarini tezda IP manzilga o\'girish uchun', 'Qurilmalarga tarmoq sozlamalarini avtomatik berish uchun', 'Tarmoqdagi fayllarni avtomatik shifrlash uchun', 'Begona qurilmalarni topib, avtomatik bloklash uchun'], 1, 'IP, niqob, shlyuz va DNS avtomatik beriladi.'],
          ['DORA dagi «O» nima?', ['Open', 'Online', 'Offer', 'Order'], 2, 'Server bo\'sh manzilni taklif qiladi.'],
          ['Discover xabari nega hammaga yuboriladi?', ['Qurilma hali serverni ham, o\'z manzilini ham bilmaydi', 'Shunday qilinsa, internet tezroq ishlaydi', 'Hamma qurilma bitta manzilni bo\'lishib oladi', 'Server shu xabarni oldindan so\'rab qo\'ygan'], 0, 'Shuning uchun u keng tarqatma (broadcast) xabar.'],
          ['IP manzil ijarasi tugasa va uzaytirilmasa, nima bo\'ladi?', ['Qurilma boshqa tarmoqqa ham ulana olmaydi', 'Router hamma qurilmani tarmoqdan uzib qo\'yadi', 'Qurilmaning MAC manzili ham o\'zgarib ketadi', 'Manzil boshqa qurilmaga berilishi mumkin'], 3, 'Shu tufayli manzillar behuda band turmaydi.'],
          ['DHCP snooping nimadan himoya qiladi?', ['Spam xatlardan', 'Soxta DHCP serverdan', 'Kuchsiz paroldan', 'Tok urishidan'], 1, 'Takliflar faqat ishonchli portdan qabul qilinadi.']
        ] },
      { id: 'nat', t: 'NAT: oq va kulrang IP', b: 'y', min: 7, ic: '🔁', lead: 'Uyda o\'nta qurilma, internetda bitta manzil.',
        h: `<h3>Manzillar yetmaydi</h3><p>IPv4 da taxminan 4,3 milliard manzil bor, qurilmalar esa undan ko'p. Yechim: ichki tarmoqda takrorlanadigan manzillar, tashqarida bitta umumiy manzil.</p>
<h3>Kulrang va oq</h3><ul><li><b>Kulrang (private)</b>: internetda ko'rinmaydi. Uch oraliq: 10.0.0.0–10.255.255.255, 172.16.0.0–172.31.255.255, 192.168.0.0–192.168.255.255.</li><li><b>Oq (public)</b>: butun internetda yagona.</li></ul><p>Provayder ham abonentlarni o'z NAT'i ortiga qo'yishi mumkin. Bu <b>CGNAT</b>. U holda uyingizdagi serverga tashqaridan ulanib bo'lmaydi.</p>
<h3>Uch turi</h3><ul><li><b>Statik NAT</b>: bitta ichki manzilga bitta doimiy oq manzil. Server uchun qulay.</li><li><b>Dinamik NAT</b>: oq manzillar to'plamidan bo'shi beriladi.</li><li><b>PAT</b>: hamma bitta oq manzilni ishlatadi, qurilmalar <b>port raqami</b> bilan farqlanadi. Uyingizdagi router shunday ishlaydi.</li></ul>
<h3>Router daftari</h3><p>Paket chiqayotganda router «192.168.1.10:51000 → 203.0.113.5:40001» deb yozib qo'yadi. Javob 40001-portga kelsa, daftardan kimga berishni biladi. Daftarda yozuv bo'lmasa, paketni tashlab yuboradi.</p>`,
        note: `NAT himoya devori emas. U so'ralmagan ulanishni to'xtatadi, lekin virusli faylni o'zingiz yuklasangiz, yordam bermaydi.`,
        m: { k: 'sort', d: 'Manzillarni ajrating.', c: ['Kulrang (ichki)', 'Oq (tashqi)'], i: [['192.168.0.12', 0, '192.168 bilan boshlanadi.'], ['8.8.8.8', 1, 'Internetdagi ochiq DNS server.'], ['10.20.30.40', 0, '10 bilan boshlangan hammasi ichki.'], ['172.20.1.1', 0, '172.16–172.31 oralig\'ida.'], ['172.50.1.1', 1, '172.31 dan katta, demak tashqi.'], ['203.0.114.9', 1, 'Uchala ichki oraliqqa ham kirmaydi.']] },
        q: [
          ['Uydagi router odatda qaysi NAT turini ishlatadi?', ['Statik NAT', 'Dinamik NAT', 'PAT', 'NAT ishlatmaydi'], 2, 'Ko\'p qurilma, bitta oq manzil, farqi portda.'],
          ['Qaysi manzil kulrang?', ['8.8.4.4', '192.168.5.5', '91.212.10.1', '172.40.0.1'], 1, '192.168.x.x oralig\'i ichki tarmoqlar uchun.'],
          ['PAT qurilmalarni nima bilan farqlaydi?', ['Port raqami bilan', 'Rangi bilan', 'Kabel uzunligi bilan', 'Fayl nomi bilan'], 0, 'Har ulanishga alohida tashqi port beriladi.'],
          ['Javob paketi daftarda yo\'q portga keldi. Router nima qiladi?', ['Hammaga tarqatadi', 'Saqlab qo\'yadi', 'Providerga qo\'ng\'iroq qiladi', 'Tashlab yuboradi'], 3, 'Kimga berishni bilmaydi.'],
          ['Tashqaridan kirish kerak bo\'lgan server uchun qaysi NAT mos?', ['PAT', 'Statik NAT', 'CGNAT', 'Hech qaysi'], 1, 'Manzil doimiy, uni har doim topish mumkin.']
        ] },
      { id: 'dns', t: 'DNS: internetning telefon daftari', b: 'o', min: 5, ic: '📖', lead: 'Odam nomni, kompyuter raqamni eslaydi.',
        h: `<h3>Nom va raqam</h3><p>Brauzerga <code>prostudent.uz</code> deb yozasiz. Kompyuterga esa IP manzil kerak. <b>DNS</b> nomni IP ga o'giradi.</p>
<h3>Qidiruv yo'li</h3><p>Kompyuter avval o'z xotirasiga (kesh) qaraydi. Topmasa, DNS serverdan so'raydi. U ildiz serverdan «.uz» kimdaligini, «.uz» serveridan esa «prostudent.uz» kimdaligini bilib oladi. Oxirgi server aniq IP ni aytadi. Bularning hammasi odatda sekundning o'ndan biridan tez bo'ladi.</p>
<h3>Zaif joylari</h3><ul><li><b>DNS-spufing</b>: soxta javob sizni boshqa saytga olib boradi, manzil satrida esa to'g'ri nom turadi. Brauzer sertifikat xatosi haqida ogohlantirsa, davom etmang.</li><li><b>Kuzatuv</b>: oddiy DNS so'rovi shifrlanmaydi, uni tarmoq egasi ko'radi. DNS over HTTPS (DoH) uni shifrlaydi.</li></ul>
<h3>Foydali tomoni</h3><p>Maktablar DNS orqali xavfli va bolalarga mos bo'lmagan saytlarni to'sadi: bunday nom so'ralsa, server IP ni bermaydi.</p>`,
        note: `Sayt ochilmasa, lekin messenjer ishlasa, ko'pincha ayb DNS da bo'ladi.`,
        m: { k: 'order', d: 'Sayt ochilishini tartibi bilan bosing.', s: ['Brauzerga nom yoziladi', 'Kompyuter o\'z keshini tekshiradi', 'DNS serverdan so\'raladi', 'IP manzil keladi', 'Brauzer shu IP dagi serverga ulanadi'] },
        q: [
          ['DNS nima qiladi?', ['Nomni IP manzilga o\'giradi', 'IP bo\'yicha MAC ni topadi', 'Qurilmaga IP manzil beradi', 'Saytni virusdan tekshiradi'], 0, 'Xuddi telefon daftari kabi.'],
          ['Kompyuter IP ni birinchi qayerdan qidiradi?', ['Ildiz serverdan', 'O\'z keshidan', 'Do\'stining telefonidan', 'Provayder ofisidan'], 1, 'Yaqinda ochilgan saytlar u yerda saqlanadi.'],
          ['DNS-spufing nima?', ['Bitta saytga ikkita domen nomi ulash', 'DNS keshini muntazam tozalab turish', 'Soxta javob bilan boshqa saytga olib borish', 'Domen nomini boshqa odamga sotish'], 2, 'Nom to\'g\'ri, lekin server begona bo\'ladi.'],
          ['Brauzer «sertifikat xato» deb ogohlantirdi. Nima qilasiz?', ['Baribir davom etaman', 'Parolni tezroq yozaman', 'Ekranni o\'chirib yoqaman', 'Saytni yopaman va kattalarga aytaman'], 3, 'Sayt o\'zini boshqa deb ko\'rsatayotgan bo\'lishi mumkin.'],
          ['DoH nima uchun kerak?', ['Rasmlarni kattalashtirish', 'DNS so\'rovlarini shifrlash', 'Wi-Fi ni kuchaytirish', 'Domen nomini qisqartirish'], 1, 'Shunda tarmoq egasi so\'rovlarni o\'qiy olmaydi.']
        ] },
      { id: 'tcp', t: 'TCP va UDP', b: 'y', min: 6, ic: '🤝', lead: 'Biri buyurtma xat, ikkinchisi jonli efir.',
        h: `<h3>TCP: yetib borganiga kafolat</h3><p>TCP avval aloqa o'rnatadi, keyin har bir bo'lakni raqamlaydi. Bo'lak yo'qolsa, qayta yuboradi. Veb-sahifa, email va fayllar shunday keladi: bitta harf ham tushib qolmasligi kerak.</p>
<h3>Uch qadamli salomlashuv</h3><ol><li>Mijoz: <b>SYN</b>, «gaplashamizmi?»</li><li>Server: <b>SYN-ACK</b>, «roziman, siz-chi?»</li><li>Mijoz: <b>ACK</b>, «kelishdik».</li></ol><p>Shundan keyingina ma'lumot uzatiladi. Aloqa oxirida FIN bilan xayrlashiladi.</p>
<h3>UDP: tezlik</h3><p>UDP salomlashmaydi va tasdiq kutmaydi. Videoqo'ng'iroqda bitta kadr yo'qolsa, uni qayta yuborishdan foyda yo'q: u allaqachon eskirgan. O'yinlar, jonli efir va DNS so'rovlari UDP da ishlaydi.</p>
<h3>Hujumchi nimadan foydalanadi?</h3><p><b>SYN flood</b>: hujumchi minglab SYN yuboradi, lekin oxirgi ACK ni yubormaydi. Server har biriga joy ajratib kutadi va oddiy mijozlarga joy qolmaydi. Himoya: <b>SYN cookies</b>, server joyni faqat ACK kelganda ajratadi.</p>`,
        note: `SYN → SYN-ACK → ACK. Aniqlik kerak bo'lsa TCP, tezlik kerak bo'lsa UDP.`,
        m: { k: 'sort', d: 'Qaysi protokol mosroq?', c: ['TCP', 'UDP'], i: [['Email yuborish', 0, 'Har bir harf yetib borishi shart.'], ['Videoqo\'ng\'iroq', 1, 'Eski kadrni qayta yuborishdan foyda yo\'q.'], ['Faylni yuklab olish', 0, 'Bitta bayt yo\'qolsa, fayl buziladi.'], ['Tezkor onlayn o\'yin', 1, 'Kechikish muhimroq.'], ['Oddiy DNS so\'rovi', 1, 'Bitta qisqa savol-javob.'], ['Serverga SSH orqali kirish', 0, 'Buyruqlar tartib bilan yetishi kerak.']] },
        q: [
          ['TCP ulanishi qaysi tartibda o\'rnatiladi?', ['ACK, SYN, FIN', 'SYN, SYN-ACK, ACK', 'SYN, ACK, SYN-ACK', 'FIN, SYN, ACK'], 1, 'Mijoz so\'raydi, server rozi bo\'ladi, mijoz tasdiqlaydi.'],
          ['TCP da bo\'lak yo\'qolsa, nima bo\'ladi?', ['Bo\'lak o\'rniga nol yoziladi', 'Butun fayl boshidan yuklanadi', 'Qolgan qismi bilan davom etadi', 'Bo\'lak qayta yuboriladi'], 3, 'Tasdiq kelmasa, yuboruvchi takrorlaydi.'],
          ['Nega videoqo\'ng\'iroq ko\'pincha UDP da ishlaydi?', ['Kechikish yo\'qotishdan yomonroq', 'UDP rasmni chiroyli qiladi', 'TCP pullik', 'UDP shifrlangan'], 0, 'Eskirgan kadr endi kerak emas.'],
          ['SYN flood hujumi nimadan foydalanadi?', ['Foydalanuvchilar bir xil parol qo\'yishidan', 'Server fayllari shifrlanmay saqlanishidan', 'Server yakunlanmagan ulanishlarni kutib turishidan', 'Brauzer keshi uzoq vaqt tozalanmasligidan'], 2, 'Kutish joylari to\'lib qoladi.'],
          ['SYN cookies nima beradi?', ['Mijozning paroli brauzerda saqlanadi', 'Server joyni faqat ACK kelgach ajratadi', 'Hamma ulanish avtomatik shifrlanadi', 'Server javobni ikki marta yuboradi'], 1, 'Soxta SYN lar resurs egallamaydi.']
        ] }
    ] },
    { id: 'marshrut', ic: '🗺️', t: 'Marshrutlash', d: 'Routerlar yo\'lni qanday topadi: RIP, OSPF, EIGRP, BGP', c1: '#ddd6fe', c2: '#6a4ce2', l: [
      { id: 'rip', t: 'RIP: qadamlarni sanash', b: 'y', min: 5, ic: '👣', lead: 'Eng sodda protokol: yo\'lda nechta router bor?',
        h: `<h3>Router nimani biladi?</h3><p>Router faqat o'ziga ulangan tarmoqlarni ko'radi. Qolganini qo'shnilaridan eshitadi. Bu xabar almashuvi qoidalari <b>marshrutlash protokoli</b> deyiladi.</p>
<h3>RIP mantig'i</h3><p>RIP (Routing Information Protocol) yo'lni <b>qadamlar soni</b> (hop) bilan o'lchaydi. Har 30 soniyada router qo'shnilariga butun jadvalini aytadi: «5-tarmoqqa menda 2 qadam». Qo'shni bittasini qo'shib yozadi: 3 qadam. Bunday usul <b>masofa-vektor</b> deyiladi.</p>
<h3>Uch cheklov</h3><ul><li><b>15 qadam</b>: 16 «cheksiz», ya'ni yetib bo'lmaydi. Katta tarmoqqa yaramaydi.</li><li><b>Tezlikni ko'rmaydi</b>: bitta sekin kabelni ikkita tez kabeldan afzal biladi.</li><li><b>Sekin moslashadi</b>: yo'l uzilsa, xabar hammaga yetguncha daqiqalar o'tadi.</li></ul>
<h3>Xavfsizlik</h3><p>RIP ning birinchi versiyasida tekshiruv yo'q: istalgan qurilma yolg'on jadval yuborishi mumkin. RIPv2 da qo'shnini parol bilan tekshirish qo'shilgan. Bugun RIP ko'proq o'rganish uchun ishlatiladi.</p>`,
        note: `RIP: eng kam qadam, ko'pi bilan 15. Tezlikka qaramaydi.`,
        m: { k: 'match', d: 'Sonni ma\'nosi bilan juftlang.', p: [['15', 'Ruxsat etilgan eng ko\'p qadam'], ['16', '«Yetib bo\'lmaydi» belgisi'], ['30 soniya', 'Jadval yuborish oralig\'i'], ['+1', 'Har router qo\'shadigan qadam']] },
        q: [
          ['RIP yo\'lni nima bilan o\'lchaydi?', ['Kabel narxi bilan', 'Qadamlar (routerlar) soni bilan', 'Tezlik bilan', 'Masofa kilometri bilan'], 1, 'Metrikasi hop count.'],
          ['RIP da 16 qadam nimani bildiradi?', ['Eng tez yo\'l', 'Zaxira yo\'l', 'Yetib bo\'lmaydi', 'Shifrlangan yo\'l'], 2, 'Ko\'pi bilan 15 qadam mumkin.'],
          ['A yo\'l: 2 qadam, sekin. B yo\'l: 3 qadam, juda tez. RIP qaysini tanlaydi?', ['A ni', 'B ni', 'Ikkalasini', 'Hech qaysini'], 0, 'RIP tezlikni bilmaydi, faqat qadamni sanaydi.'],
          ['RIP jadvalini qanchada bir yuboradi?', ['Bir marta', 'Har kuni', 'Har soatda', 'Har 30 soniyada'], 3, 'Hatto o\'zgarish bo\'lmasa ham.'],
          ['RIPv2 xavfsizlik uchun nima qo\'shdi?', ['Paketlarni to\'liq shifrlash', 'Qo\'shnini parol bilan tekshirish', 'Viruslarni avtomatik topish', 'Begona saytlarni bloklash'], 1, 'Begona router soxta jadval yubora olmasligi uchun.']
        ] },
      { id: 'ospf', t: 'OSPF: butun xaritani bilish', b: 'y', min: 7, ic: '🧮', lead: 'Har bir routerda navigator bor.',
        h: `<h3>Farqi nimada?</h3><p>RIP qo'shnisining gapiga ishonadi. OSPF (Open Shortest Path First) da esa har bir router <b>butun tarmoq xaritasini</b> o'zi chizadi. Bu <b>kanal holati</b> (link-state) usuli.</p>
<h3>Uch bosqich</h3><ol><li>Router <b>Hello</b> xabari bilan qo'shnilarini topadi.</li><li>O'z ulanishlari haqida <b>LSA</b> varaqasini tarqatadi. Varaqalar hammaga yetadi va hammada bir xil xarita hosil bo'ladi.</li><li>Har bir router <b>Dijkstra</b> algoritmi bilan eng arzon yo'lni hisoblaydi.</li></ol>
<h3>Narx (cost)</h3><p>Har kanalning narxi bor: kanal qancha tez bo'lsa, narxi shuncha past. Yo'l narxi kanallar narxining yig'indisi. Shuning uchun uchta tez kanal (1+1+1=3) bitta sekin kanaldan (10) yaxshi.</p>
<h3>Hududlar</h3><p>Katta tarmoq hududlarga (area) bo'linadi. Markazda <b>Area 0</b> turadi, qolganlari unga ulanadi. Bir hududdagi uzilish boshqalarni qayta hisoblashga majburlamaydi.</p>
<h3>Himoya</h3><p>Begona router soxta varaqa tarqatmasligi uchun qo'shnilar kriptografik kalit bilan tekshiriladi, foydalanuvchi portlarida esa Hello o'chirib qo'yiladi (passive interface).</p>`,
        note: `Hello → LSA → bir xil xarita → Dijkstra → eng arzon yo'l.`,
        m: { k: 'order', d: 'OSPF ishini tartibi bilan bosing.', s: ['Hello bilan qo\'shnini topish', 'LSA varaqalarini tarqatish', 'Umumiy xaritani yig\'ish', 'Dijkstra bilan hisoblash', 'Eng arzon yo\'lni jadvalga yozish'] },
        q: [
          ['OSPF eng qisqa yo\'lni qaysi algoritm bilan topadi?', ['Pufakcha', 'Dijkstra', 'Sezar', 'Ikkilik qidiruv'], 1, 'U eng kam narxli yo\'lni topadi.'],
          ['Yo\'llar: A = 10, B = 1+1+1. OSPF qaysini tanlaydi?', ['A ni, qadam kam', 'Ikkalasini', 'B ni, narxi 3', 'Hech qaysini'], 2, 'Qadam emas, narx yig\'indisi muhim.'],
          ['LSA nima?', ['Router ulanishlari haqidagi varaqa', 'Eng arzon yo\'lni hisoblash usuli', 'Qo\'shni routerning paroli', 'Hududlar orasidagi kabel turi'], 0, 'Shu varaqalardan xarita yig\'iladi.'],
          ['OSPF da markaziy hudud qaysi?', ['Area 1', 'Area 100', 'Area Z', 'Area 0'], 3, 'Boshqa hududlar shunga ulanadi.'],
          ['Kanal tezroq bo\'lsa, narxi qanday bo\'ladi?', ['Yuqoriroq', 'Pastroq', 'O\'zgarmaydi', 'Manfiy'], 1, 'Arzon yo\'l tez yo\'l degani.']
        ] },
      { id: 'eigrp', t: 'EIGRP: zaxira yo\'l tayyor', b: 'y', min: 6, ic: '🛟', lead: 'Asosiy yo\'l uzilsa, o\'ylab o\'tirmaydi.',
        h: `<h3>Kim yaratgan?</h3><p>EIGRP ni Cisco ishlab chiqqan, keyin tavsifi ochiq e'lon qilingan (RFC 7868). U masofa-vektor oilasidan, lekin ancha aqlli: jadvalni har 30 soniyada emas, faqat <b>o'zgarish bo'lganda</b> yuboradi.</p>
<h3>Ikki rol</h3><ul><li><b>Successor</b>: eng yaxshi yo'ldagi qo'shni. Trafik shu orqali yuradi.</li><li><b>Feasible successor</b>: oldindan tekshirilgan zaxira qo'shni.</li></ul><p>Asosiy yo'l uzilsa, router darhol zaxiraga o'tadi va qayta hisoblamaydi. Zaxira bo'lmasagina qo'shnilardan so'raydi. Bu mantiq <b>DUAL</b> algoritmi deyiladi.</p>
<h3>Zaxira qachon xavfsiz?</h3><p>Paket aylanib qolmasligi (halqa) uchun qoida bor: qo'shnining manzilgacha masofasi sizning hozirgi eng yaxshi masofangizdan <b>kichik</b> bo'lishi kerak. Masalan, sizning masofangiz 100. Qo'shniniki 80 bo'lsa, u zaxira bo'ladi. 120 bo'lsa, bo'lmaydi: uning yo'li sizning ustingizdan o'tayotgan bo'lishi mumkin.</p>
<h3>Metrika</h3><p>Odatda yo'ldagi eng tor kanal tezligi (bandwidth) va kechikish (delay) hisobga olinadi.</p>`,
        note: `Successor asosiy, feasible successor zaxira. Zaxira sharti: qo'shni masofasi sizning eng yaxshi masofangizdan kichik.`,
        m: { k: 'sort', d: 'Sizning eng yaxshi masofangiz 100. Qaysi qo\'shni zaxira (feasible successor) bo\'la oladi?', c: ['Bo\'la oladi', 'Bo\'lolmaydi'], i: [['Qo\'shni masofasi 80', 0, '80 < 100.'], ['Qo\'shni masofasi 120', 1, '120 > 100, halqa xavfi bor.'], ['Qo\'shni masofasi 99', 0, '99 < 100.'], ['Qo\'shni masofasi 100', 1, 'Teng bo\'lsa ham mumkin emas, qat\'iy kichik bo\'lishi kerak.'], ['Qo\'shni masofasi 45', 0, '45 < 100.']] },
        q: [
          ['Feasible successor nima?', ['Eng tez ishlayotgan asosiy qo\'shni', 'Oldindan tekshirilgan zaxira qo\'shni', 'Tarmoqqa yangi ulangan router', 'Uzilgan yo\'l haqidagi xato xabari'], 1, 'Asosiy yo\'l uzilganda darhol ishga tushadi.'],
          ['EIGRP yangilanishni qachon yuboradi?', ['Har 30 soniyada', 'Har kuni', 'O\'zgarish bo\'lganda', 'Hech qachon'], 2, 'Shu tufayli kanal behuda band bo\'lmaydi.'],
          ['EIGRP hisoblash algoritmi qanday ataladi?', ['DUAL', 'AES', 'SHA', 'DORA'], 0, 'Diffusing Update Algorithm.'],
          ['Eng yaxshi masofangiz 50. Qaysi qo\'shni zaxira bo\'ladi?', ['Masofasi 50', 'Masofasi 70', 'Masofasi 60', 'Masofasi 40'], 3, 'Faqat 50 dan qat\'iy kichigi mos.'],
          ['Zaxira sharti nimaning oldini oladi?', ['Begona router ulanib olishining', 'Paketning halqada aylanib qolishining', 'Jadval juda ko\'payib ketishining', 'Kanal tezligi pasayib ketishining'], 1, 'Qo\'shni paketni sizga qaytarib yubormasligi kerak.']
        ] },
      { id: 'bgp', t: 'BGP: internetni birlashtirgan protokol', b: 'y', min: 7, ic: '🌍', lead: 'Internet bitta tarmoq emas, o\'n minglab tarmoqlar ittifoqi.',
        h: `<h3>Avtonom tizimlar</h3><p>Provayder, universitet yoki yirik kompaniya tarmog'i <b>avtonom tizim</b> (AS) deyiladi va o'z raqamiga ega. RIP, OSPF va EIGRP bitta AS ichida ishlaydi. AS lar orasida esa yagona til bor: <b>BGP</b> (Border Gateway Protocol).</p>
<h3>E'lon va yo'l</h3><p>Har AS qo'shnilariga e'lon qiladi: «Bu manzillar menda». Qo'shni e'longa o'z raqamini qo'shib, uzatadi. Natijada <b>AS_PATH</b> paydo bo'ladi: 64500 → 64501 → 64504. BGP tezlikni o'lchamaydi: u qisqaroq AS yo'liga va eng avvalo <b>kelishuvlarga</b> qaraydi, masalan qaysi provayder arzonroq. Qo'shnilar TCP ning 179-porti orqali gaplashadi.</p>
<h3>Bitta xato, butun dunyo</h3><p>2021-yil 4-oktabrda Facebook o'z manzillari haqidagi e'lonlarni sozlash xatosi tufayli olib tashladi. Facebook, Instagram va WhatsApp qariyb olti soat internetdan «yo'qoldi».</p>
<h3>BGP hijack va RPKI</h3><p>BGP dastlab ishonchga qurilgan: AS begona manzilni «meniki» desa, qo'shnilar ishonishi mumkin. Bu <b>BGP hijack</b>. Himoya: <b>RPKI</b>, manzillar egasini raqamli imzo bilan tasdiqlaydi. Imzosi mos kelmagan e'lon rad etiladi.</p>`,
        note: `Ichkarida OSPF, tashqarida BGP. BGP eng tez yo'lni emas, kelishuvga mos yo'lni tanlaydi.`,
        m: { k: 'match', d: 'Atamani ma\'nosi bilan juftlang.', p: [['AS', 'Bitta tashkilot boshqaradigan tarmoq'], ['AS_PATH', 'E\'lon o\'tgan tarmoqlar ro\'yxati'], ['179', 'BGP ishlatadigan TCP port'], ['BGP hijack', 'Begona manzilni o\'ziniki deb e\'lon qilish'], ['RPKI', 'Manzil egasini imzo bilan tasdiqlash']] },
        q: [
          ['BGP qayerda ishlatiladi?', ['Klaviaturada', 'Avtonom tizimlar orasida', 'Faqat uy Wi-Fi\'sida', 'SIM-kartada'], 1, 'U provayderlar va yirik tarmoqlarni bog\'laydi.'],
          ['AS_PATH nimani ko\'rsatadi?', ['Paket necha soniyada yetganini', 'Kanallarning umumiy tezligini', 'Manzil egasining imzosini', 'E\'lon qaysi tarmoqlardan o\'tganini'], 3, 'U halqalarni aniqlashga ham yordam beradi.'],
          ['BGP yo\'l tanlashda birinchi navbatda nimaga qaraydi?', ['Qoida va kelishuvlarga', 'Kabel rangiga', 'Ob-havoga', 'Kompyuter narxiga'], 0, 'Tezlikni BGP o\'lchamaydi.'],
          ['2021-yilda Facebook nega bir necha soat ochilmadi?', ['Parol unutilgan', 'Kompyuterlar o\'g\'irlangan', 'BGP e\'lonlari olib tashlangan', 'Domen sotilgan'], 2, 'Boshqa tarmoqlar unga yo\'lni bilmay qoldi.'],
          ['RPKI nimadan himoya qiladi?', ['Spamdan', 'BGP hijack dan', 'Batareya tugashidan', 'Zaif paroldan'], 1, 'E\'lon egasi imzo bilan tekshiriladi.']
        ] }
    ] },
    { id: 'hujum', ic: '⚔️', t: 'Hujum va himoya', d: 'Viruslar, DDoS, firewall va axloqiy xakerlar', c1: '#fecaca', c2: '#e5484d', l: [
      { id: 'virus', t: 'Zararli dasturlar', b: 'o', min: 6, ic: '🦠', lead: 'Har bir zararkunandaning o\'z odati bor.',
        h: `<h3>Turlari</h3><ul><li><b>Virus</b>: boshqa faylga yopishadi va fayl ochilganda ishlaydi.</li><li><b>Chuvalchang (worm)</b>: odam yordamisiz, tarmoq orqali o'zi tarqaladi.</li><li><b>Troyan</b>: foydali dastur niqobida keladi. O'zi ko'paymaydi.</li><li><b>Tovlamachi (ransomware)</b>: fayllarni shifrlab, pul talab qiladi.</li><li><b>Josus (spyware)</b>: parol va yozishmalarni yashirin yuborib turadi.</li></ul>
<h3>Qanday kiradi?</h3><p>Buzilgan («krek») o'yinlar, noma'lum .apk va .exe fayllar, emaildagi ilovalar, topib olingan fleshka. Fayl nomiga ham qarang: <code>rasm.jpg.exe</code> bu rasm emas, dastur.</p>
<h3>Himoya</h3><ul><li>Tizim va ilovalarni yangilang: yangilanish teshiklarni yopadi.</li><li>Dasturni rasmiy manbadan oling.</li><li>Zaxira nusxa: <b>3-2-1 qoidasi</b>. Uch nusxa, ikki xil qurilmada, bittasi boshqa joyda.</li></ul>
<h3>Kompyuter yuqdi deb o'ylasangiz</h3><p>Internetni uzing, parol kiritmang, ustozga yoki IT xodimga ayting. Tovlamachiga pul to'lash fayllar qaytishiga kafolat bermaydi.</p>`,
        note: `Zaxira nusxasi bor odamga tovlamachi dastur qo'rqinchli emas.`,
        m: { k: 'match', d: 'Zararli dasturni odati bilan juftlang.', p: [['Chuvalchang', 'Tarmoq orqali o\'zi tarqaladi'], ['Troyan', 'Foydali dastur niqobida keladi'], ['Tovlamachi', 'Fayllarni shifrlab, pul so\'raydi'], ['Josus', 'Yozgan narsangizni yashirin yuboradi'], ['Virus', 'Boshqa faylga yopishib oladi']] },
        q: [
          ['Fayllar ochilmayapti va ekranda pul talab qilinyapti. Bu nima?', ['Josus dastur', 'Tovlamachi dastur', 'Yangilanish', 'Reklama'], 1, 'Ransomware fayllarni shifrlaydi.'],
          ['«kitob.pdf.exe» fayli aslida nima?', ['Kitob', 'Rasm', 'Musiqa', 'Dastur'], 3, 'Oxirgi kengaytma hal qiladi: .exe.'],
          ['Yangilanish nima uchun muhim?', ['Ma\'lum bo\'lgan teshiklarni yopadi', 'Ekranni yorqin qiladi', 'Internetni tekin qiladi', 'Fayllarni o\'chiradi'], 0, 'Ko\'p hujumlar eski, yangilanmagan dasturlarga qilinadi.'],
          ['Sinfda egasiz fleshka topdingiz. Nima qilasiz?', ['Uy kompyuteriga ulayman', 'Maktab kompyuteriga ulayman', 'Ulamasdan ustozga topshiraman', 'Do\'stimga beraman'], 2, 'Hujumchilar fleshkani ataylab tashlab ketishi mumkin.'],
          ['3-2-1 qoidasidagi «1» nima?', ['Nusxa bir kunda bir marta olinadi', 'Bitta nusxa boshqa joyda turadi', 'Bitta nusxa parolsiz saqlanadi', 'Bitta kompyuter internetsiz ishlaydi'], 1, 'Yong\'in yoki virus hamma nusxani birdan yo\'q qilmasligi uchun.']
        ] },
      { id: 'ddos', t: 'DoS va DDoS hujumlari', b: 'y', min: 6, ic: '🌊', lead: 'Do\'konga mingta soxta xaridor kirsa, haqiqiysi eshikdan sig\'maydi.',
        h: `<h3>Farqi bitta harfda</h3><p><b>DoS</b> (Denial of Service) da hujum bitta manbadan keladi. Uni to'xtatish oson: o'sha manzil bloklanadi. <b>DDoS</b> da birinchi D «Distributed», ya'ni tarqalgan: minglab qurilma birdan so'rov yuboradi.</p>
<h3>Botnet</h3><p>Bu qurilmalar ko'pincha oddiy odamlarniki: zaif parolli kamera, router, virusli kompyuter. Ular birlashib <b>botnet</b> bo'ladi, egalari esa hech narsani sezmaydi. 2016-yildagi Mirai botneti zavod paroli o'zgartirilmagan kamera va routerlardan yig'ilgan edi.</p>
<h3>Uch xil hujum</h3><ul><li><b>Hajmiy</b>: internet kanalini to'ldiradi.</li><li><b>Protokol</b>: SYN flood kabi, server xotirasini band qiladi.</li><li><b>Ilova</b>: og'ir sahifani qayta-qayta so'raydi, oddiy mijozga juda o'xshaydi.</li></ul>
<h3>Himoya</h3><p><b>Rate limiting</b>: bitta manzildan soniyasiga cheklangan so'rov. <b>CDN</b>: trafik ko'p serverga taqsimlanadi. <b>Filtrlash markazi</b>: iflos trafik tozalanib, toza qismi serverga boradi.</p>
<h3>Qonun</h3><p>Hazil uchun qilingan DDoS ham jinoyat. O'zbekiston Jinoyat kodeksida axborot texnologiyalari sohasidagi jinoyatlar uchun alohida bob bor.</p>`,
        note: `Uyingizdagi kamera va routerning zavod parolini almashtiring: shunda ular botnetga qo'shilib qolmaydi.`,
        m: { k: 'sort', d: 'Bu DoS mi yoki DDoS mi?', c: ['DoS', 'DDoS'], i: [['Bitta kompyuterdan millionlab so\'rov', 0, 'Manba bitta.'], ['50 000 ta kamera birdan so\'rov yubordi', 1, 'Manba ko\'p.'], ['Bitta IP ni bloklash yetarli bo\'ldi', 0, 'Demak, bitta manba edi.'], ['Botnet ishlatildi', 1, 'Botnet ko\'p qurilmadan iborat.'], ['So\'rovlar 90 davlatdan keldi', 1, 'Tarqalgan hujum.']] },
        q: [
          ['DDoS dagi birinchi «D» nimani anglatadi?', ['Dangerous (xavfli)', 'Distributed (tarqalgan)', 'Digital (raqamli)', 'Double (ikki karra)'], 1, 'Hujum ko\'p manbadan keladi.'],
          ['Botnet nima?', ['Serverlarni hujumdan himoya qiladigan tarmoq', 'Telegram botlari joylashgan maxsus server', 'Egasi bilmagan holda boshqariladigan qurilmalar', 'Bir xonadagi kompyuterlarning simli tarmog\'i'], 2, 'Zaif himoyalangan qurilmalardan yig\'iladi.'],
          ['Rate limiting nima qiladi?', ['Bitta manbadan keladigan so\'rovlar sonini cheklaydi', 'Hamma foydalanuvchini saytdan chiqarib yuboradi', 'Trafikni bir necha serverga taqsimlab beradi', 'Serverdagi parollarni muntazam almashtiradi'], 0, 'Haddan tashqari faol manba to\'xtatiladi.'],
          ['DDoS dan nega bitta IP ni bloklash bilan qutulib bo\'lmaydi?', ['IP yo\'q', 'Bloklash taqiqlangan', 'Server o\'chgan', 'Manbalar minglab'], 3, 'Bittasi bloklansa, qolganlari davom etadi.'],
          ['Uydagi kamera botnetga tushmasligi uchun nima qilasiz?', ['Kamera nomini boshqa nomga o\'zgartiraman', 'Zavod parolini almashtirib, dasturini yangilayman', 'Kamerani faqat kunduzi yoqib qo\'yaman', 'Zavod parolini qoldirib, Wi-Fi nomini yashiraman'], 1, 'Botnetlar aynan standart parollarni sinaydi.']
        ] },
      { id: 'firewall', t: 'Firewall va VPN', b: 'y', min: 6, ic: '🧱', lead: 'Biri eshik qorovuli, ikkinchisi yopiq tunnel.',
        h: `<h3>Firewall qanday o'ylaydi?</h3><p>Firewall har bir paketni qoidalar ro'yxati bilan solishtiradi. Ro'yxat <b>yuqoridan pastga</b> o'qiladi va <b>birinchi mos kelgan</b> qoida ishlaydi. Oxirida odatda «qolgan hammasi taqiqlanadi» turadi.</p><p>Shuning uchun tartib muhim. «Hammaga ruxsat» birinchi tursa, pastdagi taqiqlar hech qachon ishlamaydi.</p>
<h3>Portlar</h3><p>Port xizmat eshigi: 443 https, 80 http, 53 DNS, 22 SSH (serverni boshqarish), 3389 masofaviy ish stoli. Yaxshi amaliyot: faqat kerakli eshikni ochish. Bu <b>eng kam ruxsat</b> tamoyili.</p>
<h3>VPN nima beradi?</h3><p>VPN qurilmangiz va VPN serveri orasida shifrlangan tunnel ochadi. Ochiq Wi-Fi egasi ichidagini ko'ra olmaydi. Xodimlar shu yo'l bilan ish tarmog'iga ulanadi.</p>
<h3>VPN nima bermaydi?</h3><p>U sizni ko'rinmas qilmaydi: endi trafikni VPN egasi ko'radi. Virusdan ham, fishingdan ham himoya qilmaydi. Tekin VPN ilovalarining bir qismi ma'lumotingizni sotib pul topadi.</p>`,
        note: `Firewall qoidalari yuqoridan pastga o'qiladi, birinchi mos kelgani ishlaydi.`,
        m: { k: 'match', d: 'Portni xizmati bilan juftlang.', p: [['443', 'https: himoyalangan sayt'], ['80', 'http: shifrlanmagan sayt'], ['53', 'DNS so\'rovi'], ['22', 'SSH: serverni boshqarish'], ['3389', 'Masofaviy ish stoli']] },
        q: [
          ['Firewall qaysi qoidani qo\'llaydi?', ['Ro\'yxatdagi oxirgisini', 'Eng qat\'iy taqiqni', 'Birinchi mos kelganini', 'Eng yangi qo\'shilganini'], 2, 'Shuning uchun tartib muhim.'],
          ['1-qoida: hammaga ruxsat. 2-qoida: 22-portni blokla. 22-portga paket keldi. Natija?', ['O\'tadi', 'Bloklanadi', 'Kutadi', 'Shifrlanadi'], 0, 'Birinchi qoida mos keldi, ikkinchisiga navbat yetmadi.'],
          ['https odatda qaysi portda ishlaydi?', ['22', '443', '53', '3389'], 1, '80 esa oddiy http uchun.'],
          ['VPN nimadan himoya qilmaydi?', ['Ochiq Wi-Fi egasining kuzatuvidan', 'Trafikni yo\'lda o\'qishdan', 'Ish tarmog\'iga ochiq ulanishdan', 'Fishing saytga parol yozishdan'], 3, 'Parolni o\'zingiz bersangiz, tunnel yordam bermaydi.'],
          ['«Eng kam ruxsat» tamoyili nima?', ['Hammaga ruxsat berib, keyin kuzatish', 'Faqat ish uchun zarur narsani ochish', 'Foydalanuvchilar sonini kamaytirish', 'Bitta portdan hammani o\'tkazish'], 1, 'Ochiq eshik qancha kam bo\'lsa, xavf shuncha kam.']
        ] },
      { id: 'xaker', t: 'Axloqiy xaker va CTF', b: 'y', min: 6, ic: '🎩', lead: 'Bir xil bilim, farqi ruxsatda.',
        h: `<h3>Shlyapa ranglari</h3><ul><li><b>Oq</b>: tizimni egasining yozma ruxsati bilan sinaydi va topganini unga aytadi.</li><li><b>Qora</b>: ruxsatsiz kiradi, zarar yetkazadi yoki o'g'irlaydi.</li><li><b>Kulrang</b>: yomon niyatsiz, lekin ruxsatsiz kiradi. Bu ham qonunbuzarlik.</li></ul>
<h3>Pentest bosqichlari</h3><p>Penetratsion test (pentest) kelishuvdan boshlanadi: nimani sinash mumkin, nimani mumkin emas. Keyin ma'lumot yig'iladi, zaif joylar qidiriladi, ular haqiqatan xavfli ekani tekshiriladi. Eng muhim natija <b>hisobot</b>: nima topildi va qanday tuzatiladi.</p>
<h3>CTF: qonuniy maydon</h3><p>CTF (Capture The Flag) musobaqasida maxsus tayyorlangan tizimdan yashirin matn, «bayroq» topiladi. Yo'nalishlar: kriptografiya, veb, tarmoq, raqamli kriminalistika. Bu yerda hech kimga zarar yetmaydi.</p>
<h3>Zaiflik topib qolsangiz</h3><p>Uni ishlatmang va tarqatmang. Sayt egasiga yozing yoki ustozingiz orqali xabar bering. Ko'p kompaniyalar bunday xabar uchun mukofot beradi: <b>bug bounty</b>.</p>
<h3>Nimadan boshlash kerak?</h3><p>Tarmoqlar, Linux, Python va ingliz tili. Keyin o'quv platformalari va CTF.</p>`,
        note: `Ruxsat yozma bo'lishi kerak. «Faqat ko'rmoqchi edim» degan bahona qonun oldida ish bermaydi.`,
        m: { k: 'order', d: 'Pentest bosqichlarini tartibi bilan bosing.', s: ['Yozma ruxsat va chegaralarni kelishish', 'Ma\'lumot yig\'ish', 'Zaif joylarni qidirish', 'Topilgan zaiflikni tekshirish', 'Hisobot va tuzatish tavsiyalari'] },
        q: [
          ['Oq shlyapali xakerni qora shlyapalidan nima ajratadi?', ['Kompyuter modeli', 'Egasining ruxsati', 'Yoshi', 'Dasturlash tili'], 1, 'Bilim bir xil bo\'lishi mumkin, ruxsat hal qiladi.'],
          ['CTF da nima topiladi?', ['Haqiqiy odamlar paroli', 'Bank kartalari', 'Yashirin matn: bayroq', 'Virus'], 2, 'Tizim musobaqa uchun maxsus tayyorlangan.'],
          ['Maktab saytida zaiflik ko\'rib qoldingiz. Nima qilasiz?', ['Ustozga yoki sayt egasiga xabar beraman', 'Isbot uchun bahoni bir marta o\'zgartirib ko\'raman', 'Do\'stlar guruhida qanday kirishni yozaman', 'Hech kimga aytmay, yana qidirishda davom etaman'], 0, 'Ishlatmasdan xabar berish to\'g\'ri yo\'l.'],
          ['Pentestning eng muhim natijasi nima?', ['Buzilgan sayt', 'O\'chirilgan fayllar', 'Mashhurlik', 'Hisobot va tavsiyalar'], 3, 'Maqsad tizimni kuchaytirish.'],
          ['Bug bounty nima?', ['Dasturda xato qilgani uchun jarima', 'Zaiflikni xabar qilgani uchun mukofot', 'Bepul antivirus dasturining nomi', 'CTF musobaqasidagi birinchi o\'rin'], 1, 'Kompaniya xabar uchun rahmat aytadi va to\'laydi.']
        ] }
    ] },
    { id: 'kripto', ic: '🔑', t: 'Kriptografiya', d: 'Shifr, kalit va xesh', c1: '#fde68a', c2: '#e8590c', l: [
      { id: 'shifr', t: 'Sezar shifridan AES gacha', b: 'o', min: 6, ic: '📜', lead: 'Ikki ming yil oldingi g\'oya bugun ham ishlaydi.',
        h: `<h3>Sezar shifri</h3><p>Rim sarkardasi Yuliy Sezar harflarni alifboda 3 qadam surib yozgan: A → D, B → E. Surish soni <b>kalit</b> deyiladi. Kalit 3 bo'lsa, <code>SALOM</code> → <code>VDORP</code>.</p>
<h3>Nega u zaif?</h3><p>Lotin alifbosida 26 harf bor, demak foydali kalit atigi 25 ta. Hammasini sinab chiqish bir daqiqalik ish. Bu <b>to'liq saralash</b> (brute force) deyiladi. Bundan tashqari, ko'p uchraydigan harf shifrda ham ko'p uchraydi va kalitni oshkor qiladi.</p>
<h3>AES</h3><p>Bugun fayllar, Wi-Fi va saytlar ko'pincha <b>AES</b> bilan shifrlanadi. Uning kaliti kamida 128 bit: variantlar soni 39 xonali son. Dunyodagi hamma kompyuterlar birga ishlasa ham, sinab tugatishga koinotning yoshi yetmaydi.</p>
<h3>Kalit muammosi</h3><p>Sezar ham, AES ham <b>simmetrik</b>: qulflash va ochish uchun bitta kalit ishlatiladi. Unda savol tug'iladi: kalitni do'stingizga qanday xavfsiz yetkazasiz? Javobi keyingi darsda.</p>`,
        note: `Yaxshi shifrda algoritm sir emas, faqat kalit sir.`,
        m: { k: 'match', d: 'Kalit 3. So\'zni shifri bilan juftlang.', p: [['KOD', 'NRG'], ['SIR', 'VLU'], ['BIT', 'ELW'], ['FAYL', 'IDBO']] },
        q: [
          ['Kalit 1 bo\'lsa, «AB» qanday shifrlanadi?', ['ZA', 'BC', 'AB', 'CD'], 1, 'Har harf bir qadam oldinga suriladi.'],
          ['Sezar shifri nega zaif?', ['Juda uzun', 'Lotincha', 'Kalitlar soni juda kam', 'Kompyuterda ishlamaydi'], 2, 'Atigi 25 ta foydali kalit bor.'],
          ['Simmetrik shifrlash nima?', ['Bitta kalit bilan qulflanadi va ochiladi', 'Ochiq kalit bilan qulflanadi, yopiq bilan ochiladi', 'Kalitsiz, faqat algoritm bilan bajariladi', 'Matn ikki marta teskari qilib yoziladi'], 0, 'AES ham simmetrik.'],
          ['Hamma kalitni birma-bir sinash nima deyiladi?', ['Kesh', 'Spam', 'Handover', 'Brute force'], 3, 'To\'liq saralash hujumi.'],
          ['Yaxshi shifrda nima sir saqlanadi?', ['Algoritm nomi', 'Kalit', 'Kompyuter modeli', 'Xabar uzunligi'], 1, 'AES algoritmi hammaga ochiq, kalit esa yo\'q.']
        ] },
      { id: 'kalit', t: 'Ochiq va yopiq kalit', b: 'y', min: 6, ic: '🗝️', lead: 'Qulfni hammaga tarqating, kalitni o\'zingizda qoldiring.',
        h: `<h3>Ikki kalitli g'oya</h3><p>Har kimda juft kalit bo'ladi. <b>Ochiq kalit</b> hammaga beriladi, <b>yopiq kalit</b> hech qachon berilmaydi. Ochiq kalit bilan yopilgan xabarni faqat yopiq kalit ochadi. Bu ochiq qulfga o'xshaydi: uni har kim yopa oladi, ochish esa faqat egasining qo'lida.</p>
<h3>Aziza Bobirga yozadi</h3><p>Aziza <b>Bobirning ochiq</b> kaliti bilan shifrlaydi. Bobir <b>o'zining yopiq</b> kaliti bilan ochadi. Yo'lda ushlab olgan odam hech narsa o'qiy olmaydi.</p>
<h3>Raqamli imzo: teskari yo'nalish</h3><p>Bobir hujjatni <b>o'zining yopiq</b> kaliti bilan imzolaydi. Har kim <b>Bobirning ochiq</b> kaliti bilan tekshiradi. Hujjat bitta harfga o'zgarsa ham, imzo mos kelmaydi. O'zbekistondagi ERI (elektron raqamli imzo) shu g'oyaga asoslangan.</p>
<h3>https da qanday?</h3><p>Asimmetrik usul sekin. Shuning uchun brauzer va sayt avval ochiq kalitlar yordamida umumiy maxfiy kalitni kelishadi, keyin tezkor AES ga o'tadi. Saytning ochiq kaliti haqiqiyligini <b>sertifikat</b> tasdiqlaydi.</p>`,
        note: `Shifrlash: oluvchining ochiq kaliti. Imzo: o'zimning yopiq kalitim.`,
        m: { k: 'match', d: 'Ishni kerakli kalit bilan juftlang.', p: [['Bobirga maxfiy xat yozish', 'Bobirning ochiq kaliti'], ['Bobir xatni o\'qishi', 'Bobirning yopiq kaliti'], ['Aziza hujjatga imzo qo\'yishi', 'Azizaning yopiq kaliti'], ['Aziza imzosini tekshirish', 'Azizaning ochiq kaliti']] },
        q: [
          ['Bobirga shifrlangan xat yozish uchun qaysi kalit kerak?', ['Bobirning yopiq kaliti', 'Bobirning ochiq kaliti', 'O\'zimning yopiq kalitim', 'Wi-Fi paroli'], 1, 'Uni faqat Bobirning yopiq kaliti ochadi.'],
          ['Yopiq kalitni kimga berish mumkin?', ['Do\'stlarga', 'Sayt adminiga', 'Bankka', 'Hech kimga'], 3, 'Yopiq kalit faqat egasida turadi.'],
          ['Raqamli imzo nimani isbotlaydi?', ['Muallif va hujjat o\'zgarmaganini', 'Hujjatni begona o\'qiy olmasligini', 'Hujjat qog\'ozda ham borligini', 'Hujjat internetdan olinganini'], 0, 'Bitta harf o\'zgarsa ham imzo buziladi.'],
          ['https nega ikkala usulni ham ishlatadi?', ['Bittasi rasm uchun, ikkinchisi matn shifrlash uchun', 'Bittasi buzilsa, ikkinchisi avtomatik ishga tushishi uchun', 'Asimmetrik kalit kelishish uchun, simmetrik tezlik uchun', 'Eski va yangi brauzerlar bir xil ishlashi uchun'], 2, 'Har birining kuchli tomoni olinadi.'],
          ['Sayt sertifikati nima uchun kerak?', ['Sayt sahifalari tezroq yuklanishini ta\'minlashga', 'Ochiq kalit aynan shu saytniki ekanini tasdiqlashga', 'Saytda firibgarlik yo\'qligini kafolatlashga', 'Foydalanuvchining parolini saqlab turishga'], 1, 'Busiz firibgar o\'z kalitini tiqishtirishi mumkin edi.']
        ] },
      { id: 'xesh', t: 'Xesh: parol saytda qanday saqlanadi?', b: 'y', min: 7, ic: '🧬', lead: 'Yaxshi sayt parolingizni o\'zi ham bilmaydi.', lab: 'xesh',
        h: `<h3>Raqamli barmoq izi</h3><p><b>Xesh-funksiya</b> istalgan matndan doim bir xil uzunlikdagi kod chiqaradi. SHA-256 natijasi har doim 64 ta o'n oltilik belgi: bitta harf bersangiz ham, butun kitob bersangiz ham.</p>
<h3>Uch xossasi</h3><ul><li><b>Bir xil kirish, bir xil natija.</b></li><li><b>Kichik o'zgarish, butunlay boshqa natija.</b></li><li><b>Orqaga yo'l yo'q</b>: koddan matnni hisoblab bo'lmaydi.</li></ul><p>Shifrlashdan farqi shunda: shifr kalit bilan ochiladi, xesh esa ochilmaydi.</p>
<h3>Parol va xesh</h3><p>Sayt parolning o'zini emas, xeshini saqlaydi. Kirganingizda yozgan parolingiz qaytadan xeshlanadi va solishtiriladi. Sayt parolingizni eslatib yuborsa («Parolingiz: olma2012»), demak uni ochiq saqlayapti. Bunday saytda parolni almashtiring.</p>
<h3>Tuz (salt)</h3><p>Ikki kishining paroli bir xil bo'lsa, xeshi ham bir xil chiqadi. Hujumchilar mashhur parollarning tayyor xesh jadvalini tuzib qo'yishgan. Shuning uchun har bir parolga tasodifiy matn, <b>tuz</b> qo'shiladi. Endi bir xil parollar ham har xil ko'rinadi. Parol uchun atayin sekin funksiyalar ishlatiladi: bcrypt, Argon2.</p>`,
        note: `ProStudent ham parollarni bcrypt bilan xeshlaydi. Shu sabab ustoz eski parolingizni ko'ra olmaydi, faqat yangisini beradi.`,
        m: { k: 'sort', d: 'Gap shifrlash haqidami yoki xesh haqidami?', c: ['Shifrlash', 'Xesh'], i: [['Kalit bilan qayta ochiladi', 0, 'Shifrning maqsadi keyin o\'qish.'], ['Orqaga qaytarib bo\'lmaydi', 1, 'Xesh bir tomonlama.'], ['Natija uzunligi doim bir xil', 1, 'SHA-256: 64 belgi.'], ['Maxfiy xat yuborish', 0, 'Oluvchi uni o\'qishi kerak.'], ['Fayl o\'zgarmaganini tekshirish', 1, 'Barmoq izlari solishtiriladi.'], ['AES', 0, 'AES simmetrik shifr.']] },
        q: [
          ['Xeshdan asl matnni hisoblab chiqarsa bo\'ladimi?', ['Ha, kalit bilan', 'Yo\'q, u bir tomonlama', 'Ha, brauzerda', 'Faqat adminlar'], 1, 'Faqat taxmin qilib, natijani solishtirish mumkin.'],
          ['SHA-256 natijasi necha belgi (o\'n oltilik)?', ['16', '32', 'Matnga bog\'liq', '64'], 3, '256 bit = 64 ta o\'n oltilik belgi.'],
          ['Tuz (salt) nima uchun qo\'shiladi?', ['Bir xil parollar xeshi har xil chiqishi uchun', 'Parol uzunroq bo\'lib, eslab qolish osonlashishi uchun', 'Xeshni keyin parolga qaytarish mumkin bo\'lishi uchun', 'Sayt parolni tezroq tekshirishi uchun'], 0, 'Tayyor jadvallar foydasiz bo\'lib qoladi.'],
          ['Sayt emailingizga eski parolingizni yubordi. Bu nimani bildiradi?', ['Sayt parolni xeshlab saqlaydi', 'Sayt parolni kuchli shifrlagan', 'Sayt parolni ochiq saqlaydi', 'Emailingiz buzib kirilgan'], 2, 'Xeshdan parolni tiklab bo\'lmaydi, demak ochiq turgan.'],
          ['Matnda bitta harf o\'zgardi. Xesh qanday o\'zgaradi?', ['O\'zgarmaydi', 'Butunlay boshqacha bo\'ladi', 'Bitta belgisi o\'zgaradi', 'Uzayadi'], 1, 'Bu «ko\'chki effekti» deyiladi.']
        ] }
    ] }
  ],
  /* Lug'at: [atama, izoh, dars id] */
  terms: [
    ['2FA', 'Ikki bosqichli himoya: parol va yana bir xil bo\'lmagan isbot', 'ikki'], ['AES', 'Bugungi asosiy simmetrik shifr', 'shifr'], ['ARP', 'IP bo\'yicha MAC manzilni topadigan protokol', 'ip'], ['AS', 'Bitta tashkilot boshqaradigan katta tarmoq', 'bgp'], ['BGP', 'Internetdagi yirik tarmoqlarni bog\'laydigan protokol', 'bgp'], ['Botnet', 'Hujumchi masofadan boshqaradigan qurilmalar to\'dasi', 'ddos'], ['Brute force', 'Hamma variantni birma-bir sinash', 'shifr'], ['CGNAT', 'Provayderning o\'zidagi umumiy NAT', 'nat'], ['CTF', '«Bayroq» topiladigan kiberxavfsizlik musobaqasi', 'xaker'], ['CVV', 'Kartaning internet to\'lovi uchun 3 raqamli kodi', 'karta'], ['DDoS', 'Ko\'p qurilmadan birdan so\'rov yuborib, serverni ishdan chiqarish', 'ddos'], ['Deepfake', 'Sun\'iy intellekt yaratgan soxta video yoki ovoz', 'deepfake'], ['DHCP', 'Qurilmalarga IP manzilni avtomatik beradigan xizmat', 'dhcp'], ['DNS', 'Sayt nomini IP manzilga o\'giradigan tizim', 'dns'], ['Domen', 'Saytning nomi, masalan prostudent.uz', 'fishing'], ['EIGRP', 'Zaxira yo\'lni oldindan tayyorlaydigan marshrutlash protokoli', 'eigrp'], ['eSIM', 'Telefonga o\'rnatilgan, profili yuklab olinadigan SIM', 'sim'], ['Firewall', 'Paketlarni qoidalar bo\'yicha o\'tkazadigan yoki to\'sadigan himoya', 'firewall'], ['Fishing', 'Soxta sahifa yoki xabar bilan ma\'lumot o\'g\'irlash', 'fishing'], ['Handover', 'Suhbatni uzmay boshqa minoraga o\'tkazish', 'uyali'], ['IMSI', 'Abonentning xalqaro raqami', 'sim'], ['IP', 'Tarmoqdagi manzil', 'ip'], ['Kiberbulling', 'Internetda qayta-qayta ranjitish', 'bulling'], ['MAC', 'Tarmoq kartasining manzili', 'ip'], ['NAT', 'Ichki manzillarni bitta tashqi manzilga almashtirish', 'nat'], ['OSPF', 'Butun xaritani bilib, eng arzon yo\'lni topadigan protokol', 'ospf'], ['Pentest', 'Tizimni ruxsat bilan sinash', 'xaker'], ['Port', 'Kompyuterdagi xizmatning «eshik raqami»', 'firewall'], ['Ransomware', 'Fayllarni shifrlab, pul so\'raydigan dastur', 'virus'], ['RIP', 'Qadamlar soniga qaraydigan sodda protokol', 'rip'], ['RPKI', 'BGP e\'lonini imzo bilan tasdiqlash', 'bgp'], ['Salt', 'Xeshlashdan oldin parolga qo\'shiladigan tasodifiy matn', 'xesh'], ['SIM-svop', 'Telefon raqamini boshqa kartaga ko\'chirib o\'g\'irlash', 'sim'], ['TCP', 'Yetkazishni kafolatlaydigan protokol', 'tcp'], ['Troyan', 'Foydali dastur niqobidagi zararli dastur', 'virus'], ['UDP', 'Tez, lekin kafolatsiz protokol', 'tcp'], ['VPN', 'Shifrlangan tunnel', 'firewall'], ['Xesh', 'Ma\'lumotning qaytmas raqamli barmoq izi', 'xesh']
  ]
};
