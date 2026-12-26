@echo off
setlocal
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" setup_keys.py
) else (
    py setup_keys.py
)
echo Restart the Qanoon AI server after changing the keys.
pause
