#!/bin/bash
# Content Fabric Update Script
# Usage: ./update.sh

echo "🔄 Updating Content Fabric..."

# Stop the server
echo "🛑 Stopping server..."
./stop.sh

# Wait for graceful shutdown
sleep 3

# Backup current version
echo "💾 Creating backup..."
BACKUP_DIR="backup_$(date +%Y%m%d_%H%M%S)"
mkdir -p backups/$BACKUP_DIR

# Backup important files
cp -r generated_content backups/$BACKUP_DIR/ 2>/dev/null || true
cp .env backups/$BACKUP_DIR/ 2>/dev/null || true
cp logs/app.log backups/$BACKUP_DIR/ 2>/dev/null || true

echo "✅ Backup created: backups/$BACKUP_DIR"

# Update dependencies
echo "📦 Updating dependencies..."
npm update

# Update Python dependencies
echo "🐍 Updating Python dependencies..."
pip3 install -r requirements.txt --upgrade

# Start the server
echo "🚀 Starting server..."
./start.sh

echo "✅ Update completed!"
echo "📁 Backup location: backups/$BACKUP_DIR"
