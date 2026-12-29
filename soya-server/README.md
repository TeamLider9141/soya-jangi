# Soya jangi serveri

Ishga tushirish: Linuxda `./ishga-tushirish.sh`, Windowsda `ishga-tushirish.bat` ni ikki marta bosing. Birinchi safar kutubxona yuklanadi, keyin terminalda kompyuter va telefon uchun manzil chiqadi. Windows uchun qadamma-qadam yo‘riqnoma: `WINDOWS.txt`.

Node.js o‘rnatilgan bo‘lsa, `npm install` va `npm start` ham bo‘ladi.

- Port: `PORT=3100 npm start` (Windowsda `cmd` ichida: `set PORT=3100&& npm start`)
- Server `soya-jangi.html` ni o‘z papkasidan yoki bir pog‘ona yuqoridan oladi. Sahifa almashtirilsa, serverni qayta yoqish shart emas, lekin har bir o‘yinchi sahifani yangilashi kerak.
- 3D fayllar sahifa yonidagi `uch` papkasidan beriladi. Papka topilmasa, server ogohlantiradi va o‘yin 2D ko‘rinishda ochiladi.
- Har bir juftlikning o‘z xonasi bor, janglar bir-biriga ta’sir qilmaydi.
- Aloqasi uzilgan o‘yinchining joyi jang paytida 25 soniya, xonada 3 daqiqa saqlanadi. O‘yin o‘zi qayta ulanadi.
- Holat: `/health` (nechta xona, o‘yinchi va jang).
- Har jangdan keyin terminalga har bir o‘yinchi haqida bitta qator yoziladi: kadr/s, ping va raqibni necha soniya kutgani. Kimdir “qotdi” desa, sababini shundan ko‘rasiz: kadr/s past bo‘lsa, qurilma sekin; ping katta bo‘lsa, uning Wi-Fi yoki interneti sust.
- Internetga qo‘yganda: Node 18+ va WebSocket kerak. HTTPS proksi (nginx) `/ws` yo‘lini ham o‘tkazsin, server `PROXY=1` bilan ishga tushirilsin. Xonalar xotirada turadi, shuning uchun bitta nusxa ishlatiladi, server qayta yoqilsa, ketayotgan janglar uziladi.
