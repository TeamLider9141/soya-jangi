@echo off
title Soya jangi serveri
cd /d "%~dp0"
if exist ..\node\node.exe set "PATH=%~dp0..\node;%PATH%"

if not exist server.js goto nofiles
node -v >nul 2>nul
if errorlevel 1 goto nonode
if exist node_modules\ws\package.json goto run

echo Kutubxona yuklanmoqda. Bu faqat birinchi safar, internet kerak...
call npm install --no-audit --no-fund --no-update-notifier
if errorlevel 1 goto nonet

:run
node server.js
goto end

:nofiles
echo server.js topilmadi. Zip fayl bo'lsa, avval papkaga chiqaring,
echo keyin shu faylni o'sha papkadan oching.
goto end

:nonode
echo Node.js topilmadi. https://nodejs.org saytidan LTS nusxasini o'rnating,
echo keyin shu faylni qayta oching.
echo Hozirgina o'rnatgan bo'lsangiz, kompyuterni qayta yoqing.
goto end

:nonet
echo Kutubxona yuklanmadi. Internetni tekshirib, shu faylni qayta oching.

:end
echo.
pause
