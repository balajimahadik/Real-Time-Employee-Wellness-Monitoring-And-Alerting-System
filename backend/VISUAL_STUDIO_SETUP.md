# 🚀 VisionWell Backend - Visual Studio Setup Guide

## 📋 Prerequisites
- Visual Studio (any version)
- Node.js installed on your system
- MongoDB running locally (or MongoDB Atlas account)

## 🎯 Quick Setup in Visual Studio

### Method 1: Using Visual Studio Terminal

1. **Open Visual Studio Terminal**
   - Go to `View` → `Terminal` (or press `Ctrl+`)
   - Navigate to backend folder:
   ```bash
   cd "c:\Users\Dell\Desktop\Final Year Project\VisionWell-main\VisionWell-main\backend"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start the Server**
   ```bash
   npm run dev
   ```

### Method 2: Using Package.json Scripts

1. **Right-click on package.json** in Solution Explorer
2. **Select "Open in Terminal"**
3. **Run these commands:**
   ```bash
   npm install
   npm run dev
   ```

### Method 3: Using Task Runner Explorer

1. **Open Task Runner Explorer**
   - Go to `View` → `Other Windows` → `Task Runner Explorer`

2. **Run npm Scripts**
   - Find your package.json in the Task Runner
   - Double-click on `npm install`
   - Then double-click on `npm run dev`

---

## 🔧 Environment Setup

### 1. Check Environment File
Make sure you have a `.env` file in the backend folder with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/visionwell
JWT_SECRET=visionwell-super-secret-key-2024
JWT_EXPIRE=7d
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
NODE_ENV=development
```

### 2. MongoDB Setup Options

**Option A: Local MongoDB**
- Install MongoDB Community Edition
- Start MongoDB service
- Default connection will work

**Option B: MongoDB Atlas (Cloud)**
- Create free cluster at mongodb.com
- Get connection string
- Update MONGODB_URI in .env file

---

## 🧪 Testing the Setup

### 1. Check Server Status
Open browser and visit:
```
http://localhost:5000/api/health
```

You should see: `{"status":"OK","timestamp":"..."}`

### 2. Test Login
Use these test accounts:
- **Admin:** john.doe@company.com / Admin@123
- **HR:** jane.smith@company.com / Hr@123456
- **Employee:** mike.johnson@company.com / Employee@123

### 3. API Testing with cURL
```bash
# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john.doe@company.com","password":"Admin@123"}'
```

---

## 🆘 Troubleshooting

### Common Issues:

**1. Port 5000 Already in Use**
```bash
# Change port in .env file
PORT=5001
```

**2. MongoDB Connection Failed**
```bash
# Check MongoDB is running
# Or use MongoDB Atlas connection string
```

**3. npm install fails**
```bash
# Clear npm cache
npm cache clean --force
# Try again
npm install
```

**4. Permission Errors**
```bash
# Run as administrator
# Or use: npm install --no-optional
```

---

## 🎉 Success Indicators

✅ **Server starts without errors**
✅ **Health check returns OK**
✅ **Login API returns token**
✅ **Database connection established**
✅ **All API endpoints accessible**

---

## 📞 Need Help?

**Check these files for more info:**
- `backend/README.md` - Full documentation
- `backend/PROJECT_COMPLETE.md` - Quick reference
- `backend/server.js` - Main server file

**Server will be running at:** `http://localhost:5000`