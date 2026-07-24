@echo off
chcp 65001 >nul
echo start-tms
cd /d "%~dp0"
npm run dev
pause
