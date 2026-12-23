# Modellar sodda tilda

Bu fayl siz uchun: suhbatda professor so'rashi mumkin bo'lgan narsalar. Ingliz tilidagi asosiy hujjat — [README.md](README.md).

## Savol nima?
O'quvchi shu paytgacha bergan javoblariga qarab, **keyingi savolga to'g'ri javob berish ehtimolini** topish. Bu soha *knowledge tracing* (bilimni kuzatish) deyiladi. Ehtimolni bilsak, juda oson ham, juda qiyin ham bo'lmagan savolni tanlay olamiz.

## 1-model: Elo
Shaxmat reytingidan olingan. Har bir javob — o'quvchi bilan savol o'rtasidagi "o'yin".

- θ (teta) — o'quvchi kuchi, d — savol qiyinligi.
- Ehtimol: P = 1 / (1 + e^(d − θ))
- Javobdan keyin: θ yangi = θ + K · (natija − P), natija 1 yoki 0.

**Misol.** θ = 0, d = 0, K = 0,4.
1. P = 1 / (1 + 1) = 0,50.
2. O'quvchi to'g'ri javob berdi: θ = 0 + 0,4 · (1 − 0,50) = **0,20**.
3. Shunday qiyinlikdagi keyingi savolda P = 1 / (1 + e^(−0,20)) ≈ **0,55**.

Kutilmagan natija reytingni ko'proq o'zgartiradi: P = 0,9 bo'lib, xato qilinsa, o'zgarish −0,36; to'g'ri topilsa, atigi +0,04.

Kodda θ ikki qismdan iborat: umumiy kuch va shu mavzudagi kuch. Javoblar ko'paygani sari K kichrayadi, ya'ni reyting barqarorlashadi.

## 2-model: BKT (Bayesian Knowledge Tracing)
Har bir mavzu uchun o'quvchi ikki holatdan birida: **biladi** yoki **bilmaydi**. Holat ko'rinmaydi, faqat javob ko'rinadi. To'rtta parametr:

| Parametr | Ma'nosi | Misoldagi qiymat |
|---|---|---|
| prior | boshida bilish ehtimoli | 0,40 |
| learn | har bir mashqdan keyin o'rganib olish | 0,15 |
| guess | bilmasdan topish | 0,20 |
| slip | bilib turib adashish | 0,10 |

**Misol.**
1. To'g'ri javob ehtimoli: 0,40 · 0,90 + 0,60 · 0,20 = **0,48**.
2. To'g'ri javob berdi. Bayes formulasi: 0,36 / 0,48 = **0,75** — endi bilish ehtimoli.
3. O'rganishni qo'shamiz: 0,75 + 0,25 · 0,15 ≈ **0,79**.
4. Agar xato qilganida: 0,04 / (0,04 + 0,48) ≈ 0,08, o'rganishdan keyin ≈ **0,22**.

Parametrlar ma'lumotdan EM algoritmi bilan topiladi: "holatlarni taxmin qil → parametrlarni yangila" qadamlari takrorlanadi.

## Asosiy farq
- **Elo** har bir savolning qiyinligini hisobga oladi, sodda va tez, javob kelishi bilan yangilanadi.
- **BKT** o'rganish jarayonini ochiq tasvirlaydi va "bilish ehtimoli"ni beradi, lekin bitta mavzudagi hamma savolni bir xil qiyin deb biladi.

Shuning uchun ularni to'g'ridan-to'g'ri solishtirish to'liq adolatli emas: Elo ko'proq ma'lumot ko'radi. Biz savol qiyinligini **ko'rmaydigan** Elo'ni ham sinadik ("skill difficulty"). Professorga shuni aytish kuchli javob bo'ladi.

## O'lchovlar
- **AUC:** tasodifiy to'g'ri javobga tasodifiy xato javobdan yuqoriroq ehtimol berilganmi. 0,5 — tanga tashlash, 1 — mukammal.
- **Log loss, RMSE:** ehtimollar haqiqatga qanchalik yaqin. Kichik bo'lsa yaxshi.

## So'ralishi mumkin bo'lgan savollar
**Nega o'quvchilar bo'yicha bo'ldingiz?** Bir o'quvchining javoblari ham o'rgatishda, ham sinovda qatnashsa, natija sun'iy yaxshi chiqadi.

**Nega ma'lumotdan 240 mingdan ortiq qatorni olib tashladingiz?** Birinchi nusxada bir javob bir necha marta takrorlangan. Model javobni ko'rib, keyin uning nusxasini "bashorat" qiladi. 525 534 qatordan 66 326 tasida mavzu ko'rsatilmagan, qolgan 459 208 tasida atigi 283 105 ta haqiqiy javob bor.

**Nega chuqur o'rganish (DKT) emas?** Bizda hozircha ma'lumot kam, natijani o'qituvchiga tushuntirish kerak. Bu boshlang'ich taqqoslash nuqtasi, keyingi qadam sifatida DKT qo'shilishi mumkin.

**Bu natija ProStudent uchun ham to'g'rimi?** Hali noma'lum. ASSISTments — AQShdagi matematika mashqlari. ProStudent'da testlar variantli (asosan 3 ta), fan boshqa. Aynan shuni tekshirish kerak.
