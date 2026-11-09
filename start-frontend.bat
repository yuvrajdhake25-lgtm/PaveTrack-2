@echo off
title PaveTrack Frontend Server (Vite)
color 0B
cd /d "C:\PaveTrack 2\frontend"
echo ===================================================
echo Starting PaveTrack Frontend on http://localhost:5173
echo ===================================================
npm run dev -- --port 5173
pause
