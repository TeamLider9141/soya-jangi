# Soya jangi: davom ettirish

29.12.2026 dan taxminan 03.01.2027 gacha asosiy kompyuter o'chiq, ish oddiy laptopda shu branchda (`davom`) davom etadi. Kerakli hamma narsa shu yerda. Bu fayl va `asbob/` faqat shu branchda turadi, `main`ga qo'shilmaydi.

## Laptopda birinchi ish

Loyiha laptopda oldindan bor, birinchi marta o'sha yerda yaratilgan. Qayta yuklab olinmaydi, mavjud papkada ishlanadi.

Avval laptopdagi o'zgarishlar saqlanadi: `git status`, `git stash list` va `git log --branches --not --remotes --oneline` ko'riladi. Commit qilinmagan yoki GitHub'da yo'q ish topilsa, u o'chirilmaydi: foydalanuvchiga ko'rsatiladi va alohida branchga commit qilinadi. `reset --hard`, `clean` va `checkout -- .` ishlatilmaydi. Keyin `git fetch` va `git switch davom`.

So'ng shular tekshiriladi va natija bir necha qatorda aytiladi:

1. Tizim, xotira (RAM), bo'sh joy, videokarta.
2. `git`, `node` (20.11+), Chrome, `ffmpeg` bormi. Yo'g'i uchun o'rnatishga ruxsat so'raladi.
3. `gh auth status`: push ishlaydimi. Ishlamasa, foydalanuvchi o'zi `gh auth login` qiladi.
4. O'yin ochilib, laptopda qanday tezlikda yurishi (`asbob/fps.mjs`). Sekin bo'lsa, `GQ=0` (past sifat) bilan ham.

Keyin ish laptop kuchiga qarab tanlanadi:

- **Xotira 8 GB va undan ko'p, bo'sh joy 5 GB va undan ko'p:** haqiqiyroq ko'rinish namunasi. Blender oynasiz (`blender -b`) yurgiziladi, faqat model yasab GLB chiqaradi, rasm esa o'yinning o'zida olinadi.
- **Undan kuchsiz:** o'ynab o'rganiladigan birinchi jang, menyu, raqiblar kuchini sozlash. Haqiqiyroq ko'rinish asosiy kompyuterga qoldiriladi.

## Qoidalar

- Foydalanuvchi bilan o'zbekcha, qisqa yoziladi.
- Har tugagan qadam shu branchga commit va push qilinadi, pastdagi "Holat" yangilanadi. Ish boshida `git pull` qilinadi.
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

Avval bitta namuna (Jasur va bitta maydon) rasmi ko'rsatiladi. Yoqsa, qolganlari ham shunday qilinadi. Yuklashga ruxsat hali olinmagan: laptopda qayta so'raladi, jami taxminan 1 GB.

1. Blender 4.5 LTS (360 MB) va MPFB 2.0.18 (MakeHuman qo'shimchasi, 44 MB) o'rnatiladi.
2. MakeHuman to'plamlari, hammasi CC0: `makehuman_system_assets` (268 MB), `skins01` (99 MB), `skins02` (73 MB), `bodyparts05` (6 MB). Manzil: https://static.makehumancommunity.org/assets/assetpacks.html
3. Jasur tanasi va yuzi yasaladi. Chopon, belbog' va etik Blender'da mato hisobi bilan tikiladi.
4. GLB qilib chiqariladi va `uch/harakat.js` dagi suyaklarga ulanadi. O'yin hisobi o'zgarmaydi.
5. Maydon: Poly Haven toshlari va yer rasmlari, CC0.
6. Tekshiruv: rasm, fps, telefon o'lchami, `file://`, ikki kishilik jang.

Mixamo olinmaydi: xom fayllarini ochiq repoda tarqatib bo'lmaydi.

## Kod

- `soya-jangi.html`: o'yin hisobi, yozuvlar, menyu, eski 2D ko'rinish (`?2d`).
- `uch/`: 3D qatlam. `yadro.js` kamera va chizish, `harakat.js` holatlar va suyaklar, `odam.js` va `qiyofa.js` tanalar, `sahna.js` maydonlar, `effekt.js` usullar, `ovoz.js` tovushlar. Bu qatlam faqat o'qiydi, `f` va `haz` ga yozmaydi.
- `soya-server/server.js`: ikki kishilik jang, faqat tugmalarni uzatadi. Yangi `uch` fayli shu yerdagi ro'yxatga ham qo'shiladi.
- `turn()` ikkala qurilmada bir xil natija berishi shart: ichida `Math.random`, soat, `sin`, `cos` ishlatilmaydi.
- O'yin fayldan (`file://`) ham ochilishi kerak: `uch` fayllari oddiy skript, modul emas.

## Ishga tushirish va tekshirish

O'ynash: `soya-jangi.html` ni ikki marta bosish. Server bilan: `cd soya-server && npm install && node server.js`, keyin http://localhost:3000

Laptop sekin bo'lsa, o'yin sozlamalarida "Sifat: past" tanlanadi.

Sinovlar server ishlab turganda yurgiziladi. Node 20.11+, Chrome va ffmpeg kerak. Chrome boshqa joyda bo'lsa `CHROME=...`, port boshqa bo'lsa `SAYT=http://127.0.0.1:PORT/` beriladi. Rasmlar `asbob/rasm/` ga tushadi.

- `node asbob/kadr.mjs nom "jang(23,{hero:3});perform(P,'s1')" 9 24`: jangning aniq kadrlari. Telefon: `OLCHAM=390x844x1`
- `node asbob/golib.mjs`: g'alaba oynasi uch o'lchamda
- `node asbob/birinchi.mjs`: birinchi kirish
- `node asbob/tarmoq2.mjs 45 90`: ikki kishilik jang, ikkala tomonda `n`, `wins` va `ev` mos chiqishi kerak
- `node asbob/zaxira.mjs`: 2D zaxira va `file://`
- `node asbob/fps.mjs`: kadr tezligi, boshqa sinov bilan birga yurgizilmaydi

Windows'da `asbob/chr.mjs` dagi `--use-angle=gl` ni `--use-angle=d3d11` ga almashtirish va `CHROME` ga `chrome.exe` ning to'liq yo'lini berish kerak bo'ladi. Bu hali Windows'da sinalmagan.

## Asosiy kompyuterga qaytganda

U yerda avval `git -C soya-tuzat pull` qilinadi: laptopda qilingan ishlar shu branchdan olinadi.
