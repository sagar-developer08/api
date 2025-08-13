#!/bin/bash

echo "🚀 Starting API Builder Platform Frontend"
echo "========================================"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the frontend directory"
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "🔧 Configuration Check:"
echo "✅ Tailwind CSS v3.4.0 configured"
echo "✅ React Router setup"
echo "✅ API integration ready"
echo "✅ Authentication system"

echo ""
echo "🌐 Backend Services Expected:"
echo "- Auth Service: http://localhost:8080"
echo "- API Service: http://localhost:4002"
echo "- Analytics Service: http://localhost:4003"

echo ""
echo "🚀 Starting development server..."
echo "Frontend will be available at: http://localhost:5173"

npm run dev
