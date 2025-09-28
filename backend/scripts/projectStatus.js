const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const mongoose = require('mongoose');

class ProjectStatus {
  constructor() {
    this.rootDir = path.join(__dirname, '..');
    this.errors = [];
    this.warnings = [];
    this.success = [];
  }

  // Check Node.js and npm versions
  checkNodeEnvironment() {
    console.log('🔍 Checking Node.js environment...');
    
    try {
      const nodeVersion = process.version;
      const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
      
      console.log(`✅ Node.js version: ${nodeVersion}`);
      console.log(`✅ npm version: ${npmVersion}`);
      
      const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
      if (majorVersion < 14) {
        this.errors.push('Node.js version 14 or higher is required');
      } else {
        this.success.push('Node.js version is compatible');
      }
      
      return true;
    } catch (error) {
      this.errors.push('Failed to check Node.js/npm versions');
      return false;
    }
  }

  // Check package.json
  checkPackageJson() {
    console.log('📋 Checking package.json...');
    
    try {
      const packagePath = path.join(this.rootDir, 'package.json');
      
      if (!fs.existsSync(packagePath)) {
        this.errors.push('package.json file not found');
        return false;
      }
      
      const packageContent = fs.readFileSync(packagePath, 'utf8');
      const packageJson = JSON.parse(packageContent);
      
      // Check required fields
      const requiredFields = ['name', 'version', 'description', 'main', 'scripts'];
      const missingFields = requiredFields.filter(field => !packageJson[field]);
      
      if (missingFields.length > 0) {
        this.warnings.push(`Missing fields in package.json: ${missingFields.join(', ')}`);
      }
      
      // Check dependencies
      const requiredDeps = ['express', 'mongoose', 'jsonwebtoken', 'bcryptjs', 'cors'];
      const missingDeps = requiredDeps.filter(dep => 
        !packageJson.dependencies || !packageJson.dependencies[dep]
      );
      
      if (missingDeps.length > 0) {
        this.errors.push(`Missing required dependencies: ${missingDeps.join(', ')}`);
      }
      
      // Check scripts
      const requiredScripts = ['start', 'dev', 'test'];
      const missingScripts = requiredScripts.filter(script => 
        !packageJson.scripts || !packageJson.scripts[script]
      );
      
      if (missingScripts.length > 0) {
        this.warnings.push(`Missing recommended scripts: ${missingScripts.join(', ')}`);
      }
      
      console.log('✅ package.json validation completed');
      return true;
    } catch (error) {
      this.errors.push('Failed to validate package.json');
      return false;
    }
  }

  // Check environment file
  checkEnvironment() {
    console.log('🌍 Checking environment configuration...');
    
    try {
      const envPath = path.join(this.rootDir, '.env');
      
      if (!fs.existsSync(envPath)) {
        this.warnings.push('.env file not found (using default configuration)');
        return true;
      }
      
      const envContent = fs.readFileSync(envPath, 'utf8');
      const requiredEnvVars = [
        'PORT',
        'MONGODB_URI',
        'JWT_SECRET'
      ];
      
      const missingEnvVars = requiredEnvVars.filter(envVar => 
        !envContent.includes(envVar)
      );
      
      if (missingEnvVars.length > 0) {
        this.warnings.push(`Missing environment variables: ${missingEnvVars.join(', ')}`);
      }
      
      // Check for default values
      if (envContent.includes('your_super_secret_jwt_key_here')) {
        this.warnings.push('JWT_SECRET is using default value - please change it');
      }
      
      if (envContent.includes('your_email@gmail.com')) {
        this.warnings.push('Email configuration is using placeholder values');
      }
      
      console.log('✅ Environment configuration checked');
      return true;
    } catch (error) {
      this.errors.push('Failed to check environment configuration');
      return false;
    }
  }

  // Check file structure
  checkFileStructure() {
    console.log('📁 Checking file structure...');
    
    try {
      const requiredDirs = ['models', 'routes', 'middleware', 'config', 'scripts'];
      const requiredFiles = ['server.js', 'package.json'];
      
      // Check directories
      requiredDirs.forEach(dir => {
        const dirPath = path.join(this.rootDir, dir);
        if (!fs.existsSync(dirPath)) {
          this.errors.push(`Missing directory: ${dir}`);
        } else {
          this.success.push(`Directory exists: ${dir}`);
        }
      });
      
      // Check files
      requiredFiles.forEach(file => {
        const filePath = path.join(this.rootDir, file);
        if (!fs.existsSync(filePath)) {
          this.errors.push(`Missing file: ${file}`);
        } else {
          this.success.push(`File exists: ${file}`);
        }
      });
      
      // Check models
      const modelsDir = path.join(this.rootDir, 'models');
      const modelFiles = ['User.js', 'Wellness.js', 'Notification.js'];
      
      modelFiles.forEach(model => {
        const modelPath = path.join(modelsDir, model);
        if (!fs.existsSync(modelPath)) {
          this.warnings.push(`Missing model: ${model}`);
        }
      });
      
      // Check routes
      const routesDir = path.join(this.rootDir, 'routes');
      const routeFiles = ['auth.js', 'users.js', 'wellness.js', 'notifications.js'];
      
      routeFiles.forEach(route => {
        const routePath = path.join(routesDir, route);
        if (!fs.existsSync(routePath)) {
          this.warnings.push(`Missing route: ${route}`);
        }
      });
      
      console.log('✅ File structure validation completed');
      return true;
    } catch (error) {
      this.errors.push('Failed to check file structure');
      return false;
    }
  }

  // Check dependencies installation
  checkDependencies() {
    console.log('📦 Checking dependencies...');
    
    try {
      const nodeModulesPath = path.join(this.rootDir, 'node_modules');
      
      if (!fs.existsSync(nodeModulesPath)) {
        this.errors.push('node_modules directory not found - run npm install');
        return false;
      }
      
      // Check for critical dependencies
      const criticalDeps = [
        'express',
        'mongoose',
        'jsonwebtoken',
        'bcryptjs',
        'cors',
        'dotenv',
        'nodemailer',
        'socket.io'
      ];
      
      criticalDeps.forEach(dep => {
        const depPath = path.join(nodeModulesPath, dep);
        if (!fs.existsSync(depPath)) {
          this.errors.push(`Missing dependency: ${dep}`);
        }
      });
      
      console.log('✅ Dependencies check completed');
      return true;
    } catch (error) {
      this.errors.push('Failed to check dependencies');
      return false;
    }
  }

  // Check MongoDB connection
  async checkMongoDB() {
    console.log('🗄️  Checking MongoDB connection...');
    
    try {
      require('dotenv').config({ path: path.join(this.rootDir, '.env') });
      
      if (!process.env.MONGODB_URI) {
        this.warnings.push('MONGODB_URI not configured');
        return true;
      }
      
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000 // 5 second timeout
      });
      
      console.log('✅ MongoDB connection successful');
      await mongoose.connection.close();
      return true;
    } catch (error) {
      this.warnings.push(`MongoDB connection failed: ${error.message}`);
      console.log('💡 Make sure MongoDB is running on your system');
      return false;
    }
  }

  // Check server startup
  checkServerStartup() {
    console.log('🚀 Checking server startup...');
    
    try {
      const serverPath = path.join(this.rootDir, 'server.js');
      
      if (!fs.existsSync(serverPath)) {
        this.errors.push('server.js not found');
        return false;
      }
      
      // Basic syntax check
      const serverContent = fs.readFileSync(serverPath, 'utf8');
      
      // Check for common issues
      if (serverContent.includes('process.env.') && !fs.existsSync(path.join(this.rootDir, '.env'))) {
        this.warnings.push('Server uses environment variables but .env file not found');
      }
      
      // Check for required middleware
      const requiredMiddleware = ['cors', 'helmet', 'morgan'];
      const missingMiddleware = requiredMiddleware.filter(middleware => 
        !serverContent.includes(middleware)
      );
      
      if (missingMiddleware.length > 0) {
        this.warnings.push(`Missing recommended middleware: ${missingMiddleware.join(', ')}`);
      }
      
      // Check for error handling
      if (!serverContent.includes('errorHandler') && !serverContent.includes('app.use((err')) {
        this.warnings.push('No error handling middleware detected');
      }
      
      console.log('✅ Server startup check completed');
      return true;
    } catch (error) {
      this.errors.push('Failed to check server startup');
      return false;
    }
  }

  // Generate status report
  generateReport() {
    console.log('\n' + '='.repeat(60));
    console.log('📊 VISIONWELL PROJECT STATUS REPORT');
    console.log('='.repeat(60));
    
    // Errors
    if (this.errors.length > 0) {
      console.log('\n❌ ERRORS (' + this.errors.length + '):');
      this.errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    }
    
    // Warnings
    if (this.warnings.length > 0) {
      console.log('\n⚠️  WARNINGS (' + this.warnings.length + '):');
      this.warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning}`);
      });
    }
    
    // Success
    if (this.success.length > 0) {
      console.log('\n✅ SUCCESS (' + this.success.length + '):');
      this.success.forEach((success, index) => {
        console.log(`  ${index + 1}. ${success}`);
      });
    }
    
    // Overall status
    console.log('\n' + '='.repeat(60));
    if (this.errors.length === 0) {
      console.log('🎉 PROJECT STATUS: READY TO RUN');
      console.log('   You can start the server with: npm run dev');
    } else {
      console.log('🔧 PROJECT STATUS: NEEDS ATTENTION');
      console.log('   Please fix the errors above before running');
    }
    
    if (this.warnings.length > 0) {
      console.log('   Consider addressing the warnings for optimal performance');
    }
    console.log('='.repeat(60));
    
    // Recommendations
    console.log('\n📋 RECOMMENDATIONS:');
    
    if (this.errors.length > 0) {
      console.log('1. Fix all errors before proceeding');
    }
    
    if (this.warnings.length > 0) {
      console.log('2. Address warnings to improve project quality');
    }
    
    if (!fs.existsSync(path.join(this.rootDir, '.env'))) {
      console.log('3. Create .env file with your configuration');
    }
    
    if (!fs.existsSync(path.join(this.rootDir, 'node_modules'))) {
      console.log('4. Run: npm install');
    }
    
    console.log('5. Run: npm run dev (to start development server)');
    console.log('6. Test API endpoints with provided test users');
    
    return {
      errors: this.errors.length,
      warnings: this.warnings.length,
      success: this.success.length,
      isReady: this.errors.length === 0
    };
  }

  // Run complete status check
  async runStatusCheck() {
    console.log('🔍 Starting VisionWell Project Status Check...\n');
    
    try {
      this.checkNodeEnvironment();
      this.checkPackageJson();
      this.checkEnvironment();
      this.checkFileStructure();
      this.checkDependencies();
      await this.checkMongoDB();
      this.checkServerStartup();
      
      return this.generateReport();
      
    } catch (error) {
      console.error('❌ Status check failed:', error.message);
      this.errors.push('Status check encountered an error');
      return this.generateReport();
    }
  }
}

// Run status check if this script is executed directly
if (require.main === module) {
  const status = new ProjectStatus();
  status.runStatusCheck().catch(console.error);
}

module.exports = ProjectStatus;