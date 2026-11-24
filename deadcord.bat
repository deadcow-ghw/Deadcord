@echo off
setlocal
cd /d "%~dp0"

echo Demarrage de Deadcord...

where electron >nul 2>nul
if %ERRORLEVEL% equ 0 (
    start "" electron . %*
    exit /b 0
)

if exist "%LOCALAPPDATA%\Programs\electron\electron.exe" (
    start "" "%LOCALAPPDATA%\Programs\electron\electron.exe" . %*
    exit /b 0
)

if exist "%ProgramFiles%\Electron\electron.exe" (
    start "" "%ProgramFiles%\Electron\electron.exe" . %*
    exit /b 0
)

echo [!] Electron n'a pas ete trouve dans le PATH.
echo Installez Electron via 'npm install -g electron' ou lancez install.ps1 dans PowerShell.
pause
