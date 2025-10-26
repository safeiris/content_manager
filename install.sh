#!/bin/bash
# Content Fabric Installation Script
# Usage: chmod +x install.sh && ./install.sh

echo "🚀 Installing Content Fabric..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Installing Node.js 18..."
    
    # Install Node.js 18
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
    
    echo "✅ Node.js installed"
else
    echo "✅ Node.js already installed: $(node --version)"
fi

# Check if Python3 is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 is not installed. Installing Python3..."
    sudo apt-get update
    sudo apt-get install -y python3 python3-pip
    echo "✅ Python3 installed"
else
    echo "✅ Python3 already installed: $(python3 --version)"
fi

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
npm install

# Install Python dependencies
echo "🐍 Installing Python dependencies..."
pip3 install -r requirements.txt

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p generated_content
mkdir -p logs

# Set permissions
echo "🔐 Setting permissions..."
chmod +x start.sh
chmod +x stop.sh

echo "✅ Installation completed!"
echo ""
echo "🚀 To start the server:"
echo "   ./start.sh"
echo ""
echo "🛑 To stop the server:"
echo "   ./stop.sh"
echo ""
echo "📝 Don't forget to:"
echo "   1. Copy .env.example to .env"
echo "   2. Add your OpenAI API key to .env"
echo "   3. Configure other settings in .env"
