#!/bin/bash

# VisionWell Backend Quick Setup Script
echo "🚀 VisionWell Backend Quick Setup"
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB might not be installed. Please ensure MongoDB is running."
fi

# Navigate to backend directory
cd "$(dirname "$0")" || exit

echo "📦 Installing dependencies..."
npm install

echo "🔧 Setting up environment..."
if [ ! -f .env ]; then
    cp .env.example .env 2>/dev/null || cat > .env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/visionwell
JWT_SECRET=visionwell-super-secret-key-2024
JWT_EXPIRE=7d
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
NODE_ENV=development
EOF
    echo "✅ Created .env file with default configuration"
else
    echo "✅ .env file already exists"
fi

echo "🌱 Seeding database with sample data..."
node seedDatabase.js

echo "🎯 Starting development server..."
echo ""
echo "🎉 Setup Complete!"
echo ""
echo "📋 Quick Start Commands:"
echo "  npm run dev          - Start development server"
echo "  npm start            - Start production server"
echo "  node seedDatabase.js - Seed database with test data"
echo ""
echo "🔗 API Endpoints:"
echo "  Health Check: http://localhost:5000/api/health"
echo "  API Base:      http://localhost:5000/api"
echo ""
echo "👤 Test User Credentials:"
echo "  Admin:  john.doe@company.com / Admin@123"
echo "  HR:     jane.smith@company.com / Hr@123456"
echo "  Employee: mike.johnson@company.com / Employee@123"
echo ""
echo "🚀 Starting server now..."
npm run dev