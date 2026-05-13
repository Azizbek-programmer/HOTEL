@echo off
echo =======================================================
echo Hotel Frontendni Docker rejimida ishga tushirish!
echo =======================================================
echo.
echo 1. Avvalgi Docker konteynerlarini tozalash...
docker-compose down

echo.
echo 2. Yangi Docker konteynerlarini yig'ish va ishga tushirish...
docker-compose up --build -d

echo.
echo =======================================================
echo Frontend muvaffaqiyatli ishga tushdi!
echo Sayt: http://localhost
echo =======================================================
pause
