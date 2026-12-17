/* Robototexnika: 1–11-sinf ish rejasi. Haftasiga 1 soat, yiliga 34 soat (chuqurlashtirilgan, xususiy maktab).
   Dunyo standartlari: CSTA PK-12 (2026), ISTE Students, NGSS Engineering Design (ETS1), UK Design & Technology,
   Cambridge Primary / Lower Secondary Computing (fizik hisoblash), WRO 2026 va FIRST LEGO League.
   Dars qatori: "Mavzu~tur". Tur: n — yangi bilim, a — amaliyot, l — loyiha, m — musobaqa/challenge, t — nazorat.
   Turi yozilmasa: a (amaliyot). */
KM.robo = KM.robo || {};
KM.robo.reja = [
  {
    n: 1, yosh: '6–7 yosh', t: 'Robotlar dunyosiga sayohat', c: '#f59e0b',
    kit: ['Unplugged kartalar', 'Bee-Bot / Blue-Bot', 'ProStudent "Robot yo\'li"', 'LEGO DUPLO / CS & AI (K–2)', 'ScratchJr'],
    std: ['CSTA PK/K–E1: Algoritmlar va dizayn', 'NGSS K-2-ETS1-1, K-2-ETS1-2', 'ISTE 1.5 Hisoblash tafakkuri', 'UK D&T KS1: mexanizmlar'],
    natija: ['Robot sensor va motordan iborat ekanini tushuntiradi', '4–8 qadamli ketma-ketlik (dastur) tuzadi', 'Xatoni topib tuzatadi (debugging)', 'Oddiy mexanizm (g\'ildirak, richag) yasaydi'],
    mods: [
      { t: 'Robot nima?', met: 'Rasm-hikoya, savol-javob, rolli o\'yin', les: ['Robot nima? Atrofimizdagi robotlar~n', 'Robot tanasi: ko\'z, quloq, qo\'l (sensor va motor)~n', 'Odam-robot o\'yini: buyruq ber, bajar', 'Robot rasmini chizamiz va unga ism qo\'yamiz', 'Oddiy mashinalar: g\'ildirak va o\'q~n', 'Birinchi g\'ildirakli aravacha~l'] },
      { t: 'Yo\'nalish va ketma-ketlik', met: 'Unplugged: gilam-xarita, strelka kartalari', les: ['Oldinga, orqaga, chapga, o\'ngga~n', 'Gilam-xarita ustida inson-robot', 'Strelka kartalari bilan dastur tuzamiz', 'Robot yo\'li: birinchi dasturim (ProStudent laboratoriyasi)', 'Xatoni top: noto\'g\'ri dasturni tuzatamiz', 'Labirintdan chiqish musobaqasi~m'] },
      { t: 'Takrorlash', met: 'Raqs, qo\'shiq, naqsh orqali', les: ['Takrorlanadigan narsalar: raqs, qo\'shiq, naqsh~n', 'Naqsh davomini top', 'Takrorlash kartasi "×3"', 'Robot raqsi: harakatlarni takrorlaymiz~l', 'Qisqa dastur, aqlli dastur~t'] },
      { t: 'Mexanizmlar va qurilish', met: 'Qur, sina, yaxshila', les: ['Mustahkam minora: asos va tayanch', 'Richag: o\'yinchoq tarozi', 'G\'ildirak va o\'q: tezroq aravacha', 'Ko\'tarish mexanizmi: chig\'ir', 'Shamol tegirmoni modeli~l', 'Mexanizmlar ko\'rgazmasi~t'] },
      { t: 'ScratchJr: birinchi animatsiya', met: 'Juftlikda ishlash, hikoya qilish', les: ['ScratchJr bilan tanishuv: qahramon va sahna~n', 'Harakat bloklari: qahramonni yurgizamiz', 'Ovoz va gap: qahramon gapiradi', 'Ikki qahramon navbat bilan harakatlanadi', 'Mening robot ertagim~l', 'Ertakni sinfga ko\'rsatamiz~t'] },
      { t: 'Yil loyihasi: "Yordamchi robotim"', met: 'Dizayn sikli, galereya sayri', les: ['Robot kimga yordam bera oladi?~n', 'G\'oya chizmasi', 'Qurish va sinash~l', 'Do\'stimning maslahati bilan yaxshilash', 'Robot festivali: taqdimot~m'] }
    ]
  },
  {
    n: 2, yosh: '7–8 yosh', t: 'Sensorlar va algoritmlar', c: '#f97316',
    kit: ['Blue-Bot', 'LEGO CS & AI (K–2) / Coding Express', 'ScratchJr', 'Code.org Course B', 'ProStudent laboratoriyasi'],
    std: ['CSTA E1–E2: Algoritmlar, Dasturlash', 'NGSS K-2-ETS1-1…3', 'ISTE 1.4 Innovatsion dizayner', 'Cambridge Primary Computing: robotlarni dasturlash'],
    natija: ['Sensor (kirish) va motor (chiqish) farqini biladi', 'Takrorlash va hodisa bloklaridan foydalanadi', 'Dizayn siklining 5 bosqichini qo\'llaydi', 'Jamoada model yasaydi va taqdim etadi'],
    mods: [
      { t: 'Robotlar va sensorlar', met: 'Sensor ovi, tajriba', les: ['Robotlar qayerda ishlaydi: zavod, kosmos, uy~n', 'Sezgi organlari va sensorlar~n', 'Rang sensori o\'yini: rangga qarab harakat', 'Robot nimani sezadi: ovoz va yorug\'lik', 'Kirish va chiqish: bosilsa yonadi~n', 'Sensor ovi: sinfdagi sensorlarni topamiz'] },
      { t: 'Algoritm', met: 'Unplugged, juftlikda dasturlash', les: ['Algoritm: tish yuvish bosqichlari~n', 'Kartalar bilan algoritm tuzish', 'Robot yo\'li: tangalarni yig\'', 'Eng qisqa yo\'lni topish', 'Debugging: xatoni topib tuzatish', 'Labirint chempionati~m'] },
      { t: 'Takrorlash va hodisalar', met: 'PRIMM: oldindan ayt, ishga tushir, o\'zgartir', les: ['Takrorlash bloki~n', 'Hodisa: "bosilganda boshlash"~n', 'ScratchJr: o\'yin boshlanishi va tugashi', 'Qahramonlar suhbati: xabar yuborish', 'Mini-o\'yin "Tutib ol!"~l', 'O\'yinlarni almashib sinash~t'] },
      { t: 'Motor va harakat', met: 'Tajriba va o\'lchash', les: ['Motor nima? Aylanish~n', 'Tezlik: sekin va tez', 'Tasmali uzatma: bitta motor, ikki g\'ildirak', 'Aylanuvchi karusel modeli~l', 'Mashina modeli: oldinga va orqaga', 'Kim uzoqqa boradi? Poyga~m'] },
      { t: 'Muhandislik dizayn sikli', met: 'So\'ra → o\'yla → chiz → qur → yaxshila', les: ['Dizayn sikli bilan tanishuv~n', 'Qog\'oz va konstruktordan ko\'prik', 'Yuk ko\'taradigan ko\'prik testi~m', 'Natijani o\'lchash va solishtirish', 'Nima o\'rgandim? Mini-portfolio~t'] },
      { t: 'Yil loyihasi: "Aqlli hayvonot bog\'i"', met: 'Jamoaviy loyiha, ko\'rgazma', les: ['Hayvonlar qanday harakatlanadi?~n', 'Hayvon-robot g\'oyasi', 'Qurish va harakatlantirish~l', 'Dastur qo\'shish~l', 'Hayvonot bog\'i ko\'rgazmasi~m'] }
    ]
  },
  {
    n: 3, yosh: '8–9 yosh', t: 'Uzatmalar va shartlar', c: '#eab308',
    kit: ['LEGO CS & AI (3–5) / SPIKE Essential', 'Scratch 3', 'Code.org', 'ProStudent: uzatmalar simulyatori'],
    std: ['CSTA E3: Dasturlash (shartlar, sikllar)', 'NGSS 3-5-ETS1-1…3', 'UK D&T KS2: mexanik tizimlar', 'ISTE 1.7 Global hamkor'],
    natija: ['Uzatma nisbatini sanab tushuntiradi', '"Agar… unda…" shartli dastur yozadi', 'Sensor bilan avtomatik qurilma yasaydi', 'Tabiatdan ilhomlangan robot g\'oyasini taqdim etadi'],
    mods: [
      { t: 'Konstruktor va dasturlash muhiti', met: 'Namoyish, juftlikda ishlash', les: ['Robot to\'plami: qismlar, hub, motor, sensor~n', 'Xavfsizlik va tartib qoidalari~n', 'Dastur muhiti: bloklar va ishga tushirish', 'Birinchi model: aylanuvchi parrak', 'Motor tezligi va yo\'nalishi'] },
      { t: 'Uzatmalar', met: 'Tajriba, simulyator, jadval to\'ldirish', les: ['Tishli g\'ildiraklar: kichik va katta~n', 'Tezlashtiruvchi va sekinlashtiruvchi uzatma', 'Uzatma nisbati: ProStudent simulyatorida sanaymiz', 'Chervyak uzatma: kuchli ko\'tarish', 'Mikser modeli~l', 'Uzatmalar viktorinasi~t'] },
      { t: 'Shartlar va sensorlar', met: '5E modeli', les: ['"Agar… unda…": shart tushunchasi~n', 'Rang sensori: rangga qarab ovoz', 'Masofa sensori: yaqinlashsa to\'xtash', 'Svetofor modeli~l', 'Avtomatik eshik~l', 'Sensorli o\'yin mashqi~m'] },
      { t: 'Scratch loyihasi', met: 'PRIMM, juftlikda dasturlash', les: ['Scratch muhiti va spraytlar~n', 'Koordinatalar: x va y~n', 'Sikllar va hodisalar', 'Shartlar: devorga tegsa', 'Labirint o\'yini~l', 'O\'yinlar ko\'rgazmasi~t'] },
      { t: 'Bionika: tabiatdan ilhom', met: 'Tadqiqot, jigsaw', les: ['Biomimetika: tabiat muhandisi~n', 'Yuruvchi robot mexanizmi', 'Qurbaqa sakrashi: richag mexanizmi', 'Qush qanoti harakati', 'Bionik robot loyihasi~l', 'Taqdimot va baholash~t'] },
      { t: 'Yil loyihasi: "Aqlli shahar"', met: 'Jamoada rollar, Kanban', les: ['Shahar muammolari: chiqindi, yo\'l, yorug\'lik~n', 'Jamoada rol taqsimoti', 'Model qurish~l', 'Dasturlash va sinash~l', 'Aqlli shahar ko\'rgazmasi~m'] }
    ]
  },
  {
    n: 4, yosh: '9–10 yosh', t: 'Elektr, micro:bit va ilk AI', c: '#84cc16',
    kit: ['LEGO CS & AI / SPIKE Essential', 'BBC micro:bit (MakeCode)', 'Teachable Machine', 'Tinkercad'],
    std: ['CSTA E4: O\'zgaruvchilar, Tizimlar', 'NGSS 4-PS3-4 (energiya), 3-5-ETS1', 'AI4K12: 5 katta g\'oya', 'ISTE 1.2 Raqamli fuqaro'],
    natija: ['Yopiq va ochiq elektr zanjirini yig\'adi', 'micro:bit da hodisa va o\'zgaruvchidan foydalanadi', 'Mobil robotni aniq burilishga dasturlaydi', 'AI ma\'lumotdan o\'rganishini misolda ko\'rsatadi'],
    mods: [
      { t: 'Sikl va o\'zgaruvchi', met: 'Unplugged + blokli dasturlash', les: ['Algoritmlar va sikllarni takrorlash~n', 'Ichma-ich sikl: naqsh chizuvchi robot', 'O\'zgaruvchi: hisoblagich~n', 'Ball hisoblaydigan o\'yin', 'Mini-test~t'] },
      { t: 'Elektr asoslari', met: 'Laboratoriya ishi, xavfsizlik', les: ['Elektr toki: manba, sim, iste\'molchi~n', 'Zanjir: ochiq va yopiq', 'Ketma-ket va parallel ulash', 'O\'tkazgich va izolyator tajribasi', 'Elektr xavfsizligi~n', 'Fonar loyihasi~l'] },
      { t: 'micro:bit bilan tanishuv', met: 'PRIMM, juftlikda dasturlash', les: ['micro:bit: ekran, tugma, sensor~n', 'Ism va emoji chiqarish', 'Tugmalar: hodisa', 'Zar o\'yini: tasodifiy son', 'Termometr va yorug\'lik sensori', 'Qadam hisoblagich~l'] },
      { t: 'Mobil robot', met: 'Challenge kartalari', les: ['Mobil robot: g\'ildirak bazasi~n', 'To\'g\'ri yurish va burilish', 'Burchak va masofani o\'lchash', 'Kvadrat va uchburchak chizuvchi robot', 'Chiziq bo\'ylab yurish g\'oyasi (simulyator)', 'Masofa musobaqasi~m'] },
      { t: 'Sun\'iy intellektga ilk qadam', met: 'Tajriba, munozara', les: ['AI nima? Robot o\'rganadimi?~n', 'Rasmni tanish: Teachable Machine', 'Yaxshi va yomon ma\'lumot: AI ham xato qiladi', 'Ovoz bilan boshqariladigan o\'yin~l', 'AI va odob: kim javobgar?~n'] },
      { t: 'Yil loyihasi: "Yordamchi robot"', met: 'Dizayn tafakkuri', les: ['Maktab yoki uydagi muammoni aniqlash~n', 'Eskiz va rejalashtirish', 'Qurish~l', 'Dasturlash~l', 'Sinash va yaxshilash', 'Loyiha himoyasi~m'] }
    ]
  },
  {
    n: 5, yosh: '10–11 yosh', t: 'micro:bit va elektronika', c: '#22c55e',
    kit: ['BBC micro:bit + servo, buzzer', 'Tinkercad Circuits', 'LEGO CS & AI', 'ProStudent: Om qonuni laboratoriyasi'],
    std: ['CSTA E5: Ma\'lumot va tahlil', 'NGSS 3-5-ETS1-3, MS-PS2', 'UK D&T KS2: elektr tizimlari', 'ISTE 1.3 Bilim quruvchi'],
    natija: ['Om qonuni bilan rezistor tanlaydi', 'Radio orqali ikki qurilmani bog\'laydi', 'Sensor ma\'lumotini grafikda tahlil qiladi', 'Ekologik muammoga prototip yasaydi'],
    mods: [
      { t: 'micro:bit chuqur', met: 'PRIMM, challenge', les: ['O\'zgaruvchilar va matematik amallar~n', 'Shartlar: agar, aks holda', 'Akselerometr: silkitish va qiyalik', 'Kompas va burilish', 'Radio: ikki micro:bit gaplashadi', 'Sinf radio-chati~l'] },
      { t: 'Elektronika', met: 'Simulyator → real yig\'ish', les: ['Tinkercad Circuits bilan tanishuv~n', 'LED va rezistor: Om qonuni (simulyator)~n', 'Tugma va LED zanjiri', 'Potensiometr: yorqinlikni boshqarish', 'Buzzer: ovoz chiqarish', 'Elektron o\'yinchoq~l'] },
      { t: 'Servo va harakat', met: 'Namoyish va mustaqil ish', les: ['Servo motor: burchak boshqaruvi~n', 'micro:bit + servo: qo\'l silkitish', 'Avtomatik shlagbaum~l', 'Robot yuz ifodalari', 'Nazorat ishi~t'] },
      { t: 'Mexanika', met: 'Tajriba, o\'lchash, jadval', les: ['Kuch, ishqalanish va g\'ildirak~n', 'Uzatma nisbati hisob-kitobi', 'Krivoship-shatun mexanizmi', 'Kran modeli~l', 'Muvozanat va og\'irlik markazi', 'Kim ko\'p yuk ko\'taradi?~m'] },
      { t: 'Ma\'lumot va sensorlar', met: 'Tadqiqot loyihasi', les: ['Datchik ma\'lumotini yig\'ish~n', 'Jadval va grafik: harorat kuzatuvi', 'Ma\'lumot asosida qaror', 'Ob-havo stansiyasi~l', 'Natijalar taqdimoti~t'] },
      { t: 'Yil loyihasi: "Eko-robot"', met: 'PBL, Kanban doska', les: ['Ekologik muammo tanlash~n', 'Jamoa va reja (Kanban)', 'Prototip~l', 'Dasturlash~l', 'Sinash va xatolarni tuzatish', 'Eko-ko\'rgazma~m'] }
    ]
  },
  {
    n: 6, yosh: '11–12 yosh', t: 'Mobil robot va WRO Elementary', c: '#10b981',
    kit: ['LEGO CS & AI / SPIKE Prime yoki VEX IQ', 'VEXcode VR', 'ProStudent: chiziq kuzatuvchi simulyatori', 'WRO RoboMission maydoni'],
    std: ['CSTA MS: Algoritmlar va dizayn, Tizimlar', 'NGSS MS-ETS1-1…4', 'WRO 2026 RoboMission Elementary', 'ISTE 1.5, 1.7'],
    natija: ['Giroskop bilan aniq buriladi', 'Chiziq bo\'ylab yuruvchi robot dasturlaydi', 'O\'z bloklarini (funksiya) yaratadi', 'WRO missiyasini strategiya bilan bajaradi'],
    mods: [
      { t: 'Robot platformasi', met: 'Namoyish, juftlikda qurish', les: ['Hub, portlar va motorlar~n', 'Asosiy haydovchi robotni qurish', 'Aylanish, daraja va santimetr', 'Aniq burilish: giroskop', 'Navigatsiya musobaqasi~m'] },
      { t: 'Sensorlar', met: '5E modeli', les: ['Rang sensori: yorug\'lik qaytishi~n', 'Qora chiziqda to\'xtash', 'Masofa sensori: to\'siqdan qochish', 'Kuch sensori: bamper', 'Datchiklarni kalibrlash', 'Sensor mashqlari testi~t'] },
      { t: 'Chiziq bo\'ylab yurish', met: 'Simulyator → real trassa', les: ['Chiziq kuzatish algoritmi: ikki holat~n', 'Zig-zag: oddiy chiziq kuzatuvchi', 'Proporsional boshqaruv g\'oyasi (simulyator)~n', 'Chorrahani aniqlash', 'Trassa bo\'ylab poyga~m', 'Xatolarni tahlil qilish'] },
      { t: 'Mexanizmlar va manipulyator', met: 'Challenge kartalari', les: ['Ushlagich (grabber) turlari~n', 'Ko\'tarish mexanizmi', 'Kubni olish va tashish', 'Modulli dastur: o\'z bloklarim~n', 'Buyumni joyiga qo\'yish missiyasi', 'Mini-missiyalar musobaqasi~m'] },
      { t: 'WRO RoboMission Elementary', met: 'Jamoaviy strategiya, vaqt o\'lchash', les: ['WRO 2026 qoidalari va maydon~n', 'Missiyalarni bo\'lish va strategiya', 'Missiya 1–2', 'Missiya 3–4', 'Vaqt va barqarorlik', 'Sinf ichida WRO turniri~m'] },
      { t: 'Loyiha: "Robotlar va madaniyat"', met: 'WRO Future Innovators uslubi', les: ['Robot madaniyatni qanday asraydi?~n', 'G\'oya va eskiz', 'Qurish va dasturlash~l', 'Taqdimot tayyorlash', 'Loyiha himoyasi~m'] }
    ]
  },
  {
    n: 7, yosh: '12–13 yosh', t: 'Arduino, 3D va Python', c: '#14b8a6',
    kit: ['Arduino Uno (Tinkercad Circuits / Wokwi)', 'micro:bit MicroPython', 'Tinkercad 3D', '3D printer'],
    std: ['CSTA MS: Dasturlash, Tizimlar va xavfsizlik', 'NGSS MS-ETS1-2, MS-ETS1-4', 'UK D&T KS3: mikrokontrollerlar', 'Cambridge Lower Secondary Computing'],
    natija: ['Arduino da raqamli va analog kirish-chiqishni ishlatadi', 'PWM bilan yorqinlik va tezlikni boshqaradi', '3D modelni loyihalab chop etadi', 'Blokli koddan Python ga o\'tadi'],
    mods: [
      { t: 'Arduino asoslari', met: 'Simulyatorda xavfsiz tajriba', les: ['Mikrokontroller va Arduino platasi~n', 'Tinkercad va Wokwi simulyatori', 'setup() va loop(): LED miltillash', 'Svetofor: bir nechta LED', 'Raqamli kirish: tugma', 'Kod tuzilishi va xatolar~t'] },
      { t: 'Analog dunyo', met: 'PRIMM, laboratoriya daftari', les: ['Analog va raqamli signal~n', 'Potensiometr va analogRead', 'PWM: LED yorqinligi', 'Fotorezistor: avtomatik chiroq', 'Serial monitor va grafik', 'Aqlli tungi chiroq~l'] },
      { t: 'Harakat va datchiklar', met: 'Challenge', les: ['Servo boshqaruvi', 'Ultratovushli masofa datchigi', 'Park datchigi~l', 'Funksiyalar~n', 'Arduino da shart va sikllar', 'Laboratoriya nazorati~t'] },
      { t: '3D modellashtirish', met: 'Dizayn tafakkuri', les: ['Tinkercad 3D: shakl va o\'lcham~n', 'Robot qismini loyihalash', 'Korpus loyihalash', '3D bosma: qatlam, plastik, xavfsizlik~n', 'Brelok yoki tutqich~l'] },
      { t: 'Python bilan robot', met: 'Blokdan matnga ko\'prik', les: ['MicroPython: birinchi kod~n', 'Pythonda o\'zgaruvchi va sikl', 'Tugma, sensor va ekran', 'Reaksiya o\'yini~l', 'Blok va matn: farqlar~n'] },
      { t: 'Yil loyihasi: "Aqlli uy"', met: 'PBL, muhandislik daftari', les: ['Talablar va reja~n', 'Zanjir sxemasi', 'Kod yozish~l', 'Korpus va maket~l', 'Sinash', 'Demo-kun~m'] }
    ]
  },
  {
    n: 8, yosh: '13–14 yosh', t: 'Boshqaruv nazariyasi va IoT', c: '#06b6d4',
    kit: ['SPIKE Prime / VEX IQ + Python (Pybricks, VEXcode)', 'ESP32 (Wokwi)', 'ProStudent: P/PD simulyator', 'WRO RoboMission maydoni'],
    std: ['CSTA MS: Dasturlash (funksiya, ro\'yxat)', 'NGSS MS-ETS1-3, MS-ETS1-4', 'WRO 2026 RoboMission Junior', 'ISTE 1.2, 1.4'],
    natija: ['Robotni Python bilan boshqaradi', 'Qayta aloqa va P-regulyatorni tushuntiradi', 'Kp ni tajriba orqali tanlaydi', 'IoT qurilmadan ma\'lumot yuboradi'],
    mods: [
      { t: 'Pythonda robot', met: 'PRIMM, juftlikda dasturlash', les: ['Robotni Python bilan boshqarish~n', 'Motor va harakat funksiyalari', 'Ro\'yxatlar: marshrut nuqtalari', 'Funksiyalar va parametrlar', 'Odometriya: robot qayerda?~n', 'Kvadrat marshrut xatosini o\'lchash'] },
      { t: 'Boshqaruv nazariyasi', met: 'Simulyator + real robot', les: ['Ochiq va yopiq boshqaruv~n', 'Qayta aloqa (feedback)~n', 'P-regulyator: chiziq bo\'ylab yurish', 'Kp ni tanlash: tebranish va kechikish (simulyator)', 'PD: silliq harakat', 'Eng tez trassa musobaqasi~m'] },
      { t: 'WRO RoboMission Junior', met: 'Jamoa, ishonchlilik testi', les: ['Mavsum qoidalari va strategiya~n', 'Robot dizayni: barqarorlik', 'Missiyalar ketma-ketligi', 'Ishonchlilik testi: 10 urinish', 'Optimallashtirish', 'Ichki turnir~m'] },
      { t: 'Narsalar interneti (IoT)', met: 'Simulyatorda laboratoriya', les: ['Sensor → bulut: IoT nima?~n', 'ESP32 Wokwi simulyatorida', 'Ma\'lumot yuborish va grafik', 'Masofadan boshqarish', 'Kiberxavfsizlik: parol va shifrlash~n'] },
      { t: 'Robotlar va jamiyat', met: 'Munozara, debat', les: ['Avtomatlashtirish va kasblar~n', 'Robot etikasi: debat', 'Asimov qonunlari va bugungi AI~n', 'Kasb profili: robototexnik muhandis', 'Esse yoki poster~t'] },
      { t: 'Yil loyihasi', met: 'Gantt, muhandislik daftari', les: ['Muammo va texnik topshiriq~n', 'Gantt-reja', 'Prototip~l', 'Iteratsiya va test~l', 'Muhandislik daftarini to\'ldirish', 'Himoya~m'] }
    ]
  },
  {
    n: 9, yosh: '14–15 yosh', t: 'Muhandislik: elektronika, CAD, AI-kamera', c: '#0ea5e9',
    kit: ['Arduino + L298N/TB6612 drayver', 'Onshape yoki Fusion', 'AI-kamera (HuskyLens) / Teachable Machine', '3D printer, lazer'],
    std: ['CSTA HS: Tizimlar, Algoritmlar', 'NGSS HS-ETS1-1…3', 'UK D&T KS4 (GCSE)', 'ISTE 1.4, 1.6'],
    natija: ['Motor drayver va enkoder bilan ishlaydi', 'Holat mashinasi (state machine) yozadi', 'CAD da detal loyihalab tayyorlaydi', 'Kompyuter ko\'rishni robotga ulaydi'],
    mods: [
      { t: 'Elektronika chuqur', met: 'Laboratoriya, hisob-kitob', les: ['Kuchlanish, tok va quvvat hisobi~n', 'Batareya va quvvat manbalari~n', 'Motor drayver va H-ko\'prik', 'DC motor tezligi PWM bilan', 'Enkoder: aylanishni sanash', 'Elektronika testi~t'] },
      { t: 'Mobil robot yig\'ish', met: 'Jamoada rollar', les: ['Shassi turlari: differensial, omni, gusenitsa~n', 'Shassi yig\'ish', 'Kabel tartibi va xavfsizlik', 'Bluetooth orqali boshqaruv', 'Avtonom rejim: to\'siqdan qochish', 'Sumo-robot musobaqasi~m'] },
      { t: 'CAD va prototip', met: 'Dizayn tafakkuri', les: ['Eskiz va ekstruziya~n', 'Yig\'ma (assembly) va bog\'lanishlar', 'Motor kronshteyni loyihasi', '3D bosma va lazer kesish', 'Chizma o\'qish~t'] },
      { t: 'Algoritmlar', met: 'Simulyator, challenge', les: ['Holat mashinasi (state machine)~n', 'Taymerlar va millis()', 'Labirint: o\'ng qo\'l qoidasi', 'Datchiklarni birlashtirish', 'Labirint simulyatori', 'Labirint musobaqasi~m'] },
      { t: 'AI va kompyuter ko\'rish', met: 'Tajriba, etik munozara', les: ['Mashinaviy o\'qitish asoslari~n', 'Teachable Machine modeli', 'AI-kamera: rang va yuzni tanish', 'Imo-ishora bilan boshqariladigan robot~l', 'Xolislik (bias) va ma\'lumot etikasi~n'] },
      { t: 'Yil loyihasi: "Mahalla uchun robot"', met: 'PBL, foydalanuvchi intervyusi', les: ['Real muammo tanlash~n', 'Tadqiqot va talablar', '1-prototip~l', '2-prototip~l', 'Test hisoboti', 'Ochiq himoya~m'] }
    ]
  },
  {
    n: 10, yosh: '15–16 yosh', t: 'Raspberry Pi, kompyuter ko\'rish va ROS 2', c: '#6366f1',
    kit: ['Raspberry Pi + kamera', 'Python, OpenCV', 'ROS 2 + Webots/Gazebo', 'WRO Future Engineers avtomobili'],
    std: ['CSTA HS: PHY (fizik hisoblash), AI', 'NGSS HS-ETS1-2, HS-ETS1-4', 'WRO 2026 Future Engineers', 'ISTE 1.3, 1.5'],
    natija: ['Linux va Python da robot dasturlaydi', 'OpenCV bilan obyektni kuzatadi', 'PID ni sozlaydi va kinematikani hisoblaydi', 'ROS 2 da tugun va mavzu bilan ishlaydi'],
    mods: [
      { t: 'Raspberry Pi', met: 'Laboratoriya', les: ['Bir platali kompyuter: Linux va terminal~n', 'Python GPIO: LED va tugma', 'Kamera bilan rasm olish', 'Tarmoq va SSH', 'Mini-test~t'] },
      { t: 'Kompyuter ko\'rish', met: 'PRIMM, challenge', les: ['Raqamli tasvir: piksel, RGB, HSV~n', 'OpenCV: rang bo\'yicha ajratish', 'Kontur va obyekt markazi', 'Chiziqni kamera bilan kuzatish', 'Belgilarni tanish (svetofor)', 'Vision-challenge~m'] },
      { t: 'Boshqaruv va kinematika', met: 'Simulyator + hisob', les: ['PID to\'liq: P, I, D (simulyator)~n', 'PID ni sozlash amaliyoti', 'Differensial haydash kinematikasi~n', 'Odometriya va xato', 'Trayektoriya rejalash', 'Aniq harakat musobaqasi~m'] },
      { t: 'ROS 2 ga kirish', met: 'Simulyatorda ishlash', les: ['ROS 2: tugun, mavzu, xabar~n', 'Webots yoki Gazebo simulyatori', 'Teleop: klaviatura bilan boshqarish', 'Lidar ma\'lumotini o\'qish', 'Xarita (SLAM) g\'oyasi~n', 'ROS amaliy nazorati~t'] },
      { t: 'WRO Future Engineers', met: 'Jamoa, GitHub', les: ['Avtonom avtomobil qoidalari~n', 'Rul boshqaruvi (Ackermann)', 'Trassa va to\'siqlar', 'Kamera va datchiklar birga', 'GitHub: kod va hujjat', 'Sinov poygasi~m'] },
      { t: 'Loyiha: startap', met: 'Lean startap, pitch', les: ['G\'oya va foydalanuvchi~n', 'Prototip~l', 'Test va ma\'lumot tahlili', 'Pitch tayyorlash', 'Demo-day~m'] }
    ]
  },
  {
    n: 11, yosh: '16–17 yosh', t: 'Manipulyator, AI va bitiruv loyihasi', c: '#a855f7',
    kit: ['Servo robot-qo\'l', 'ROS 2 Nav2, Webots', 'YOLO, ovoz tanish', 'PLC simulyatori', 'Capstone uchun to\'liq laboratoriya'],
    std: ['CSTA HS: PHY, AI, Jamiyat', 'NGSS HS-ETS1-1…4', 'WRO Future Innovators', 'ISTE 1.1–1.7 to\'liq'],
    natija: ['To\'g\'ri va teskari kinematikani tushuntiradi', 'A* bilan yo\'l topadi', 'AI modelini robotga ulaydi', 'To\'liq muhandislik loyihasini himoya qiladi'],
    mods: [
      { t: 'Manipulyatorlar', met: 'Hisob + amaliyot', les: ['Robot qo\'li: bo\'g\'inlar va erkinlik darajasi~n', 'To\'g\'ri kinematika (2 bo\'g\'in)~n', 'Teskari kinematika g\'oyasi', 'Servo-qo\'l yig\'ish', 'Ol va qo\'y vazifasi', 'Aniqlik musobaqasi~m'] },
      { t: 'Avtonom navigatsiya', met: 'Simulyator', les: ['Lokalizatsiya va xarita~n', 'Yo\'l topish: BFS va A*~n', 'A* simulyatorda', 'ROS 2 Nav2 namoyishi', 'Dinamik to\'siqlar', 'Navigatsiya nazorati~t'] },
      { t: 'AI va robot', met: 'Tajriba, debat', les: ['Neyron tarmoq qanday o\'rganadi~n', 'Obyektni aniqlash (YOLO)', 'Ovozli buyruqlar', 'Mustahkamlab o\'rganish (RL)~n', 'Katta til modellari va robotlar~n', 'AI xavfsizligi va javobgarlik: debat'] },
      { t: 'Sanoat robototexnikasi', met: 'Keys-stadi', les: ['Industry 4.0: zavodni avtomatlashtirish~n', 'PLC va konveyer simulyatori', 'Kobotlar va xavfsizlik standartlari~n', 'Kasblar, universitetlar va portfolio'] },
      { t: 'Bitiruv loyihasi (Capstone)', met: 'PBL, hakamlar bilan himoya', les: ['Muammo tadqiqoti va intervyu~n', 'Texnik topshiriq va reja', 'Arxitektura va komponentlar', 'Mexanik qism~l', 'Elektronika~l', 'Dasturiy ta\'minot~l', 'Integratsiya~l', 'Test va o\'lchovlar', 'Hujjat, video va GitHub', 'Ochiq himoya~m'] },
      { t: 'Yakun', met: 'Refleksiya', les: ['Portfolio va refleksiya~t', 'Bitiruv robot-shou~m'] }
    ]
  }
];

/* Interaktiv metodlar: har bir darsda kamida bittasi */
KM.robo.metod = [
  ['5E modeli', 'Qiziqtir → izla → tushuntir → kengaytir → bahola. Har bir yangi mavzu shu tartibda.'],
  ['PRIMM', 'Oldindan ayt → ishga tushir → tekshir → o\'zgartir → yarat. Dasturlashni o\'rgatishning eng samarali usuli.'],
  ['Muhandislik dizayn sikli', 'So\'ra, o\'yla, chiz, qur, sina, yaxshila. NGSS ETS1 va UK D&T asosi.'],
  ['Loyihaviy ta\'lim (PBL)', 'Har chorak oxirida real muammoga loyiha. Yil oxirida ko\'rgazma va himoya.'],
  ['Juftlikda dasturlash', 'Haydovchi va navigator har 7 daqiqada almashadi. Hech kim chetda qolmaydi.'],
  ['Unplugged', 'Kompyutersiz: kartalar, gilam-xarita, inson-robot. Kichik sinflar uchun asosiy usul.'],
  ['Challenge kartalari', 'Uch daraja: bronza, kumush, oltin. Tez ishlaydigan o\'quvchi zerikmaydi.'],
  ['Gamifikatsiya', 'XP, nishonlar, sinf reytingi va ProStudent viktorinasi.'],
  ['Simulyator → real robot', 'Avval ProStudent yoki VEXcode VR da sinaydi, keyin haqiqiy robotda. Vaqt va detal tejaladi.'],
  ['Galereya sayri', 'Jamoalar bir-birining modelini ko\'rib, yopishqoq qog\'ozga maslahat yozadi.'],
  ['Muhandislik daftari', 'Har dars: g\'oya, eskiz, natija, xato va xulosa. Portfolio shu daftardan yig\'iladi.'],
  ['Jigsaw (mozaika)', 'Har bir jamoa a\'zosi bir mavzuning ekspertiga aylanadi va qolganlarga o\'rgatadi.']
];

/* Dunyo standartlari va ular rejada qanday qo'llangani */
KM.robo.standart = [
  ['CSTA PK–12 (2026)', 'AQSh, informatika o\'qituvchilari assotsiatsiyasi', '2026-yil yozida yangilandi. 5 tushuncha: Algoritmlar va dizayn, Dasturlash, Ma\'lumot va tahlil, Tizimlar va xavfsizlik, Hisoblash va jamiyat. AI hamma bo\'limga singdirilgan, yuqori sinflar uchun "Fizik hisoblash" (PHY) yo\'nalishi bor.', 'Har modul shu 5 tushunchaga bog\'langan. 10–11-sinf PHY va AI yo\'nalishiga mos.', 'https://csteachers.org/2026-csta-pk-12-computer-science-standards/'],
  ['ISTE Standards for Students', 'Xalqaro ta\'lim texnologiyalari jamiyati', '7 rol: mustaqil o\'quvchi, raqamli fuqaro, bilim quruvchi, innovatsion dizayner, hisoblash tafakkuri, ijodiy muloqot, global hamkor.', 'Loyiha va jamoaviy ishlar shu rollarni rivojlantiradi.', 'https://iste.org/standards/students'],
  ['NGSS: muhandislik dizayni (ETS1)', 'AQSh, Next Generation Science Standards', 'K-2, 3-5, MS va HS bosqichlarida muammoni aniqlash, yechimlarni solishtirish, sinash va yaxshilash.', 'Har yil "Dizayn sikli" moduli va yil loyihasi.', 'https://www.nextgenscience.org/'],
  ['UK National Curriculum: Design & Technology', 'Buyuk Britaniya', 'KS1 mexanizmlar, KS2 mexanik va elektr tizimlari, KS3 elektron tizimlar va mikrokontrollerlar, KS4 (GCSE).', '1–3-sinf mexanizmlar, 4–5-sinf elektr, 7–9-sinf mikrokontroller.', 'https://www.gov.uk/government/publications/national-curriculum-in-england-design-and-technology-programmes-of-study'],
  ['Cambridge Primary va Lower Secondary Computing', 'Cambridge International', 'Dasturlash bo\'limida robotlar va fizik qurilmalarni dasturlash bor.', '1–9-sinf robot va micro:bit/Arduino darslari.', 'https://blog.cambridgeinternational.org/programming-for-all-introducing-cambridge-primary-and-lower-secondary-computing/'],
  ['WRO 2026: "Robots Meet Culture"', 'World Robot Olympiad', 'RoboMission (Elementary, Junior, Senior), RoboSports, Future Innovators, Future Engineers (avtonom avtomobil).', '6-sinf Elementary, 8-sinf Junior, 10-sinf Future Engineers, 6 va 11-sinf Future Innovators loyihalari.', 'https://wro-association.org/competition/2026-season/'],
  ['FIRST LEGO League: Future Edition', 'FIRST va LEGO Education', '2026-yil avgustdan yangi format: LEGO Education Computer Science & AI to\'plamlari, yarim-hamkorlikdagi o\'yin, 4 rol (Driver, Operator, Technician, Specialist).', '1–8-sinf LEGO darslari shu to\'plamga mos. Tanlov jamoasini 3-sinfdan tuzish mumkin.', 'https://www.firstinspires.org/community-blog/new-era-first-lego-league-future-edition'],
  ['LEGO Education Computer Science & AI', 'LEGO Education', '2026-yilda chiqdi, K–8 uchun. SPIKE o\'rnini egallaydi.', 'Agar maktabda SPIKE bo\'lsa, reja unga ham mos: mavzular bir xil.', 'https://www.lego.com/en-us/aboutus/news/2026/january/lego-education-cs-ai']
];

/* Baholash: 5 ballik tizim uchun */
KM.robo.baho = [
  ['Darsdagi amaliy ish', 40, 'Har dars oxirida "chiqish chiptasi": robot ishladimi, nimani o\'zgartirdi'],
  ['Loyiha va musobaqa', 30, 'Rubrika: g\'oya, qurilish, dastur, taqdimot (har biri 1–4 ball)'],
  ['Muhandislik daftari / portfolio', 20, 'Eskiz, xatolar va xulosalar'],
  ['Nazorat (test, ProStudent viktorinasi)', 10, 'Chorakda 1–2 marta, qisqa']
];
