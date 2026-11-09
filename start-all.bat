@echo off
title Launch PaveTrack Full-Stack Application
color 0E
echo ===================================================
echo Launching PaveTrack Full Stack (Backend + Frontend)
echo ===================================================
start "PaveTrack Backend" "C:\PaveTrack 2\start-backend.bat"
timeout /t 2 /nobreak >nul
start "PaveTrack Frontend" "C:\PaveTrack 2\start-frontend.bat"
timeout /t 3 /nobreak >nul
echo Opening browser to http://localhost:5173 ...
start http://localhost:5173
echo ===================================================
echo Application started! Keep the two terminal windows open.
echo ===================================================
