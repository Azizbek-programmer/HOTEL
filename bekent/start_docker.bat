@echo off
echo =======================================================
echo Hotel Backendni Docker rejimida ishga tushirish!
echo =======================================================
echo.
echo 1. Avvalgi Docker konteynerlarini tozalash...
docker-compose down

echo.
echo 2. Yangi Docker konteynerlarini yig'ish va ishga tushirish...
docker-compose up --build -d

echo.
echo 3. 10 soniya kutib turing (Backend va Baza ko'tarilishi uchun)...
timeout /t 10 /nobreak

echo.
echo 4. Ma'lumotlar bazasini boshlang'ich test ma'lumotlar bilan to'ldirish (Seeding)...
docker exec -it hotel_backend npm run seed:run

echo.
echo =======================================================
echo Backend muvaffaqiyatli ishga tushdi!
echo API: http://localhost:4003
echo =======================================================
pause
