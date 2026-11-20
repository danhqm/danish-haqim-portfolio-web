@echo off
python "%~dp0preview.py" --open
if errorlevel 1 pause
