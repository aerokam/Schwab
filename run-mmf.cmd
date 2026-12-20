@echo off
REM run-mmf.cmd - fetches Schwab money market fund yields and writes misc/SchwabMmfYields.csv to R2.
REM Triggered daily by the SchwabMmfYields task (setup-task.ps1).
set REPO=C:\Users\aerok\projects\Schwab
set LOG=%REPO%\logs\mmf.log
set NODE="C:\Program Files\nodejs\node.exe"
if not exist "%REPO%\logs" mkdir "%REPO%\logs"
echo [%DATE% %TIME%] Fetching Schwab MMF yields... >> "%LOG%"
cd /d "%REPO%"
%NODE% --env-file=C:\Users\aerok\projects\Treasuries\.env fetch-mmf.mjs >> "%LOG%" 2>&1
set RC=%ERRORLEVEL%
echo [%DATE% %TIME%] Exit code %RC% >> "%LOG%"
echo. >> "%LOG%"
exit /b %RC%
