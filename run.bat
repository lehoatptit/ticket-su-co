@echo off
chcp 65001 >nul
cd /d %~dp0
if not exist .venv (
  echo Dang cai dat lan dau...
  python -m venv .venv
  .venv\Scripts\pip install -r requirements.txt
)
echo Mo trinh duyet: http://localhost:5000
start "" http://localhost:5000
.venv\Scripts\python app.py
pause
