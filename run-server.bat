@echo off
echo.
echo Starting StreamMW Server...
echo.
echo Server will be available at: http://localhost:8000
echo Press Ctrl+C to stop the server
echo.
cd /d "%~dp0"
node server.js
pause