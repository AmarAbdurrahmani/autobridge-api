@echo off
rem Creates the GitHub repository, pushes the code and deploys to Vercel.
setlocal
title AutoBridge API deploy
cd /d "%~dp0"

set "OWNER=AmarAbdurrahmani"
set "REPO=%OWNER%/autobridge-api"
set "WHO="

where git >nul 2>&1 || goto no_git
where node >nul 2>&1 || goto no_node
where gh >nul 2>&1 || goto no_gh

echo [1/3] GitHub sign-in
gh auth status --hostname github.com >nul 2>&1
if errorlevel 1 gh auth login --hostname github.com --git-protocol https --web
if errorlevel 1 goto failed
for /f "delims=" %%u in ('gh api user --jq .login') do set "WHO=%%u"
if /i not "%WHO%"=="%OWNER%" goto wrong_user
gh auth setup-git --hostname github.com

echo [2/3] Pushing to github.com/%REPO%
if exist .git goto has_git
git init -b main || goto failed
git add . || goto failed
git commit -m "feat: initial AutoBridge API glassmorphism web app" || goto failed
:has_git
gh repo view %REPO% >nul 2>&1
if errorlevel 1 goto create_repo
git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git
git push -u origin HEAD || goto failed
goto vercel
:create_repo
gh repo create %REPO% --public --source=. --remote=origin --push || goto failed

:vercel
echo [3/3] Deploying to Vercel
call npx --yes vercel@latest whoami
if errorlevel 1 call npx --yes vercel@latest login
if errorlevel 1 goto failed
call npx --yes vercel@latest link --yes
if errorlevel 1 goto failed
rem Creates the key secret on the first run. Later runs keep the existing one.
node -p "require('crypto').randomBytes(32).toString('hex')" | npx --yes vercel@latest env add KEY_SECRET production >nul 2>&1
call npx --yes vercel@latest --prod --yes
if errorlevel 1 goto failed

echo.
echo Done. Code: https://github.com/%REPO%
echo The live address is the Production URL printed above.
pause
exit /b 0

:no_git
echo Git is missing. Install it with:  winget install Git.Git
goto stop
:no_node
echo Node.js is missing. Install it with:  winget install OpenJS.NodeJS.LTS
goto stop
:no_gh
echo GitHub CLI is missing. Install it with:  winget install GitHub.cli
goto stop
:wrong_user
echo GitHub is signed in as "%WHO%", not %OWNER%.
echo Run:  gh auth login    then:  gh auth switch --user %OWNER%
goto stop
:failed
echo.
echo Something went wrong. The message above says what.
:stop
echo Then double-click deploy.bat again.
pause
exit /b 1
