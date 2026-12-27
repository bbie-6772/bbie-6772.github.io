@echo off
chcp 65001 >nul
title 글 검토 편집기
python "%~dp0review.py" %*
if errorlevel 1 pause
