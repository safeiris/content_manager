#!/bin/bash
# Content Fabric System Check Script
# Usage: ./check.sh

echo "🔍 Content Fabric System Check"
echo "=============================="

# Check Node.js
echo -n "Node.js: "
if command -v node &> /dev/null; then
    echo "✅ $(node --version)"
else
    echo "❌ Not installed"
fi

# Check npm
echo -n "npm: "
if command -v npm &> /dev/null; then
    echo "✅ $(npm --version)"
else
    echo "❌ Not installed"
fi

# Check Python3
echo -n "Python3: "
if command -v python3 &> /dev/null; then
    echo "✅ $(python3 --version)"
else
    echo "❌ Not installed"
fi

# Check pip3
echo -n "pip3: "
if command -v pip3 &> /dev/null; then
    echo "✅ $(pip3 --version | cut -d' ' -f1-2)"
else
    echo "❌ Not installed"
fi

# Check if .env exists
echo -n ".env file: "
if [ -f .env ]; then
    echo "✅ Found"
    
    # Check if OPENAI_API_KEY is set
    if grep -q "OPENAI_API_KEY=" .env && ! grep -q "OPENAI_API_KEY=your_openai_api_key_here" .env; then
        echo "  OpenAI API Key: ✅ Configured"
    else
        echo "  OpenAI API Key: ❌ Not configured"
    fi
else
    echo "❌ Not found (copy from .env.example)"
fi

# Check if node_modules exists
echo -n "Node modules: "
if [ -d node_modules ]; then
    echo "✅ Installed"
else
    echo "❌ Not installed (run ./install.sh)"
fi

# Check if logs directory exists
echo -n "Logs directory: "
if [ -d logs ]; then
    echo "✅ Exists"
else
    echo "❌ Missing (will be created on first run)"
fi

# Check if generated_content directory exists
echo -n "Generated content directory: "
if [ -d generated_content ]; then
    echo "✅ Exists"
else
    echo "❌ Missing (will be created on first run)"
fi

# Check port availability
echo -n "Port 3000: "
if netstat -tlnp 2>/dev/null | grep -q ":3000 "; then
    echo "❌ Already in use"
else
    echo "✅ Available"
fi

# Check disk space
echo -n "Disk space: "
AVAILABLE=$(df -h . | awk 'NR==2 {print $4}')
echo "✅ $AVAILABLE available"

echo ""
echo "🎯 Next steps:"
if [ ! -f .env ]; then
    echo "  1. Copy .env.example to .env"
fi
if [ ! -d node_modules ]; then
    echo "  2. Run ./install.sh"
fi
if ! grep -q "OPENAI_API_KEY=" .env 2>/dev/null || grep -q "OPENAI_API_KEY=your_openai_api_key_here" .env 2>/dev/null; then
    echo "  3. Configure OpenAI API key in .env"
fi
if [ -d node_modules ] && [ -f .env ]; then
    echo "  4. Run ./start.sh to start the server"
fi
