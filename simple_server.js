const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

// 日志存储
let logs = [];
const MAX_LOGS = 1000;
const LOG_FILE = path.join(__dirname, 'logs.json');

// 加载已有日志
function loadLogs() {
    try {
        const data = fs.readFileSync(LOG_FILE, 'utf8');
        logs = JSON.parse(data);
        console.log(`加载了 ${logs.length} 条历史日志`);
    } catch (error) {
        console.log('没有找到历史日志文件，从空开始');
        logs = [];
    }
}

// 保存日志到文件
function saveLogs() {
    try {
        fs.writeFileSync(LOG_FILE, JSON.stringify(logs, null, 2));
    } catch (error) {
        console.error('保存日志失败:', error);
    }
}

// 获取文件MIME类型
function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
        '.html': 'text/html',
        '.css': 'text/css',
        '.js': 'application/javascript',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.gif': 'image/gif',
        '.ico': 'image/x-icon'
    };
    return mimeTypes[ext] || 'text/plain';
}

// 处理静态文件
function serveStaticFile(res, filePath) {
    try {
        const fullPath = path.join(__dirname, filePath);
        const data = fs.readFileSync(fullPath);
        const mimeType = getMimeType(filePath);
        
        res.writeHead(200, {
            'Content-Type': mimeType,
            'Access-Control-Allow-Origin': '*'
        });
        res.end(data);
    } catch (error) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('文件未找到');
    }
}

// 处理API请求
function handleAPI(req, res, pathname) {
    // 设置CORS头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (pathname === '/api/logs' && req.method === 'GET') {
        // 获取日志列表
        const urlParts = url.parse(req.url, true);
        const query = urlParts.query;
        
        let filteredLogs = logs;
        
        // 按级别过滤
        if (query.level && query.level !== 'all') {
            filteredLogs = filteredLogs.filter(log => log.level === query.level);
        }
        
        // 限制数量
        const limit = parseInt(query.limit) || 100;
        const limitedLogs = filteredLogs.slice(0, limit);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(limitedLogs));
        
    } else if (pathname === '/api/logs' && req.method === 'POST') {
        // 推送新日志
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { message, level = 'info', source = '脚本', metadata = {} } = data;
                
                if (!message) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: '消息内容不能为空' }));
                    return;
                }
                
                const logEntry = {
                    id: Date.now() + Math.random(),
                    timestamp: new Date().toISOString(),
                    message: message.toString(),
                    level: level.toLowerCase(),
                    source,
                    metadata
                };
                
                logs.unshift(logEntry);
                
                if (logs.length > MAX_LOGS) {
                    logs = logs.slice(0, MAX_LOGS);
                }
                
                saveLogs();
                
                console.log(`[${logEntry.level.toUpperCase()}] ${logEntry.message}`);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    message: '日志推送成功',
                    logId: logEntry.id 
                }));
                
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: '请求数据格式错误' }));
            }
        });
        
    } else if (pathname === '/api/logs/batch' && req.method === 'POST') {
        // 批量推送日志
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const { logs: batchLogs } = data;
                
                if (!Array.isArray(batchLogs)) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: '日志数据必须是数组格式' }));
                    return;
                }
                
                const processedLogs = batchLogs.map(log => ({
                    id: Date.now() + Math.random(),
                    timestamp: log.timestamp || new Date().toISOString(),
                    message: log.message?.toString() || '',
                    level: (log.level || 'info').toLowerCase(),
                    source: log.source || '脚本',
                    metadata: log.metadata || {}
                }));
                
                logs.unshift(...processedLogs);
                
                if (logs.length > MAX_LOGS) {
                    logs = logs.slice(0, MAX_LOGS);
                }
                
                saveLogs();
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    message: `成功推送 ${processedLogs.length} 条日志`,
                    count: processedLogs.length 
                }));
                
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: '请求数据格式错误' }));
            }
        });
        
    } else if (pathname === '/api/logs' && req.method === 'DELETE') {
        // 清空日志
        logs = [];
        saveLogs();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: '日志已清空' }));
        
    } else if (pathname === '/api/logs/stats' && req.method === 'GET') {
        // 获取日志统计
        const stats = {
            total: logs.length,
            info: logs.filter(log => log.level === 'info').length,
            success: logs.filter(log => log.level === 'success').length,
            warning: logs.filter(log => log.level === 'warning').length,
            error: logs.filter(log => log.level === 'error').length
        };
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(stats));
        
    } else if (pathname === '/api/health' && req.method === 'GET') {
        // 健康检查
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            status: 'ok', 
            timestamp: new Date().toISOString(),
            logsCount: logs.length 
        }));
        
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'API接口不存在' }));
    }
}

// 创建HTTP服务器
const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url);
    const pathname = parsedUrl.pathname;
    
    if (pathname.startsWith('/api/')) {
        handleAPI(req, res, pathname);
    } else if (pathname === '/') {
        serveStaticFile(res, 'index.html');
    } else {
        serveStaticFile(res, pathname);
    }
});

// 启动服务器
const PORT = process.env.PORT || 5555;

loadLogs();

server.listen(PORT, () => {
    console.log(`🚀 日志系统服务器启动成功`);
    console.log(`📱 前端访问地址: http://localhost:${PORT}`);
    console.log(`🔗 API接口地址: http://localhost:${PORT}/api`);
    console.log(`📝 推送接口: POST http://localhost:${PORT}/api/logs`);
    console.log('');
    console.log('📋 API使用示例:');
    console.log('curl -X POST http://localhost:3000/api/logs \\');
    console.log('  -H "Content-Type: application/json" \\');
    console.log('  -d \'{"message":"测试日志","level":"info","source":"我的脚本"}\'');
    console.log('');
    console.log('✅ 服务器已就绪，无需额外依赖包！');
});