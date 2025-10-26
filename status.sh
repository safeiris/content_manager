#!/bin/bash
# Content Fabric Status Script
# Usage: ./status.sh

echo "📊 Content Fabric Status"
echo "========================"

# Check if PID file exists
if [ -f logs/app.pid ]; then
    PID=$(cat logs/app.pid)
    
    # Check if process is running
    if ps -p $PID > /dev/null 2>&1; then
        echo "✅ Status: RUNNING"
        echo "🆔 Process ID: $PID"
        echo "⏰ Uptime: $(ps -o etime= -p $PID | tr -d ' ')"
        echo "💾 Memory: $(ps -o rss= -p $PID | tr -d ' ') KB"
        echo "🌐 URL: http://localhost:3000"
    else
        echo "❌ Status: STOPPED (PID file exists but process not running)"
        echo "🧹 Cleaning up PID file..."
        rm -f logs/app.pid
    fi
else
    echo "❌ Status: STOPPED (No PID file)"
fi

echo ""
echo "📝 Recent logs:"
echo "==============="
if [ -f logs/app.log ]; then
    tail -10 logs/app.log
else
    echo "No log file found"
fi

echo ""
echo "🔧 Commands:"
echo "  Start:  ./start.sh"
echo "  Stop:   ./stop.sh"
echo "  Restart: ./restart.sh"
echo "  Logs:   tail -f logs/app.log"
