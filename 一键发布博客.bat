@echo off
chcp 65001 >nul

cd /d "%~dp0"

echo ============================
echo       个人博客一键发布
echo ============================

echo.
echo 正在检查文件变化...

git add .

if errorlevel 1 goto failed

set "hasChanges="

for /f "delims=" %%i in ('git status --porcelain') do set "hasChanges=1"

if not defined hasChanges goto no_changes

echo.
set /p "msg=请输入本次更新说明（直接回车使用默认说明）："

if not defined msg set "msg=更新博客"

echo.
echo 正在提交...

git commit -m "%msg%"

if errorlevel 1 goto failed

echo.
echo 正在上传到 GitHub...

git push

if errorlevel 1 goto failed

echo.
echo ============================
echo       博客发布成功！
echo ============================

pause
exit /b 0

:no_changes
echo.
echo 没有发现需要发布的新内容。
pause
exit /b 0

:failed
echo.
echo 发布失败，请检查上面的错误信息。
pause
exit /b 1