# ZIS ProStudent

1–11-sinf o'quvchilari uchun dasturlash to'garagi platformasi: **nazariya → test → amaliyot**. Har bir o'quvchi o'z login va paroli bilan kiradi. Admin (o'qituvchi) sinflar va o'quvchilarni boshqaradi.

- **Sayt (frontend):** oddiy HTML/CSS/JS fayllar. GitHub Pages yoki o'z saytingizda ishlaydi.
- **Backend:** Supabase (bepul PostgreSQL). Server ijaraga olish shart emas. Hamma mantiq `supabase/schema.sql` faylida.

## Imkoniyatlar

**Informatika (fan darslari)** — o'qituvchining taqvim-mavzu rejasi asosida:
- 2–8-sinflar: 374 ta dars (2, 3, 4-sinf 34 soatdan; 5, 6, 7, 8-sinf 68 soatdan), 849 ta test savoli.
- Har bir dars: nazariya, "Esda tuting", kod misollari, test va rejadagi **uyga vazifa**.
- **"Sinfda ko'rsatish"**: darsni proyektorga katta shriftda, to'liq ekranda chiqarish.
- O'quvchi faqat o'z sinfi dasturini ko'radi. O'qituvchi hamma sinflarni ko'radi.

**Informatika ichidagi bo'limlar** (Informatika sahifasi tepasidagi yorliqlar, `#informatika-…`):
- **Elektron doska** (`doska`): qalam, marker, o'chirg'ich, shakllar, jadval, matn, lazer, parda, sahifalar, PNG. Doskalar serverga emas, shu brauzerga saqlanadi (12 tagacha).
- **Informatika asboblari** (`asboblar`): Sanoq sistemalari, Mantiq elementlari, Formula jadvali, Fayl hajmi, Kod izi (Python kodini qadamlab bajarish, internetsiz ishlaydi, faqat asosiy buyruqlar).
- **Amaliy ishlar** (`amaliy`, 19 ta) va **Boshqotirmalar** (`boshqotirma`, 17 ta): 5–11-sinf, har birida 3 bosqich va yulduzlar.
- **Jamoaviy o'yinlar** (`jamoa`): Arqon tortish, Raketa poygasi, Sirli sandiqlar, Bilim blitsi. Bitta ekranda 2–4 jamoa (arqonda 2 ta), savollar tanlangan darslardan olinadi.
- **Testlar** (`testlar`): bir nechta darsdan aralash test. XP berilmaydi va javoblar jurnaliga yozilmaydi.
- **Ish varaqlari** (`varaqlar`, faqat o'qituvchi va admin): variantlar va javoblar kaliti bilan chop etish.
- Kod: `assets/js/inflab.js` (yo'naltirish, test, varaq), `doska.js`, `asbob.js`, `jamoa.js`, `content/amaliy.js`, `content/boshqotirma.js`, `assets/css/inflab.css`. Bazaga o'zgartirish kerak emas.

**Dasturlash** (to'garaklar uchun): 1–11-daraja, 33 dars, kod avtomatik tekshiriladi, robot o'yini, sertifikat.

**Robototexnika** (`#robototexnika`): 1–11-sinf ish rejasi (haftasiga 1 soat, 374 dars), CSTA 2026, ISTE, NGSS, UK D&T, Cambridge, WRO 2026 va FLL asosida. Interaktiv laboratoriya: Robot yo'li, Sensor yoki aktuator, Tishli uzatma, LED va Om qonuni, Chiziq kuzatuvchi (P/PD). Katta ekranda chap va o'ng tomonda uzun robotlar, telefonda pastki burchakda robot tugmasi. Ma'lumot: `content/robo-reja.js`.

**Savodxonlik** (`#savodxonlik`): kompyuter savodxonligi bo'yicha 10 ta interaktiv amaliyot, har birida 3 bosqich va yulduzlar. Kompyuter yig'ish (ona plataga qismlarni o'rnatish), Portlarga ulash, Tezkor tugmalar, Kuchli parol (parol laboratoriyasi bilan), Firibgar bilan chat, To'g'ri yoki noto'g'ri, Tarmoq xonasi (switch, router, firewall), Morze alifbosi, Ranglar laboratoriyasi (RGB va HEX), kichiklar uchun Shakllarni joylashtir. Kod: `assets/js/savod.js` (O'yinlar dvigatelida ishlaydi).

**Cyber bilim** (`#cyber`): 6 modul, 28 dars. Har darsda matn, mashq (juftlash, tartiblash yoki ajratish) va 5 savolli test. 8 ta o'yin (3 bosqichdan): Sir qutisi, Fishing detektivi, Shifr ustasi, Paket yo'li, Server mudofaasi, NAT daftari, Firewall qo'riqchisi, Mini CTF. Lug'at: `#cyber-lugat`. Savollar Jonli viktorinada ham tayyor to'plam bo'lib turadi. Kod: `assets/js/cyber.js`, matn va savollar: `content/cyber.js`, uslub: `assets/css/cyber.css`. Bazaga o'zgartirish kerak emas.

**Tez yozish** (`#tezyozish`): 10 barmoq bilan yozish, 24 dars: asosiy, yuqori va pastki qator, o'zbekcha matn (o', g', sh, ch), katta harflar, raqamlar va 1 daqiqalik sinov. Ekrandagi klaviatura har bir barmoq zonasini rangda ko'rsatadi. Tezlik (so'z/daqiqa), aniqlik, yulduz va XP. Kod: `assets/js/typing.js`.

**Jonli viktorina** (`#viktorina`): boshlovchi PIN va QR kod ko'rsatadi, o'quvchilar telefon yoki kompyuterdan kiradi. O'quvchi o'z qahramonini yig'adi (14 qahramon, rang, yuz, bosh kiyim, ko'zoynak, kiyim, buyum), reaksiyalar, ketma-ket to'g'ri javob bonusi, yordamlar (50/50, x2, qalqon), 2–4 jamoa, reyting va shohsupa. Sozlamalar oynasi: musiqa, kontrast, cheksiz vaqt, qulflash, aralashtirish, avtomatik o'tish. Yakunda boshlovchiga savollar bo'yicha hisobot, o'quvchiga o'z xatolari. Kod: `assets/js/arena.js` (o'yin), `assets/js/live.js` (tahrirlovchi), baza: `supabase/v15_viktorina.sql`.

Materiallar va Topshiriqlar bo'limlari olib tashlangan (2026-dekabr). Bazadagi eski yozuvlar o'chirilmagan.

**Admin panel**:
- **Sinflar**: nomi, sinf dasturi (1–11), kurslar (Informatika, Dasturlash). Tahrirlash va o'chirish.
- **To'garaklar**: istalgan sinfdan o'quvchi qo'shish (qidiruv va sinf filtri bilan), chiqarish, jadval/izoh.
- **O'quvchilar**: bittadan yoki ro'yxat bilan qo'shish, login-parol avtomatik, login kartochkalari. "Tanlash" orqali bir nechta o'quvchini boshqa sinfga ko'chirish, to'garakka qo'shish yoki parolini yangilash.
- Rasm, **emoji** va stikerlar. Kahoot uslubidagi **emoji-avatar**: rangli fonda katta emoji.

**Kod muharriri (VS Code uslubida)**:
- Dark+ ranglari. HTML ichidagi `<style>` va `<script>` ham rangli. Qavslar chuqurligiga qarab sariq, pushti va ko'k rangda.
- Teg, qavs va qo'shtirnoqlar avtomatik yopiladi.
- **Emmet**: `ul>li*3` + Tab, `div.card` + Tab, `!` + Tab (to'liq HTML shablon).
- Kod tavsiyalari: HTML teglar va atributlar, CSS xususiyatlari va qiymatlari, JS so'zlari (↑ ↓ Enter).
- **Ctrl+/** — izoh, **Ctrl+Enter** — ishga tushirish, joriy qator ajratib ko'rsatiladi.

## Xavfsizlik

- Parollar **bcrypt** bilan shifrlanadi. Admin ham eski parolni ko'ra olmaydi, faqat yangisini beradi. Shuning uchun parol yaratilganda yoki yangilanganda kartochkani darhol chop eting.
- Bitta loginga 10 daqiqada 10 tadan ortiq noto'g'ri urinish bloklanadi.
- Jadvallar tashqaridan ko'rinmaydi. Sayt faqat `km_*` funksiyalarini chaqiradi, har bir funksiya sessiya va rolni tekshiradi.
- `config.js` dagi *publishable* kalit ochiq bo'lishi mumkin. **`service_role` yoki `secret` kalitni hech qachon saytga yozmang.**
- XP va dars sonini o'quvchining brauzeri hisoblaydi. Dasturlashni chuqur biladigan o'quvchi uni konsol orqali o'zgartirishi mumkin. To'garak uchun bu yetarli, rasmiy baho uchun esa yo'q.

## O'rnatish (taxminan 10 daqiqa)

### 1. Supabase loyihasi
1. [supabase.com](https://supabase.com) da ro'yxatdan o'ting → **New project**. Region: **Frankfurt (eu-central-1)**, O'zbekistonga eng yaqini.
2. Chap menyu: **SQL Editor → New query**. `supabase/schema.sql` faylini to'liq nusxa ko'chirib joylashtiring → **Run**. "Success" chiqishi kerak.
3. **Project Settings → API Keys** (yoki **Data API**): **Project URL** va **Publishable key** ni nusxa oling. Eski loyihalarda bu kalit "anon public" deb ataladi.

### 2. Saytni ulash
`assets/js/config.js` faylini oching va ikkala qiymatni yozing:

```js
KM.config = {
  supabaseUrl: 'https://abcdefgh.supabase.co',
  supabaseKey: 'sb_publishable_...',
  schoolName: 'ZIS ProStudent'
};
```

### 3. Joylash
- **GitHub Pages:** repozitoriyga yuklang → **Settings → Pages → Branch: `main` / root** → Save. Manzil: `https://<login>.github.io/kod-maktab/`
- **O'z saytingiz:** `kod-maktab` papkasini hostingga yuklang. Masalan: `xojimurodbektemirov.uz/prostudent/`

### 4. Birinchi kirish
Saytni oching. Birinchi marta **"Admin yaratish"** oynasi chiqadi: ismingiz, login va parol (kamida 8 belgi). Admin bitta marta yaratiladi, keyin bu oyna boshqa chiqmaydi.

Keyin: **Admin panel → Yangi sinf → O'quvchi qo'shish → Login kartochkalari → Chop etish.**

> Supabase'ning bepul loyihasi 7 kun hech kim kirmasa "uxlab qoladi" (masalan yozgi ta'tilda). Bunda Supabase panelida **Restore** tugmasini bosing, ma'lumotlar o'chmaydi.

## Bazani yangilash
Avvalgi versiyadan yangilayotgan bo'lsangiz: Supabase → **SQL Editor** → `supabase/schema.sql` ni yana to'liq joylashtirib **Run** bosing. Fayl qayta ishga tushirishga mo'ljallangan: mavjud o'quvchilar, parollar va progress o'chmaydi, faqat yangi jadvallar (to'garaklar, materiallar, fayllar) qo'shiladi.

**Natijalar himoyasi (v20):** `supabase/v20_himoya.sql` saqlashda eski va yangi natijani birlashtiradi (bo'sh brauzer to'la natijani o'chira olmaydi) hamda yo'qolgan darslarni `km.completions` va javoblar jurnalidan qaytaradi. O'zgartirishdan oldingi holat `km.progress_backup` jadvalida saqlanadi. Fayl oxirida kimga nima qaytgani chiqadi.

**Ustozlar ham o'rganadi (v21):** `supabase/v21_ustozlar.sql` ustozga ham kunlik mukofot (XP, ketma-ketlik, jon) va do'konni ochadi. Ustozlar natijasini faqat bosh admin ko'radi (`#admin-ustozlar`, `km_admin_teachers`). Guruh biriktirilmagan ustoz o'quvchilar ma'lumotini ko'rmaydi va guruh yaratmaydi.

**Ustozlarga oson parol (v22):** `supabase/v22_oson_parol.sql` ustozlarga "olma482" ko'rinishidagi parol beradi va tizim avval yaratgan qiyin parollarni bir marta almashtiradi. O'quvchi va admin parollari o'zgarmaydi.

## Yangi sinf rejasini qo'shish (7–11-sinflar)
1. Rejani `content/informatika/plans/07-sinf.xlsx` nomi bilan qo'ying. Ustunlar avvalgi rejalardagi kabi: dars raqami, mavzu, uyga vazifa.
2. Nazariya va testlarni `content/informatika/text/07.txt` ga yozing (format fayl boshida tushuntirilgan, 05.txt dan namuna oling).
3. `python3 tools/build_informatika.py` ni ishga tushiring: `content/informatika/sinf-07.js` yaratiladi.
4. `index.html` ga `<script src="content/informatika/sinf-07.js"></script>` qatorini qo'shing.

## Demo rejim
`config.js` bo'sh bo'lsa, sayt **demo rejimda** ishlaydi: hamma narsa shu brauzerda saqlanadi, namuna sinflar va o'quvchilar bor. Namuna hisoblar kirish sahifasida ko'rsatiladi (`ustoz / ustoz2026`, `aziza.rahimova / olma-2026`). Bu rejim faqat sinab ko'rish uchun.

## Kompyuterda ochish
VS Code'da **Live Server** kengaytmasi bilan `index.html` ni oching.

## Yangi dars qo'shish
Har bir sinf alohida faylda: `content/sinf-01.js` … `content/sinf-11.js`. Darsni shu fayldagi `lessons` ro'yxatiga qo'shing:

```js
{
  t: `Dars nomi`, min: 20,
  key: `Asosiy fikr bir gapda`,
  theory: `<p>Nazariya...</p>` + KM.x(`<h1>Misol</h1>`),        // KM.x(kod, 'html' | 'css' | 'js')
  quiz: [
    [`Savol?`, [`A`, `B`, `C`], 1, `Nega B to'g'ri`]              // 1 = to'g'ri javob indeksi (0 dan)
  ],
  prac: {
    task: `Vazifa matni`,
    tabs: ['html', 'css'], open: 'css',
    html: `boshlang'ich kod`, css: ``, js: ``,
    tests: [
      [`Talab matni`, () => !!document.querySelector('h2')]       // o'quvchi sahifasi ichida bajariladi
    ],
    hint: `Maslahat`,
    sol: { html: `yechim` }
  }
}
```

Robot darsi uchun: `prac: { type: 'robot', task: '...', map: ['S..#', '...G'], best: 3 }`. Belgilar: `S` start, `G` bayroq, `*` tanga, `#` devor, `.` yo'l.

## Tuzilma

```
index.html             asosiy sahifa
supabase/schema.sql    backend: jadvallar, login, admin funksiyalari
assets/js/config.js    Supabase manzili va kaliti
assets/js/api.js       server bilan aloqa (+ demo rejim)
assets/js/store.js     progress: brauzer + server sinxronizatsiyasi
assets/js/jurnal.js    javoblar jurnali: har bir test javobi va kod tekshiruvi (docs/JURNAL.md)
assets/js/admin.js     admin panel
assets/js/staff.js     o'qituvchilar, sozlamalar (Telegram, zaxira), davomat, hisobot, ota-ona kabineti, sertifikatni tekshirish
assets/js/teachers.js  Ustozlar natijasi (faqat bosh admin)
assets/js/savod.js     Savodxonlik amaliyotlari
assets/js/typing.js    Tez yozish darslari
assets/js/inflab.js    Informatika ichidagi bo'limlar (+ doska.js, asbob.js, jamoa.js)
content/amaliy.js, content/boshqotirma.js  5–11-sinf amaliy ishlari va boshqotirmalari
assets/js/live.js      jonli viktorina: bosh sahifa va tahrirlovchi (rasmli, bir nechta javobli, to'g'ri/noto'g'ri savollar)
assets/js/heroes.js    viktorina qahramonlari (SVG)
assets/js/python.js    Python brauzerda (Pyodide), py-worker.js alohida oqimda ishlatadi
assets/js/vendor/      qrcode.js (MIT, Kazuhiko Arase)
sw.js, manifest.webmanifest  oflayn rejim va telefonga o'rnatish (PWA)
.github/workflows/keepalive.yml  Supabase'ni har kuni "uyg'otadi"
assets/js/stickers.js  rasm, stikerlar, stiker tahrirlovchi
assets/js/app.js       kirish, sahifalar, router
assets/js/editor.js    kod muharriri
assets/js/runner.js    kodni xavfsiz iframe'da ishga tushirish va testlar
assets/js/robot.js     robot o'yini
assets/css/app.css     dizayn (yorug' va qorong'i rejim)
content/sinf-XX.js     dasturlash darslari
content/informatika/   informatika: plans/ (xlsx rejalar), text/ (nazariya), sinf-XX.js (tayyor)
tools/build_informatika.py  rejalar + nazariyadan darslarni yig'adi
```

## Platformani kuchaytirish (v5)

- **Fayllar Supabase Storage'da** (25 MB gacha). Storage sozlanmagan bo'lsa, 4 MB gacha fayllar avvalgidek bazaga yoziladi.
- **O'qituvchilar**: bosh admin "O'qituvchilar" bo'limida qo'shadi va sinflarni biriktiradi. O'qituvchi faqat o'z guruhlarini ko'radi.
- **Davomat** (guruh sahifasi → Davomat), **Hisobot** (admin panel → Hisobot), **Jurnal** Excel'ga.
- **Ota-ona havolasi**: o'quvchi sahifasida yaratiladi, ota-ona kirishsiz baho va davomatni ko'radi.
- **Sertifikat** haqiqiylik kodi va QR bilan; `#tekshirish-KOD` sahifasida tekshiriladi.
- **Telegram**: Sozlamalar → bot token → guruhlarni topish.
- **Zaxira**: Sozlamalar → zaxira nusxani yuklab olish / tiklash.
- **Python** brauzerda: Kod maydoni → Python maydoni, Informatika darslaridagi Python misollarida "Sinab ko'rish".
- **Oflayn rejim**: sayt bir marta ochilgandan keyin internet sust bo'lsa ham darslar ochiladi; telefonga ilova sifatida o'rnatiladi.
- **Jonli viktorina** Supabase Realtime orqali darhol yangilanadi.
