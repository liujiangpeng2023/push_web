#!/bin/bash
# 日志监控系统一键部署脚本
# 支持Docker和传统部署两种方式

set -e

echo "🚀 日志监控系统一键部署"
echo "=========================="

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then 
    echo "❌ 请使用root权限运行: sudo bash deploy.sh"
    exit 1
fi

# 选择部署方式
echo "请选择部署方式:"
echo "1) Docker部署 (推荐)"
echo "2) 传统部署"
read -p "请输入选择 (1-2): " choice

case $choice in
    1)
        echo "🐳 开始Docker部署..."
        
        # 安装Docker
        if ! command -v docker &> /dev/null; then
            echo "📦 安装Docker..."
            curl -fsSL https://get.docker.com -o get-docker.sh
            sh get-docker.sh
            systemctl start docker
            systemctl enable docker
        fi
        
        # 安装Docker Compose
        if ! command -v docker-compose &> /dev/null; then
            echo "📦 安装Docker Compose..."
            curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            chmod +x /usr/local/bin/docker-compose
        fi
        
        # 构建并启动服务
        echo "🔨 构建Docker镜像..."
        docker-compose build
        
        echo "🚀 启动服务..."
        docker-compose up -d
        
        echo "✅ Docker部署完成!"
        echo "🌐 访问地址: http://$(hostname -I | awk '{print $1}'):5555"
        ;;
        
    2)
        echo "⚙️ 开始传统部署..."
        
        # 更新系统
        echo "📦 更新系统包..."
        apt update -y
        apt install -y curl wget unzip ufw
        
        # 安装Node.js
        if ! command -v node &> /dev/null; then
            echo "📦 安装Node.js..."
            curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
            apt install -y nodejs
        fi
        
        # 安装PM2
        if ! command -v pm2 &> /dev/null; then
            echo "📦 安装PM2..."
            npm install -g pm2
        fi
        
        # 安装项目依赖
        echo "📦 安装项目依赖..."
        npm install
        
        # 配置防火墙
        echo "🔥 配置防火墙..."
        ufw allow 22/tcp
        ufw allow 5555/tcp
        ufw --force enable
        
        # 启动服务
        echo "🚀 启动服务..."
        pm2 start simple_server.js --name "log-system"
        pm2 save
        
        # 设置开机自启
        echo "⚙️ 设置开机自启..."
        pm2 startup systemd -u root --hp /root
        
        echo "✅ 传统部署完成!"
        echo "🌐 访问地址: http://$(hostname -I | awk '{print $1}'):5555"
        ;;
        
    *)
        echo "❌ 无效选择"
        exit 1
        ;;
esac

echo ""
echo "🎉 部署完成!"
echo "📋 管理命令:"
if [ "$choice" = "1" ]; then
    echo "  查看状态: docker-compose ps"
    echo "  查看日志: docker-compose logs -f"
    echo "  停止服务: docker-compose down"
    echo "  重启服务: docker-compose restart"
else
    echo "  查看状态: pm2 status"
    echo "  查看日志: pm2 logs log-system"
    echo "  停止服务: pm2 stop log-system"
    echo "  重启服务: pm2 restart log-system"
fi
echo ""
echo "📱 推送测试: python3 push_client.py"