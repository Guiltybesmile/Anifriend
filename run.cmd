@echo off
chcp 65001 >nul
title AniFriend - Share with Friends
cd /d "%~dp0"

node scripts/share.js

pause
