@echo off
title PaveTrack Backend Server (FastAPI)
color 0A
cd /d "C:\PaveTrack 2\backend"
echo ===================================================
echo Starting PaveTrack Backend API on http://localhost:8000
echo ===================================================
"C:\Users\Yuvraj\AppData\Local\Programs\Python\Python314\python.exe" -m uvicorn main:app --reload --port 8000
pause
