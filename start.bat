@echo off
echo ============================================
echo   ProofPass - Privacy-First Identity Platform
echo ============================================
echo.
echo Starting backend server...
start "ProofPass Backend" cmd /k "cd /d %~dp0server && npm run dev"
timeout /t 3 /nobreak > nul
echo Starting frontend dev server...
start "ProofPass Frontend" cmd /k "cd /d %~dp0client && npm run dev"
echo.
echo ============================================
echo  Backend:  http://localhost:4000
echo  Frontend: http://localhost:5173
echo.
echo Configure server\.env and start MongoDB before launching.
echo ============================================
echo.
pause
