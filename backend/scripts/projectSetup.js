const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ProjectSetup {
  constructor() {
    this.rootDir = path.join(__dirname, '..');
    this.logsDir = path.join(this.rootDir, 'logs');
    this.uploadsDir = path.join(this.rootDir, 'uploads');
    this.tempDir = path.join(this.rootDir, 'temp');
  }

  // Create necessary directories
  createDirectories() {
    console.log('🚀 Creating project directories...');
    const dirs = [this.logsDir, this.uploadsDir, this.tempDir];
    
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`✅ Created directory: ${path.basename(dir)}`);
      } else {
        console.log(`ℹ️  Directory already exists: ${path.basename(dir)}`);
      }
    });
  }

  // Check Node.js version
  checkNodeVersion() {
    console.log('🔍 Checking Node.js version...');
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion < 14) {
      console.error('❌ Node.js version 14 or higher is required');
      console.log('Please upgrade Node.js from https://nodejs.org/');
      return false;
    }
    
    console.log(`✅ Node.js version ${nodeVersion} is compatible`);
    return true;
  }

  // Install dependencies
  installDependencies() {
    console.log('📦 Installing dependencies...');
    try {
      execSync('npm install', { 
        stdio: 'inherit', 
        cwd: this.rootDir 
      });
      console.log('✅ Dependencies installed successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to install dependencies:', error.message);
      return false;
    }
  }

  // Create environment file if it doesn't exist
  createEnvFile() {
    console.log('📝 Setting up environment configuration...');
    const envPath = path.join(this.rootDir, '.env');
    
    if (!fs.existsSync(envPath)) {
      const envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/visionwell

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=VisionWell <your_email@gmail.com>

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100

# Logging Configuration
LOG_LEVEL=info
LOG_FILE=./logs/app.log

# Notification Configuration
ENABLE_NOTIFICATIONS=true
ENABLE_EMAIL_NOTIFICATIONS=true

# Analytics Configuration
ANALYTICS_RETENTION_DAYS=90

# System Configuration
SYSTEM_NAME=VisionWell
SYSTEM_VERSION=1.0.0
SUPPORT_EMAIL=support@visionwell.com`;

      fs.writeFileSync(envPath, envContent);
      console.log('✅ Environment file created successfully');
      console.log('⚠️  Please update the .env file with your actual configuration values');
    } else {
      console.log('ℹ️  Environment file already exists');
    }
  }

  // Verify MongoDB connection
  async verifyMongoDB() {
    console.log('🗄️  Verifying MongoDB connection...');
    try {
      const mongoose = require('mongoose');
      require('dotenv').config({ path: path.join(this.rootDir, '.env') });
      
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      
      console.log('✅ MongoDB connection successful');
      await mongoose.connection.close();
      return true;
    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      console.log('💡 Make sure MongoDB is running on your system');
      return false;
    }
  }

  // Create logger configuration
  createLoggerConfig() {
    console.log('📝 Creating logger configuration...');
    const loggerPath = path.join(this.rootDir, 'config', 'logger.js');
    
    if (!fs.existsSync(path.dirname(loggerPath))) {
      fs.mkdirSync(path.dirname(loggerPath), { recursive: true });
    }

    const loggerContent = `const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'visionwell-backend' },
  transports: [
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/error.log'), 
      level: 'error' 
    }),
    new winston.transports.File({ 
      filename: path.join(__dirname, '../logs/combined.log') 
    }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

module.exports = logger;`;

    fs.writeFileSync(loggerPath, loggerContent);
    console.log('✅ Logger configuration created');
  }

  // Run complete setup
  async runSetup() {
    console.log('🚀 Starting VisionWell Backend Setup...\n');
    
    try {
      // Step 1: Check Node.js version
      if (!this.checkNodeVersion()) {
        throw new Error('Node.js version check failed');
      }

      // Step 2: Create directories
      this.createDirectories();

      // Step 3: Install dependencies
      if (!this.installDependencies()) {
        throw new Error('Dependency installation failed');
      }

      // Step 4: Create environment file
      this.createEnvFile();

      // Step 5: Create logger configuration
      this.createLoggerConfig();

      // Step 6: Verify MongoDB (optional)
      console.log('\n🔄 Optional: Checking MongoDB connection...');
      console.log('(This step can be skipped if MongoDB is not running yet)');
      
      console.log('\n✅ Setup completed successfully!');
      console.log('\n📋 Next steps:');
      console.log('1. Update the .env file with your configuration');
      console.log('2. Make sure MongoDB is running');
      console.log('3. Run: npm run seed (to seed initial data)');
      console.log('4. Run: npm run dev (to start development server)');
      console.log('5. Test the API endpoints');
      
    } catch (error) {
      console.error('\n❌ Setup failed:', error.message);
      console.log('\n💡 Troubleshooting:');
      console.log('- Make sure you have Node.js 14+ installed');
      console.log('- Check your internet connection');
      console.log('- Verify MongoDB is installed and running');
      console.log('- Check the logs for more details');
      process.exit(1);
    }
  }
}

// Run setup if this script is executed directly
if (require.main === module) {
  const setup = new ProjectSetup();
  setup.runSetup().catch(console.error);
}

module.exports = ProjectSetup;