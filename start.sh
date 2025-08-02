#!/bin/bash
# 本地开发启动脚本

echo "🚀 启动日志监控系统 (开发模式)"
echo "================================"

# 检查Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 请先安装Node.js"
    exit 1
fi

# 安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
fi

# 启动服务器
echo "🌐 启动服务器..."
echo "访问地址: http://localhost:5555"
echo "按 Ctrl+C 停止服务"
echo "================================"

node simple_server.js