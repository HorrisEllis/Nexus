@echo off
rem CA9 c's way back (2026-12-04): removes COS (the Emerge service manager) and installs NexusCOS again from cos-svc.exe and its config
rem (data\cos-service\service.json, unchanged by the switch). Only for when COS does not come up. It asks for administrator rights.
rem Every answer goes to cos\data\service\switch-back-result.txt.
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
  exit /b
)
cd /d "%~dp0..\..\.."
if not exist "cos\data\service" mkdir "cos\data\service"
set "OUT=%CD%\cos\data\service\switch-back-result.txt"
echo Switch COS back to NexusCOS, %date% %time% > "%OUT%"
echo == stop and remove COS (the stop asks COS to shut down, up to 60 s) >> "%OUT%"
emerge\emerge\lang\native\bin\emerge.exe cos\app\service-host\cos.service.eg --do remove >> "%OUT%" 2>&1
timeout /t 3 /nobreak >nul
echo == install NexusCOS (cos-svc.exe) >> "%OUT%"
cos\app\bin\cos-svc.exe install data\cos-service\service.json >> "%OUT%" 2>&1
sc.exe start NexusCOS >> "%OUT%" 2>&1
timeout /t 10 /nobreak >nul
sc.exe query NexusCOS >> "%OUT%" 2>&1
type "%OUT%"
echo.
echo Done. NexusCOS is back.
pause
