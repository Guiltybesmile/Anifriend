@echo off
chcp 65001 >nul
title AniFriend - แชร์ให้เพื่อนดู
cd /d "%~dp0"

node scripts/share.js

pause
