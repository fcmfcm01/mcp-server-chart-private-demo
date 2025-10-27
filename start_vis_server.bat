@echo off
chcp 65001 >nul
echo ==========================================
echo 启动 VIS_REQUEST_SERVER 服务
echo ==========================================

cd /d "%~dp0gpt_vis_ssr"

echo 检查 Node.js 环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo 检查依赖包...
if not exist "node_modules" (
    echo 安装依赖包...
    npm install
    if %errorlevel% neq 0 (
        echo 错误: 依赖包安装失败
        pause
        exit /b 1
    )
)

echo 启动 VIS_REQUEST_SERVER 服务...
echo 服务地址: http://localhost:3000
echo 按 Ctrl+C 停止服务
echo ==========================================

REM 启动服务并保持窗口打开
node index.js

pause
