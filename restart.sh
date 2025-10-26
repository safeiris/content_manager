#!/bin/bash
# Content Fabric Restart Script
# Usage: ./restart.sh

echo "🔄 Restarting Content Fabric..."

# Stop the server
./stop.sh

# Wait a moment
sleep 2

# Start the server
./start.sh

echo "✅ Restart completed"
