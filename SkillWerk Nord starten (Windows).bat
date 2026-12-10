@echo off
REM SkillWerk Nord - Start unter Windows
REM Startet den lokalen Server (serve.py) und oeffnet die Anwendung im Browser.
cd /d "%~dp0"
set PY=
where py >nul 2>nul && set PY=py
if not defined PY where python >nul 2>nul && set PY=python
if not defined PY (
  echo Python wurde nicht gefunden.
  echo Bitte Python 3 von https://www.python.org/downloads/ installieren
  echo und dabei "Add python.exe to PATH" anhaken. Danach diese Datei erneut starten.
  pause
  exit /b 1
)
start "SkillWerk Nord Server" /min %PY% serve.py
timeout /t 2 /nobreak >nul
start "" http://localhost:8080
