
import requests
import json
from datetime import datetime

# 服务器配置
SERVER_URL = "http://8.147.108.165:5555"
API_URL = f"{SERVER_URL}/api/logs"
    print("📝 日志推送客户端测试")
    print(f"🌐 服务器地址: {SERVER_URL}")
    print("-" * 50)
    
    # 测试连接
    if not test_connection():
        print("❌ 服务器连接失败，请检查服务器状态")
        exit(1)
def push_message(message, level="info", source="Python脚本", server_url=None):
    """
    推送一条日志消息到服务器
    
    Args:
        message (str): 要推送的消息内容
        level (str): 日志级别，可选值: info, success, warning, error (默认: info)
        source (str): 消息来源 (默认: Python脚本)
        server_url (str): 服务器地址 (默认: http://8.147.108.165:5555)
    
    Returns:
        bool: 推送是否成功
    
    Example:
        # 推送普通信息
        push_message("程序开始执行")
        
        # 推送成功消息
        push_message("数据处理完成", "success", "数据处理模块")
        
        # 推送警告消息
        push_message("内存使用率过高", "warning", "系统监控")
        
        # 推送错误消息
        push_message("文件读取失败", "error", "文件处理模块")
    """
    # 使用默认或指定的服务器地址
    api_url = f"{server_url or SERVER_URL}/api/logs"
    
    # 构建请求数据
    payload = {
        "message": str(message),
        "level": level,
        "source": source,
        "timestamp": datetime.now().isoformat()
    }
    
    try:
        response = requests.post(
            api_url,
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 200:
            print(f"✅ 推送成功: {message}")
            return True
        else:
            print(f"❌ 推送失败: HTTP {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ 网络错误: {e}")
        return False

def test_connection():
    """测试服务器连接"""
    try:
        response = requests.get(f"{SERVER_URL}/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ 服务器连接正常")
            print(f"📊 当前日志数量: {data.get('logs_count', 0)}")
            return True
        else:
            print(f"❌ 服务器响应异常: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ 无法连接到服务器: {e}")
        print(f"🔗 请确保服务器正在运行: {SERVER_URL}")
        return False


# push_message(content, level, source)
    