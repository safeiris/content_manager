#!/bin/bash
# Content Fabric Stop Script
# Usage: ./stop.sh

echo "🛑 Stopping Content Fabric..."

# Check if PID file exists
if [ -f logs/app.pid ]; then
    PID=$(cat logs/app.pid)
    
    # Check if process is running
    if ps -p $PID > /dev/null 2>&1; then
        echo "🔄 Stopping process $PID..."
        kill $PID
        
        # Wait for graceful shutdown
        sleep 3
        
        # Force kill if still running
        if ps -p $PID > /dev/null 2>&1; then
            echo "⚡ Force stopping process $PID..."
            kill -9 $PID
        fi
        
        echo "✅ Content Fabric stopped"
    else
        echo "⚠️  Process $PID not found (already stopped?)"
    fi
    
    # Remove PID file
    rm -f logs/app.pid
else
    echo "⚠️  No PID file found. Trying to stop by process name..."
    
    # Try to stop by process name
    pkill -f "node server.js"
    
    if [ $? -eq 0 ]; then
        echo "✅ Content Fabric stopped"
    else
        echo "⚠️  No running Content Fabric processes found"
    fi
fi

echo "🏁 Stop completed"
