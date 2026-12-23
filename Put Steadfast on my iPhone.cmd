@echo off
setlocal
title Steadfast to iPhone
cd /d "%~dp0"
set EAS_NO_VCS=1
echo.
echo  This builds Steadfast in the cloud and sends it to TestFlight on your iPhone.
echo  You need two accounts first:
echo    1. Apple Developer Program, approved   https://developer.apple.com/programs/enroll
echo    2. Expo, free                          https://expo.dev/signup
echo.
echo  It asks for your Expo sign-in, then your Apple sign-in and code.
echo  To any other question, press Enter to take the suggested answer.
echo.
pause

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Installing Node.js, which the build tools need...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  set "PATH=%ProgramFiles%\nodejs;%PATH%"
)
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js did not install. Get it from https://nodejs.org, then open this file again.
  goto end
)

echo.
echo  Step 1 of 3: getting the app's parts. This takes a few minutes the first time.
call npm ci --no-audit --no-fund
if errorlevel 1 goto failed

echo.
echo  Step 2 of 3: signing in to Expo.
call npx --yes eas-cli@28 whoami >nul 2>nul
if errorlevel 1 call npx --yes eas-cli@28 login
if errorlevel 1 goto failed
findstr /c:"projectId" app.json >nul
if errorlevel 1 call npx --yes eas-cli@28 init --non-interactive --force
if errorlevel 1 goto failed

echo.
echo  Step 3 of 3: building and sending to Apple. You can leave this window open and walk away
echo  once it says the build is in the queue.
call npx --yes eas-cli@28 build --platform ios --profile production --auto-submit
if errorlevel 1 goto failed
echo.
echo  Done. Apple needs a little while to process it. Then open TestFlight on your iPhone.
goto end

:failed
echo.
echo  It stopped before finishing. Copy the red text above and paste it to Claude.
:end
echo.
pause
