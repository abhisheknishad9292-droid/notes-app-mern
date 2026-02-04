@echo off
echo ============================================
echo        START NOTES APP (FINAL)
echo ============================================
echo.

echo 1. Killing existing processes...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im mongod.exe >nul 2>&1
timeout /t 2

echo 2. Starting MongoDB...
start cmd /k "title MONGODB && mongod"
timeout /t 5

echo 3. Starting Backend on port 5001...
cd backend
start cmd /k "title BACKEND-5001 && npm run dev"
timeout /t 8

echo 4. Starting Frontend...
cd ..\frontend
start cmd /k "title FRONTEND-3000 && npm start"
timeout /t 10

echo 5. Opening in browser...
start http://localhost:3000
start http://localhost:5001

echo.
echo ============================================
echo        ✅ APPLICATION STARTED
echo ============================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5001
echo MongoDB:  mongodb://localhost:27017
echo.
echo Press any key to stop all services...
pause >nul

echo.
echo Stopping all services...
taskkill /f /im node.exe 2>nul
taskkill /f /im mongod.exe 2>nul
echo ✅ All services stopped.
pause