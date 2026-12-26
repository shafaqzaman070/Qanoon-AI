@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
    echo Python is required for Gemini and Grok. Install Python 3.11 or 3.12 from python.org.
    echo You can still open Qanoon_AI_Multilingual.html for offline search.
    pause
    exit /b 1
)
if not exist ".venv\Scripts\python.exe" (
    py -m venv .venv
    if errorlevel 1 goto failed
)
if not exist ".venv\cloud-ready" (
    ".venv\Scripts\python.exe" -m pip install -r requirements-cloud.txt
    if errorlevel 1 goto failed
    echo ready>".venv\cloud-ready"
)
if not exist ".env" (
    ".venv\Scripts\python.exe" setup_keys.py
    if errorlevel 1 goto failed
)
".venv\Scripts\python.exe" server.py
pause
exit /b
:failed
echo Setup failed. Check the messages above and README.md.
pause
exit /b 1
