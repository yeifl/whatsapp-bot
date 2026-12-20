@echo off
chcp 65001 >nul
title NexusBot - WhatsApp Bot
set "PATH=C:\Program Files\nodejs;%LOCALAPPDATA%\Microsoft\WinGet\Links;%PATH%"
echo ========================================
echo    Iniciando Bot de WhatsApp...
echo ========================================
cd /d "%~dp0"
call npm.cmd start
pause
