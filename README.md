# 实时日志监控系统

一个轻量级的实时日志监控系统，支持Web界面查看和API推送日志数据。

## 🌟 功能特点

- 🌐 **Web界面** - 美观的实时日志显示界面
- 📡 **API推送** - 支持HTTP API推送日志数据
- 🔄 **实时更新** - 自动刷新显示最新日志
- 🎯 **级别筛选** - 支持按日志级别筛选显示
- 📊 **统计信息** - 显示各级别日志数量统计
- 💾 **持久化** - 日志数据自动保存到文件
- 🐳 **Docker支持** - 支持Docker容器化部署
- ⚡ **零依赖** - 基于Node.js原生模块，无需额外依赖

## 🚀 快速开始

### 方式一：直接运行

```bash
# 克隆项目
git clone <repository-url>
cd log-system

# 启动服务 (Linux/Mac)
bash start.sh

# 启动服务 (Windows)
start.bat

# 或直接运行
node simple_server.js
```

### 方式二：Docker部署

```bash
# 使用Docker Compose
docker-compose up -d

# 或手动构建
docker build -t log-system .
docker run -d -p 5555:5555 --name log-system log-system
```

### 方式三：一键部署脚本

```bash
# Linux服务器一键部署
sudo bash deploy.sh
```

## 📖 使用方法

### Web界面访问

访问 `http://localhost:5555` 查看日志监控界面

### API推送日志

#### Python客户端

```python
from push_client import log_info, log_error, log_warning, log_success

# 推送不同级别的日志
log_info("程序启动", "我的应用")
log_success("数据处理完成", "数据模块")
log_warning("内存使用率过高", "系统监控")
log_error("数据库连接失败", "数据库模块")
```

#### HTTP API

```bash
# 推送单条日志
curl -X POST http://localhost:5555/api/logs \
  -H "Content-Type: application/json" \
  -d '{
    "message": "测试日志消息",
    "level": "info",
    "source": "测试脚本"
  }'

# 批量推送日志
curl -X POST http://localhost:5555/api/logs/batch \
  -H "Content-Type: application/json" \
  -d '{
    "logs": [
      {"message": "日志1", "level": "info", "source": "应用A"},
      {"message": "日志2", "level": "error", "source": "应用B"}
    ]
  }'
```

## 📋 API接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/logs` | GET | 获取日志列表 |
| `/api/logs` | POST | 推送单条日志 |
| `/api/logs/batch` | POST | 批量推送日志 |
| `/api/logs` | DELETE | 清空所有日志 |
| `/api/logs/stats` | GET | 获取日志统计信息 |
| `/api/health` | GET | 健康检查 |

## 🎨 日志级别

- `info` - 信息日志 (蓝色)
- `success` - 成功日志 (绿色)
- `warning` - 警告日志 (橙色)
- `error` - 错误日志 (红色)

## ⚙️ 配置说明

### 环境变量

- `PORT` - 服务端口，默认5555

### 配置文件

日志数据保存在 `logs.json` 文件中，最多保存1000条日志记录。

## 🚀 部署说明

### 生产环境部署

1. **使用PM2管理进程**
```bash
npm install -g pm2
pm2 start simple_server.js --name log-system
pm2 save
pm2 startup
```

2. **使用Docker部署**
```bash
docker-compose up -d
```

3. **使用一键部署脚本**
```bash
sudo bash deploy.sh
```

### 反向代理配置

#### Nginx配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5555;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🛠️ 开发说明

### 项目结构

```
├── simple_server.js    # 主服务器文件
├── index.html          # Web界面
├── style.css           # 样式文件
├── script.js           # 前端脚本
├── push_client.py      # Python推送客户端
├── deploy.sh           # 一键部署脚本
├── start.sh            # Linux启动脚本
├── start.bat           # Windows启动脚本
├── Dockerfile          # Docker镜像配置
├── docker-compose.yml  # Docker Compose配置
├── package.json        # Node.js项目配置
└── README.md           # 项目说明
```

### 本地开发

```bash
# 启动开发服务器
node simple_server.js

# 测试推送功能
python3 push_client.py
```

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交Issue
- 发送Pull Request
- 邮件联系

---

**享受实时日志监控的便利！** 🎉