# Soya jangi

Brauzerda o‘ynaladigan jang o‘yini. Yolg‘iz 100 bosqichdan o‘ting yoki do‘stingiz bilan 3 xonali kod orqali jang qiling. Kompyuterda ham, telefonda ham ishlaydi.

![Ikki kishilik jang, kompyuterda](rasm/jang.jpg)

## Yuklab olish va yoqish

**Windows 10 va 11.** Win+R ni bosing, shu qatorni qo‘ying va Enter bosing:

```
powershell -c "irm https://raw.githubusercontent.com/TeamLider9141/soya-jangi/main/install.ps1 | iex"
```

**Linux.** Terminalga shu qatorni qo‘ying:

```
wget -qO- https://raw.githubusercontent.com/TeamLider9141/soya-jangi/main/install.sh | bash
```

`wget` bo‘lmasa: `curl -fsSL https://raw.githubusercontent.com/TeamLider9141/soya-jangi/main/install.sh | bash`

Buyruq o‘yinni uy papkangizdagi `soya-jangi` ichiga yuklaydi va serverni yoqadi. Node.js bo‘lmasa, uni ham shu papkaga qo‘yadi: administrator huquqi ham, sudo ham kerak emas.

- Yangilash: shu buyruqni qayta bering.
- Internetsiz yoqish: `soya-jangi/soya-server` ichidagi `ishga-tushirish.bat` (Windows) yoki `ishga-tushirish.sh` (Linux).
- O‘chirish: `soya-jangi` papkasini o‘chirib tashlang.

## Do‘st bilan o‘ynash

1. Server yoqilgach, terminalda ikkita manzil chiqadi: biri shu kompyuter, ikkinchisi telefon va boshqa qurilmalar uchun. Hammasi bitta Wi-Fi’da bo‘lsin.
2. Ikkalangiz “Do‘st bilan jang” ni bosing. Biringiz xona ochadi, ikkinchingiz 3 xonali kodni kiritadi.
3. Jangchi va uslubni tanlab, “Tayyorman” ni bosing.

Bir vaqtda ko‘p juftlik o‘ynay oladi, har birining o‘z xonasi bor. Server ochiq turgan oynani yopmang.

Telefonda ochilmasa, ko‘pincha sabab kompyuterning himoya devori (firewall). Windows uchun yechim [WINDOWS.txt](soya-server/WINDOWS.txt) faylida, Linuxda `ufw` yoqilgan bo‘lsa: `sudo ufw allow 3000/tcp`.

Yolg‘iz o‘ynash uchun server kerak emas: `soya-jangi.html` faylini brauzerda oching. `uch` papkasi uning yonida tursin, aks holda o‘yin eski 2D ko‘rinishda ochiladi.

## Tugmalar

| Klavish | Amal |
|---|---|
| `A` `D` yoki `←` `→` | yurish |
| `Space`, `W` yoki `↑` | sakrash |
| `Shift`, `X`, `S` yoki `↓` | to‘siq; kombo yeyayotganda bosilsa, 2 zarba evaziga qutulish |
| `Ctrl` yoki `C` | o‘tirish, o‘tirib himoya va o‘tirib zarba |
| `1` `2` `3` `4` `5` `6` `8` | musht, tepki, aylanma, orqaga, supurma, oldinga, pastdan zarba |
| Raqamlar bloki `8` `2` `6` `4` `5` | tepaga, pastga, oldinga, orqaga, to‘g‘riga zarba |
| Ikki zarba birga | qo‘l + oyoq: uloqtirish, qo‘l + qo‘l: qo‘sh musht, oyoq + oyoq: uchib tepish |
| `Q` `E` `R` | uslub usullari: 3, 5 va 10 ta zarbadan keyin ochiladi |
| `Esc` | pauza |

Telefonda shu amallar ekrandagi tugmalarda.

Ketma-ket ko‘pi bilan 4 zarba uriladi, keyin yarim soniya dam kerak (oyoq ostidagi 4 nuqta). To‘rtinchi zarba tegsa, raqib yiqiladi.

## Qahramonlar

Jon, tezlik va zarba yig‘indisi hammada 400: biri ko‘p bo‘lsa, boshqasi shuncha kam.

| Qahramon | Jon | Tezlik | Zarba | Orqaga, oldinga, musht | O‘tirish, oldinga, tepki | Kombo |
|---|---|---|---|---|---|---|
| Jasur | 165 | 117% | 118% | Burgut hamlasi | Bo‘ron tepki | Musht, Tepki, Pastdan: Tong zarbasi |
| Laylo | 155 | 127% | 118% | Soch tuzog‘i | Qaldirg‘och | Musht, Tepki, Supurma: Charxpalak |
| Botir | 170 | 106% | 124% | Ayiq quchog‘i | Yer larzasi | Musht, Supurma, Pastdan: Tog‘ ag‘darish |
| Sarvar | 150 | 124% | 126% | Uchar qalpoq | Qarshi zarba | Musht, Tepki, Aylanma: Qilich tepki |

![Ikki kishilik jang, telefonda](rasm/telefon.jpg)

## Tuzilishi

- `soya-jangi.html`: o‘yin hisobi, menyu, panel va 2D zaxira ko‘rinish.
- `uch/`: 3D ko‘rinish. Jangchilar, 10 ta maydon, ob-havo, zarba ta’sirlari, tovush va musiqa kod bilan yasaladi, tayyor model yoki rasm yo‘q.
  - `odam.js`, `qiyofa.js`: gavda va kiyimlar; `harakat.js`: harakat va mato; `sahna.js`: maydonlar; `effekt.js`: zarbalar; `ovoz.js`: tovush va musiqa; `yadro.js`: kamera, yorug‘lik va sifat.
  - `three.js`: [three.js](https://threejs.org) r170, MIT litsenziyasi (`three-litsenziya.txt`).
- `soya-server/`: ikki kishilik rejim serveri (Node.js). Port, internetga qo‘yish va jurnal haqida: [soya-server/README.md](soya-server/README.md).
