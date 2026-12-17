@echo off
rem Open Idearium in its own window, no Clear Glass. James Brooks, 2026-12-16: "i need to be able to open ideariums ui without clearglass."
rem Idearium is RAID's module: COS starts it (COS > raid > Start all). This only opens its window at http://127.0.0.1:4800/
where msedge >nul 2>nul && (start "" msedge --app=http://127.0.0.1:4800/ & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=http://127.0.0.1:4800/ & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=http://127.0.0.1:4800/ & exit /b)
start "" http://127.0.0.1:4800/
