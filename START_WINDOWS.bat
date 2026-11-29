@echo off
cd /d "%~dp0"
where py >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Python Launcher not found. Install Python 3.11 or later.
    pause
    exit /b 1
)
if not exist .venv\Scripts\python.exe py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
if not exist .env copy .env.example .env >nul
echo.
echo Open http://127.0.0.1:8000 in your browser.
echo To enable real AI: fill ANTHROPIC_API_KEY or GEMINI_API_KEY in .env then restart.
echo.
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
pause
