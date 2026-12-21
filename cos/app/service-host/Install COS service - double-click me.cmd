@echo off
rem Install COS service - double-click me.cmd (HR1, docs\2026-11-02-cos-the-application-phasemap.spec)
rem Put it anywhere inside your Nexus folder and run it: it looks upward for cos\app\service-host\cos.service.eg.
rem It installs the Windows service COS, which runs COS's core (cos-core.exe, built here from cos-core.eg first, so what runs is what is in
rem this folder). The old NexusCOS and any COS before are stopped and removed first, so installing again is reinstalling. No node needed.
rem   (no word)  install, then wait for you        quiet   install, no waiting (COS's Settings)        remove [quiet]   take COS away
rem Asks for administrator rights once. Every answer goes to cos\data\service\install-result.txt. (ASCII only: cmd reads this file in the OEM code page.)
setlocal EnableExtensions
set "MODE=install"
set "QUIET="
if /i "%~1"=="remove" set "MODE=remove"
if /i "%~1"=="quiet" set "QUIET=1"
if /i "%~2"=="quiet" set "QUIET=1"

net session >nul 2>&1
if errorlevel 1 (
  if "%~1"=="" (powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0'") else (powershell -NoProfile -Command "Start-Process -Verb RunAs -FilePath '%~f0' -ArgumentList '%~1 %~2'")
  exit /b
)

cd /d "%~dp0"
set /a TRIES=0
:findroot
if exist "cos\app\service-host\cos.service.eg" goto foundroot
set /a TRIES+=1
if %TRIES% geq 8 goto noroot
cd ..
goto findroot
:noroot
echo Could not find your Nexus folder: no cos\app\service-host\cos.service.eg in this folder or any folder above it.
if not defined QUIET pause
exit /b 1
:foundroot
set "EMERGE=emerge\emerge\lang\native\bin\emerge.exe"
set "SPEC=cos\app\service-host\cos.service.eg"
set "CORE=cos\app\service-host\bin\cos-core.exe"
if not exist "cos\data\service" mkdir "cos\data\service"
set "OUT=cos\data\service\install-result.txt"
echo COS service, %MODE%, %date% %time% > "%OUT%"
echo root: %CD% >> "%OUT%"

echo == checks >> "%OUT%"
if not exist "%EMERGE%" (
  echo FAILED: emerge.exe is not at %CD%\%EMERGE%. Update this Nexus folder first.>> "%OUT%"
  goto fail
)
echo ok >> "%OUT%"

echo == COS Setup's work, built here (setup-work\work.eg, HR5): it writes every step to %OUT% >> "%OUT%"
"%EMERGE%" cos\app\service-host\setup-work\work.eg -o cos\app\service-host\bin\cos-setup-work.exe --target windows >> "%OUT%" 2>&1
if errorlevel 1 (
  echo FAILED: COS Setup's work did not build, see above.>> "%OUT%"
  goto fail
)
cos\app\service-host\bin\cos-setup-work.exe %MODE%
if errorlevel 1 goto fail
if not defined QUIET (
  type "%OUT%"
  pause
)
exit /b 0

:fail
if not defined QUIET (
  type "%OUT%"
  echo.
  echo Fix the line marked FAILED, then run this again.
  pause
)
exit /b 1

:waitstop
set /a N=0
:waitloop
sc.exe query %1 | find "STOPPED" >nul 2>&1
if not errorlevel 1 goto :eof
set /a N+=1
if %N% geq 90 goto :eof
timeout /t 1 /nobreak >nul
goto waitloop
