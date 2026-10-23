@echo off
echo Starting Smart Pocket Dashboard server...
start http://localhost:8000/dashboard/
powershell -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause
