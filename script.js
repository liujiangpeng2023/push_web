class LogSystem {
    constructor() {
        this.logs = []; // 仅内存临时存储，不持久化
        this.autoScroll = false; // 默认关闭自动滚动，允许用户自由浏览日志
        this.currentFilter = 'all';
        this.maxLogs = 20; // 最多显示20条日志
        // 移除统计相关属性
        this.pollingInterval = null;
        this.timeouts = new Set(); // 用于管理所有定时器
        
        this.init();
        this.startPolling();
    }

    init() {
        this.logContainer = document.getElementById('logContainer');
        
        // 移除状态指示器相关代码
        
        // 初始化时立即尝试获取日志
        this.fetchLogs().then(() => {
            // 确保初始化后立即应用过滤器
            this.filterLogs();
        }).catch((error) => {
            console.error('初始化获取日志失败:', error);
        });
    }

    // 清理资源
    destroy() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
        }
        this.timeouts.forEach(timeout => clearTimeout(timeout));
        this.timeouts.clear();
    }

    // 移除状态更新方法，因为已经删除了状态指示器

    async startPolling() {
        // 降低轮询频率，减少界面闪烁
        this.pollingInterval = setInterval(async () => {
            try {
                await this.fetchLogs();
                // 移除状态更新
            } catch (error) {
                console.error('获取日志失败:', error);
                // 移除状态更新
            }
        }, 3000); // 改为3秒轮询一次，减少界面更新频率
    }

    async fetchLogs() {
        try {
            // 每次获取最新的20条日志进行临时显示
            const response = await fetch('/api/logs?limit=20');
            if (response.ok) {
                const newLogs = await response.json();
                
                if (newLogs.length > 0) {
                    // 直接替换当前日志列表，不保留历史
                    // 移除isNew标记，避免闪烁效果
                    this.logs = newLogs;
                    
                    // 移除统计信息计算
                    
                    // 按时间戳排序，确保最新的在前面
                    this.logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                    
                    this.renderLogs();
                    
                    // 移除新日志标记和额外的渲染，减少闪烁
                }
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
        } catch (error) {
            console.log('API暂不可用:', error.message);
            throw error;
        }
    }

    // 移除统计信息计算方法


    // 过滤日志 - 唯一保留的用户交互功能
    filterLogs() {
        const filter = document.getElementById('levelFilter').value;
        this.currentFilter = filter;
        this.renderLogs();
    }

    // 移除更新统计显示的方法

    renderLogs() {
        // 记住当前滚动位置
        const scrollPosition = this.logContainer.scrollTop;
        
        const filteredLogs = this.currentFilter === 'all' 
            ? this.logs 
            : this.logs.filter(log => log.level === this.currentFilter);

        if (filteredLogs.length === 0) {
            this.logContainer.innerHTML = `
                <div class="log-placeholder">
                    <div class="placeholder-icon">📝</div>
                    <p>暂无${this.currentFilter === 'all' ? '' : this.currentFilter}日志</p>
                    <small>脚本推送的日志将在这里显示</small>
                </div>
            `;
            return;
        }

        // 显示过滤后的日志，最多20条
        const displayLogs = filteredLogs.slice(0, this.maxLogs);
        const logsHtml = displayLogs.map(log => this.createLogElement(log)).join('');
        this.logContainer.innerHTML = logsHtml;

        // 只有在明确启用自动滚动时才滚动到顶部
        if (this.autoScroll) {
            this.logContainer.scrollTop = 0;
        } else {
            // 否则尝试保持用户的滚动位置
            this.logContainer.scrollTop = scrollPosition;
        }
    }

    createLogElement(log) {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        };

        const time = new Date(log.timestamp).toLocaleString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        // 移除新日志高亮类，减少闪烁
        // const newLogClass = log.isNew ? ' new-log' : '';

        return `
            <div class="log-item ${log.level}">
                <div class="log-icon">${icons[log.level] || 'ℹ️'}</div>
                <div class="log-content">
                    <div class="log-time">
                        ${time}
                        <span class="log-level ${log.level}">${log.level}</span>
                    </div>
                    <div class="log-message">${this.escapeHtml(log.message)}</div>
                </div>
            </div>
        `;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

}

// 全局函数 - 只保留日志级别筛选功能
function filterLogs() {
    window.logSystem?.filterLogs();
}

// 初始化系统
document.addEventListener('DOMContentLoaded', () => {
    window.logSystem = new LogSystem();
    
    // 页面卸载时清理资源
    window.addEventListener('beforeunload', () => {
        window.logSystem?.destroy();
    });
});
