#!/bin/bash

# Start ProgressMark Backend Server

echo "🚀 Starting ProgressMark Backend..."

# Change to backend directory
cd "$(dirname "$0")"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  .env file not found!"
    echo "📝 Please create .env file with required configuration"
    exit 1
fi

# Check if Prisma is setup
if [ ! -d "node_modules/@prisma/client" ]; then
    echo "🔧 Setting up Prisma..."
    npm run prisma:generate
fi

# Start the server
echo "✅ Starting server..."
npm run dev
