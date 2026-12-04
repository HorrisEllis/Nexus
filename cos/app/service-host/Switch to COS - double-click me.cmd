@echo off
rem CA9 c (2026-12-04). James: "yes the service. thats what runs the system." · "no  it needs to be COS not nexus cos." · "i told you rebuild.
rem like it needs to be removed and replaced". This removes the old service NexusCOS (cos-svc.exe) and puts COS in its place: the same Nexus
rem (node and the autopilot), kept running by the Emerge service manager from cos.service.eg beside this file.
rem It asks for administrator rights (the Windows prompt). Nexus stops while it switches (NexusCOS asks COS to shut down, up to 60 s).
rem Every answer goes to cos\data\service\switch-result.txt. If COS does not come up, double-click "Switch back to NexusCOS - double-click me.cmd".
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'"
  exit /b
)
cd /d "%~dp0..\..\.."
if not exist "cos\data\service" mkdir "cos\data\service"
set "OUT=%CD%\cos\data\service\switch-result.txt"
echo Switch NexusCOS to COS, %date% %time% > "%OUT%"
echo. >> "%OUT%"
echo == before >> "%OUT%"
sc.exe query NexusCOS >> "%OUT%" 2>&1
sc.exe query COS >> "%OUT%" 2>&1
echo == stop NexusCOS (it asks COS to shut down; waiting up to 90 s) >> "%OUT%"
sc.exe stop NexusCOS >> "%OUT%" 2>&1
set /a N=0
:wait_old
sc.exe query NexusCOS | find "STOPPED" >nul 2>&1
if not errorlevel 1 goto old_stopped
sc.exe query NexusCOS >nul 2>&1
if errorlevel 1 goto old_stopped
set /a N+=1
if %N% geq 90 goto old_stopped
timeout /t 1 /nobreak >nul
goto wait_old
:old_stopped
sc.exe query NexusCOS >> "%OUT%" 2>&1
echo == remove NexusCOS >> "%OUT%"
sc.exe delete NexusCOS >> "%OUT%" 2>&1
timeout /t 3 /nobreak >nul
echo == install COS (the service kind's own: emerge.exe cos.service.eg --do install) >> "%OUT%"
emerge\emerge\lang\native\bin\emerge.exe cos\app\service-host\cos.service.eg --do install >> "%OUT%" 2>&1
echo == start COS >> "%OUT%"
sc.exe start COS >> "%OUT%" 2>&1
timeout /t 20 /nobreak >nul
echo == COS after 20 s >> "%OUT%"
emerge\emerge\lang\native\bin\emerge.exe cos\app\service-host\cos.service.eg --do status >> "%OUT%" 2>&1
echo. >> "%OUT%"
echo == what Nexus wrote (the last 30 lines of cos\data\service\COS.out) >> "%OUT%"
powershell -NoProfile -Command "Get-Content -Tail 30 'cos\data\service\COS.out'" >> "%OUT%" 2>&1
type "%OUT%"
echo.
echo Done. COS is the service now (check Services: COS, Running). If it is not running, double-click "Switch back to NexusCOS - double-click me.cmd".
pause
