@echo off
echo [1/2] Paketlarni o'rnatish...
"C:\Program Files\nodejs\npm.cmd" install class-transformer
echo.
echo [2/2] Loyihani ishga tushirish...
"C:\Program Files\nodejs\npm.cmd" run start:dev
pause
