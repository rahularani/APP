#!/bin/bash

echo "🛡️  Raksha AI - Starting..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install --legacy-peer-deps
    echo ""
fi

# Start Expo
echo "🚀 Starting Expo Dev Server..."
echo ""
echo "📱 Options:"
echo "   - Press 'i' for iOS simulator"
echo "   - Press 'a' for Android emulator"
echo "   - Scan QR code with Expo Go app"
echo ""

npm start
