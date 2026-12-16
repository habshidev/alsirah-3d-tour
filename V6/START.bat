@echo off
if not exist "%~dp0dist\index.html" (
  echo Extract the entire package before starting.
  pause
  exit /b 1
)
start "" "%~dp0dist\index.html"
