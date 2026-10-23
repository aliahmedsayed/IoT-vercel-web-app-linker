@echo off
set "PATH=%LOCALAPPDATA%\Programs\Git\cmd;%LOCALAPPDATA%\Programs\Git\bin;%PATH%"
echo ========================================================
echo   Smart Pocket — Dual Remote Push
echo ========================================================
echo.
echo [1/2] Pushing to Shared Team Repo (feature/dashboard)...
git push origin
echo.
echo [2/2] Pushing to Personal Repo (main)...
git push personal
echo.
echo ========================================================
echo   Both Remotes Updated Successfully!
echo ========================================================
pause
