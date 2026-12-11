@echo off
chcp 65001 >nul
net session >nul 2>&1
if errorlevel 1 (
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
echo 심즈4 지킴이를 설치하는 중...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0sims4-keeper.ps1" -Install
echo.
echo 끝났어요. 이제 게임이 꺼져 있을 때 1분마다 smsm 게임 설정과 플럼밥 숨김을 지켜요.
pause
