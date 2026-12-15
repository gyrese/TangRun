@echo off
setlocal
cd /d "%~dp0"
title TangRun - Tests Wi-Fi
echo Preparation de TangRun...
call npm.cmd run build
if errorlevel 1 goto failed
node scripts\tangrun-wifi.mjs
if not errorlevel 1 exit /b 0
:failed
echo Le lancement a echoue. Conserve le message ci-dessus.
pause
