@echo off
chcp 65001 >nul
echo ==========================================
echo MCP Server Chart 本地测试演示
echo ==========================================

echo 检查环境...

REM 检查Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ 未找到Node.js，请先安装Node.js
    echo   下载地址: https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js 已安装

REM 检查依赖
if not exist "node_modules" (
    echo 安装测试依赖...
    npm install
    if %errorlevel% neq 0 (
        echo ✗ 依赖安装失败
        pause
        exit /b 1
    )
)
echo ✓ 依赖已安装

REM 检查VIS_REQUEST_SERVER
if not exist "gpt_vis_ssr\node_modules" (
    echo 安装VIS_REQUEST_SERVER依赖...
    cd gpt_vis_ssr
    npm install
    if %errorlevel% neq 0 (
        echo ✗ VIS_REQUEST_SERVER依赖安装失败
        pause
        exit /b 1
    )
    cd ..
)
echo ✓ VIS_REQUEST_SERVER依赖已安装

echo.
echo 选择操作:
echo 1. 启动VIS_REQUEST_SERVER服务
echo 2. 运行图表生成测试（直接调用）
echo 3. 运行图表生成测试（MCP调用链）
echo 9. 退出
echo.
set /p choice=请输入选择 (1-3,9): 

if "%choice%"=="1" (
    echo 启动VIS_REQUEST_SERVER服务...
    call start_vis_server.bat
) else if "%choice%"=="2" (
    echo 运行图表生成测试（直接调用）...
    node test_charts.js
    pause
) else if "%choice%"=="3" (
    echo 运行图表生成测试（MCP调用链）...
    node test_charts.js --mcp
    pause
) else if "%choice%"=="9" (
    echo 退出
    exit /b 0
) else (
    echo 无效选择
    pause
)

pause
