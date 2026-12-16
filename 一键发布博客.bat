@echo off
chcp 65001 >nul
setlocal

cd /d "%~dp0"

echo ====================================
echo       个人博客智能一键发布
echo ====================================
echo.

:: 检查是否处于 Git 仓库
git rev-parse --is-inside-work-tree >nul 2>&1
if errorlevel 1 goto not_repo

:: 检查是否有未完成的变基
if exist ".git\rebase-merge" goto rebase_pending
if exist ".git\rebase-apply" goto rebase_pending

:: 确认当前分支
set "branch="
for /f "delims=" %%b in ('git branch --show-current') do set "branch=%%b"

if not "%branch%"=="main" goto wrong_branch

echo [1/5] 检查本地文件变化...

git add .
if errorlevel 1 goto failed

set "hasChanges="

for /f "delims=" %%i in ('git status --porcelain') do set "hasChanges=1"

if defined hasChanges goto commit_changes

echo 没有新的文件修改。
echo 继续检查是否有上次未上传的提交...
goto sync_remote


:commit_changes

echo.
set "msg="
set /p "msg=请输入本次更新说明（直接回车使用默认说明）："

if not defined msg set "msg=更新博客"

echo.
echo [2/5] 正在提交本地修改...

git commit -m "%msg%"
if errorlevel 1 goto failed


:sync_remote

echo.
echo [3/5] 正在获取 GitHub 最新版本...

git fetch origin
if errorlevel 1 goto failed

echo.
echo [4/5] 正在同步远程更新...

git rebase origin/main
if errorlevel 1 goto rebase_failed

echo.
echo [5/5] 正在上传到 GitHub...

git push origin main
if errorlevel 1 goto failed

echo.
echo ====================================
echo       博客上传成功！
echo ====================================
echo.
echo 请等待 GitHub Actions 自动部署完成。
echo.
pause
exit /b 0


:rebase_failed

echo.
echo ====================================
echo       远程同步遇到问题
echo ====================================
echo.
echo 可能存在代码冲突。
echo 请不要重复运行脚本，也不要强制推送。
echo.
echo 请在 VS Code 终端执行：
echo git status
echo.
echo 查看冲突文件后再进行处理。
echo.
echo 如果确认需要取消本次变基：
echo git rebase --abort
echo.
pause
exit /b 1


:rebase_pending

echo.
echo 检测到上次存在未完成的 Git 变基操作。
echo 请先检查冲突，不要重复运行发布脚本。
pause
exit /b 1


:wrong_branch

echo.
echo 当前分支不是 main，请检查 Git 分支。
pause
exit /b 1


:not_repo

echo.
echo 当前目录不是 Git 仓库！
pause
exit /b 1


:failed

echo.
echo ====================================
echo       发布失败
echo ====================================
echo.
echo 请检查上方具体错误信息。
pause
exit /b 1