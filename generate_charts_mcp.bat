@echo off
chcp 65001 >nul
echo 运行MCP调用链测试...
echo 调用链: MCP Client → MCP Server → VIS_REQUEST_SERVER → 图片下载
echo.

node test_charts.js --mcp

pause
