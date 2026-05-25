@echo off
setlocal enabledelayedexpansion

echo.
echo 0x1A71019F    Crypto Planet - Starting Application
echo.

REM Check if node_modules exist in backend
if not exist "backend\node_modules" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
)

REM Check if node_modules exist in frontend
if not exist "frontend\node_modules" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
)

REM Start backend in new window
echo Starting backend server...
cd backend
start "Crypto Planet Backend" cmd /k npm start
cd ..

REM Wait a bit for backend to start
timeout /t 3 /nobreak

REM Start frontend in new window
echo Starting frontend server...
cd frontend
start "Crypto Planet Frontend" cmd /k npm start
cd ..

echo.
echo [SUCCESS] Application started!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Demo Accounts:
echo   Admin:  admin@example.com / admin123
echo   Trader: trader@example.com / trader123
echo   Viewer: viewer@example.com / viewer123
echo.
echo Close the command windows to stop the servers.
