@echo off
rem Start Clear Glass Lite (clear-glass/lite, an Electron app). The first time it downloads Electron (tens of MB): leave this window open until the app appears.
cd /d "%~dp0"
if not exist node_modules\electron (
  echo Installing Clear Glass Lite the first time, please wait...
  call npm install
  if errorlevel 1 (echo The install did not finish. Check the internet connection and open this again. & pause & exit /b 1)
)
call npm start
if errorlevel 1 pause
