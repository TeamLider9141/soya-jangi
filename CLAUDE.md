# Soya jangi: davom ettirish

Bu branch (`davom`) ishning zaxirasi: asosiy kompyuter o'chib qolsa, boshqa kompyuterda shu yerdan davom etiladi. Bu fayl va `asbob/` faqat shu branchda turadi, `main`ga qo'shilmaydi.

## Qoidalar

- Foydalanuvchi bilan o'zbekcha, qisqa yoziladi.
- Har tugagan qadam shu branchga commit va push qilinadi, pastdagi "Holat" yangilanadi. Svet o'chsa, faqat oxirgi qadam yo'qoladi.
- `main`ga faqat foydalanuvchi o'ynab ko'rib, "bo'ladi" degandan keyin push qilinadi.
- Commit: `type(scope): description`, inglizcha, 72 belgigacha, muallif izohisiz.
- Fayl yuklashdan oldin nomi, manbasi va hajmi aytilib, ruxsat so'raladi.
- README'ga 3D rasm yoki video qo'yilmaydi, yangi ko'rinish tasdiqlanmaguncha.

## Holat (29.12.2026)

- [x] 4 va 8 tugmalari joyiga qo'yildi
- [x] 3D jangchilar, maydonlar, usullar; g'alaba holatlari; `main` = `7c4442b`
- [ ] **Haqiqiyroq ko'rinish.** Hozirgi 3D kod bilan yasalgan va multfilmga o'xshaydi, foydalanuvchi buni almashtirmoqchi
- [ ] 8 kishilik turnir va tomoshabinlar
- [ ] O'ynab o'rganiladigan birinchi jang
- [ ] Chiroyliroq menyu
- [ ] Raqiblar kuchini sozlash
- [ ] README uchun yangi rasm va ovozli video

## Hozirgi ish: haqiqiyroq ko'rinish

Avval bitta namuna (Jasur va bitta maydon) rasmi ko'rsatiladi. Yoqsa, qolganlari ham shunday qilinadi. Yuklashga ruxsat hali olinmagan.

1. Blender 4.5 LTS va MPFB 2.0.18 (MakeHuman qo'shimchasi) o'rnatiladi.
2. MakeHuman to'plamlari, hammasi CC0: `makehuman_system_assets` (268 MB), `skins01` (99 MB), `skins02` (73 MB), `bodyparts05` (6 MB). Manzil: https://static.makehumancommunity.org/assets/assetpacks.html
3. Jasur tanasi va yuzi yasaladi. Chopon, belbog' va etik Blender'da mato hisobi bilan tikiladi.
4. GLB qilib chiqariladi va `uch/harakat.js` dagi suyaklarga ulanadi. O'yin hisobi o'zgarmaydi.
5. Maydon: Poly Haven toshlari va yer rasmlari, CC0.
6. Tekshiruv: rasm, fps, telefon o'lchami, `file://`, ikki kishilik jang.

Mixamo olinmaydi: xom fayllarini ochiq repoda tarqatib bo'lmaydi. Kuchsiz laptopda Blender sekin bo'lsa, ro'yxatdagi boshqa ish qilinadi.

## Kod

- `soya-jangi.html`: o'yin hisobi, yozuvlar, menyu, eski 2D ko'rinish (`?2d`).
- `uch/`: 3D qatlam. `yadro.js` kamera va chizish, `harakat.js` holatlar va suyaklar, `odam.js` va `qiyofa.js` tanalar, `sahna.js` maydonlar, `effekt.js` usullar, `ovoz.js` tovushlar. Bu qatlam faqat o'qiydi, `f` va `haz` ga yozmaydi.
- `soya-server/server.js`: ikki kishilik jang, faqat tugmalarni uzatadi. Yangi `uch` fayli shu yerdagi ro'yxatga ham qo'shiladi.
- `turn()` ikkala qurilmada bir xil natija berishi shart: ichida `Math.random`, soat, `sin`, `cos` ishlatilmaydi.
- O'yin fayldan (`file://`) ham ochilishi kerak: `uch` fayllari oddiy skript, modul emas.

## Ishga tushirish va tekshirish

O'ynash: `soya-jangi.html` ni ikki marta bosish. Server bilan: `cd soya-server && npm install && node server.js`, keyin http://localhost:3000

Sinovlar server ishlab turganda yurgiziladi. Node 20.11+, Chrome va ffmpeg kerak. Chrome boshqa joyda bo'lsa `CHROME=...`, port boshqa bo'lsa `SAYT=http://127.0.0.1:PORT/` beriladi. Rasmlar `asbob/rasm/` ga tushadi.

- `node asbob/kadr.mjs nom "jang(23,{hero:3});perform(P,'s1')" 9 24`: jangning aniq kadrlari. Telefon: `OLCHAM=390x844x1`
- `node asbob/golib.mjs`: g'alaba oynasi uch o'lchamda
- `node asbob/birinchi.mjs`: birinchi kirish
- `node asbob/tarmoq2.mjs 45 90`: ikki kishilik jang, ikkala tomonda `n`, `wins` va `ev` mos chiqishi kerak
- `node asbob/zaxira.mjs`: 2D zaxira va `file://`
- `node asbob/fps.mjs`: kadr tezligi, boshqa sinov bilan birga yurgizilmaydi
