@echo off
chcp 65001 >nul
echo ==========================================
echo 启动图表生成测试
echo ==========================================

echo 检查Node.js环境...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误: 未找到Node.js，请先安装Node.js
    pause
    exit /b 1
)

echo 启动JavaScript测试脚本...
node test_charts.js

pause
