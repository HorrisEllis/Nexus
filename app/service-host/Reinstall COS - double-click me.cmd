@echo off
rem COS's service installed again, so it runs the newest service manager from cos.service.eg beside this file (0.60.702: the pulse layer:
rem COS and every system it starts beat one packet each, measured against their own baselines). James, 2026-12-04: "just continue. we need the
rem pipeline working." It asks for administrator rights (the Windows prompt). Nexus stops while it reinstalls (COS is asked to shut down, up to
rem 60 s). Every answer goes to cos\data\service\reinstall-result.txt.
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
  exit /b
)
cd /d "%~dp0..\..\.."
if not exist "cos\data\service" mkdir "cos\data\service"
set "OUT=%CD%\cos\data\service\reinstall-result.txt"
echo Reinstall COS, %date% %time% > "%OUT%"
echo == stop COS (it asks COS to shut down; waiting up to 90 s) >> "%OUT%"
sc.exe stop COS >> "%OUT%" 2>&1
set /a N=0
:wait_stop
sc.exe query COS | find "STOPPED" >nul 2>&1
if not errorlevel 1 goto stopped
set /a N+=1
if %N% geq 90 goto stopped
timeout /t 1 /nobreak >nul
goto wait_stop
:stopped
sc.exe query COS >> "%OUT%" 2>&1
echo == remove COS >> "%OUT%"
sc.exe delete COS >> "%OUT%" 2>&1
timeout /t 3 /nobreak >nul
echo == install COS (emerge.exe cos.service.eg --do install) >> "%OUT%"
emerge\emerge\lang\native\bin\emerge.exe cos\app\service-host\cos.service.eg --do install >> "%OUT%" 2>&1
echo == start COS >> "%OUT%"
sc.exe start COS >> "%OUT%" 2>&1
echo waiting 45 s for COS and its first beats ...
timeout /t 45 /nobreak >nul
echo == COS after 45 s >> "%OUT%"
emerge\emerge\lang\native\bin\emerge.exe cos\app\service-host\cos.service.eg --do status >> "%OUT%" 2>&1
echo. >> "%OUT%"
echo == what the pulse heard (cos\data\service\COS.pulse: one line per system) >> "%OUT%"
type "cos\data\service\COS.pulse" >> "%OUT%" 2>&1
type "%OUT%"
echo.
echo Done. Check Services: COS, Running. If it is not running, double-click "Switch back to NexusCOS - double-click me.cmd".
pause
