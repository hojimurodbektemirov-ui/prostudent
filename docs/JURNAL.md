# Javoblar jurnali

Har bir test javobi va har bir kod tekshiruvi `km.responses` jadvaliga alohida qator bo'lib yoziladi. Maqsad: savollar qiyinligini, o'quvchi bilimini baholash va adaptiv modelni o'rgatish.

## O'rnatish
1. Supabase → SQL Editor → `supabase/v14_jurnal.sql` → Run.
2. Saytning yangi versiyasini chiqarish.

SQL qo'yilmagan bo'lsa ham sayt odatdagidek ishlaydi: yozuvlar o'quvchi brauzerida kutib turadi (oxirgi 1000 tasi).

## Ustunlar (`km.jurnal_export()`)

| Ustun | Ma'nosi |
|---|---|
| `student` | taxallus kod (HMAC); ism, login va ichki raqam chiqmaydi |
| `grade` | javob paytidagi sinf |
| `run` | bitta test yechish yoki bitta mashq ochilishi |
| `kind` | `test` — dars testi, `review` — xatolar ustida ishlash, `code` — kod mashqi |
| `lesson` | dars: `i6-12` informatika 6-sinf 12-dars, `k7-1` dasturlash 7-daraja 1-dars |
| `item` | savol matni va variantlarining xeshi (kod mashqida dars raqami). Savol yoki variant o'zgarsa, kod ham o'zgaradi |
| `attempt` | shu `run` ichida nechanchi urinish |
| `correct` | 1 to'g'ri, 0 xato |
| `answer` | testda tanlangan variant matnining xeshi; kodda har bir talab natijasi, masalan `1101` |
| `pos` | savolning testdagi tartibi (savollar aralashtiriladi) |
| `ms` | savol ekranda ko'ringandan (kod mashqida: mashq ochilgandan) beri o'tgan vaqt, millisekund; aniqlanmasa bo'sh |
| `away` | 1 bo'lsa, shu orada sahifa yashirilgan: `ms` ishonchsiz |
| `helped` | kod mashqida tayyor yechim ko'rilgan |
| `at` | javob vaqti |

Savol matnlari: `node tools/savollar.js > savollar.csv`.

## Rozilik va maxfiylik
O'quvchilar voyaga yetmagan. Eksportga **faqat** ota-onasidan tadqiqot uchun yozma rozilik olingan o'quvchilar chiqadi. Rozilikni belgilash (SQL Editor):

```sql
update km.users set research_at = now() where login in ('login1', 'login2') and role = 'student';
```

Rozilik qaytarib olinsa: `research_at = null`. Eksport:

```sql
select * from km.jurnal_export();
```

Eksport faylini GitHub'ga qo'ymang. Kichik maktabda sinf va aniq vaqt bo'yicha o'quvchini tanib olish mumkin, ochiq e'lon qilishdan oldin vaqtni kun yoki haftagacha yaxlitlang.

O'quvchi o'chirilsa, javoblari ham o'chadi. Jurnal "Zaxira" fayliga kirmaydi, lekin zaxiradan tiklashda saqlanib qoladi.

## Cheklovlar
- To'g'ri yoki xato ekanini brauzer aniqlaydi, server qayta tekshirmaydi.
- Olimpiada, Savodxonlik, Tez yozish, Office, robot va AI mashqlari hozircha yozilmaydi. Jonli viktorina javoblari alohida, `km.game_answers` jadvalida.
- Jurnal o'rnatilguncha bo'lgan javoblar yo'q; faqat savol bo'yicha birinchi yechish natijasi `progress.qx` da bor (10, 5, 0).
