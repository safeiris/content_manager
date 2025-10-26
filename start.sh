#!/bin/bash
# Content Fabric Start Script
# Usage: ./start.sh

echo "🚀 Starting Content Fabric..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found!"
    echo "📝 Please copy .env.example to .env and configure your settings:"
    echo "   cp .env.example .env"
    echo "   nano .env"
    exit 1
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "❌ Dependencies not installed!"
    echo "📦 Please run: ./install.sh"
    exit 1
fi

# Start the server with nohup
echo "🎛️  Starting server in background..."
nohup node server.js > logs/app.log 2>&1 &

# Get the process ID
PID=$!
echo $PID > logs/app.pid

echo "✅ Content Fabric started successfully!"
echo "🆔 Process ID: $PID"
echo "📝 Logs: tail -f logs/app.log"
echo "🌐 URL: http://localhost:3000"
echo ""
echo "🛑 To stop: ./stop.sh"