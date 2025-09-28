@echo off
echo 🚀 VisionWell Backend Quick Setup
echo ==================================

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    exit /b 1
)

REM Navigate to backend directory
cd /d "%~dp0"

echo 📦 Installing dependencies...
call npm install

echo 🔧 Setting up environment...
if not exist .env (
    (
        echo PORT=5000
        echo MONGODB_URI=mongodb://localhost:27017/visionwell
        echo JWT_SECRET=visionwell-super-secret-key-2024
        echo JWT_EXPIRE=7d
        echo BCRYPT_ROUNDS=12
        echo RATE_LIMIT_WINDOW=15
        echo RATE_LIMIT_MAX=100
        echo NODE_ENV=development
    ) > .env
    echo ✅ Created .env file with default configuration
) else (
    echo ✅ .env file already exists
)

echo 🌱 Seeding database with sample data...
node seedDatabase.js

echo 🎯 Setup Complete!
echo.
echo 📋 Quick Start Commands:
echo   npm run dev          - Start development server
echo   npm start            - Start production server
echo   node seedDatabase.js - Seed database with test data
echo.
echo 🔗 API Endpoints:
echo   Health Check: http://localhost:5000/api/health
echo   API Base:      http://localhost:5000/api
echo.
echo 👤 Test User Credentials:
echo   Admin:  john.doe@company.com / Admin@123
echo   HR:     jane.smith@company.com / Hr@123456
echo   Employee: mike.johnson@company.com / Employee@123
echo.
echo 🚀 You can now start the server with: npm run dev
pause