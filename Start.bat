@echo off
cd /d "%~dp0"
title PhotoshopSlave — AI Photoshop Agent
color 0B

echo.
echo  =============================================================
echo    PhotoshopSlave — AI Photoshop Agent
echo    Powered by @alisaitteke/photoshop-mcp
echo  =============================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo  [ERROR] Node.js was not found in PATH!
    echo  Please install Node.js 18 or newer from https://nodejs.org
    echo.
    pause
    exit /b 1
)

echo  [OK] Node.js detected.
echo  [INFO] Starting PhotoshopSlave server...
echo  [INFO] Once started, your browser will open http://localhost:5000
echo  -------------------------------------------------------------
echo.

node server.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo  [ERROR] Server exited with error code %ERRORLEVEL%.
    pause
)
