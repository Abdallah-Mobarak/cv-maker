@echo off
rem ============================================
rem  CV Maker launcher: starts the server and
rem  opens the app in your default browser.
rem ============================================
cd /d "%~dp0"

if not exist "client\dist\client\browser\index.html" (
  echo First run: building the app, this takes a minute...
  call npm run build
)

echo Starting CV Maker at http://localhost:3000 ...
echo (Keep this window open. Close it to stop the server.)
node server\index.js --open
