@echo off
title Operation McAloo - Classroom Top 60 Server
cd /d "%~dp0"
echo Starting Operation McAloo Live Classroom Server...
start "" "http://localhost:8080/?mode=dashboard"
python classroom-server.py
pause
