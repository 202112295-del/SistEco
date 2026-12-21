@echo off
setlocal
cd /d "%~dp0"
echo Iniciando EconoTasa...
echo Abre http://localhost:3000 cuando el servidor indique que esta disponible.
echo Para detener el servidor, pulsa Ctrl+C.
call npm.cmd start
pause
