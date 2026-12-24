# Soya jangi

Brauzerda o‘ynaladigan jang o‘yini. Yolg‘iz 100 bosqichdan o‘ting yoki do‘stingiz bilan 6 xonali kod orqali jang qiling. Kompyuterda ham, telefonda ham ishlaydi.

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
2. Ikkalangiz “Do‘st bilan jang” ni bosing. Biringiz xona ochadi, ikkinchingiz 6 xonali kodni kiritadi.
3. Jangchi va uslubni tanlab, “Tayyorman” ni bosing.

Bir vaqtda ko‘p juftlik o‘ynay oladi, har birining o‘z xonasi bor. Server ochiq turgan oynani yopmang.

Telefonda ochilmasa, ko‘pincha sabab kompyuterning himoya devori (firewall). Windows uchun yechim [WINDOWS.txt](soya-server/WINDOWS.txt) faylida, Linuxda `ufw` yoqilgan bo‘lsa: `sudo ufw allow 3000/tcp`.

Yolg‘iz o‘ynash uchun server kerak emas: `soya-jangi.html` faylini brauzerda oching.

## Tugmalar

| Klavish | Amal |
|---|---|
| `A` `D` yoki `←` `→` | yurish |
| `Space`, `W` yoki `↑` | sakrash |
| `S` yoki `↓` | to‘siq |
| `1` `2` `3` `4` `5` | musht, tepki, aylanma, pastdan zarba, supurma |
| `Q` `E` `R` | uslub usullari: 3, 5 va 10 ta zarbadan keyin ochiladi |
| `Esc` | pauza |

Telefonda shu amallar ekrandagi tugmalarda.

![Ikki kishilik jang, telefonda](rasm/telefon.jpg)

## Tuzilishi

- `soya-jangi.html`: butun o‘yin bitta faylda.
- `soya-server/`: ikki kishilik rejim serveri (Node.js). Port, internetga qo‘yish va jurnal haqida: [soya-server/README.md](soya-server/README.md).
