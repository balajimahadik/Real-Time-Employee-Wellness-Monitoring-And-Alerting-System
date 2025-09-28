const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ProjectCleanup {
  constructor() {
    this.rootDir = path.join(__dirname, '..');
    this.nodeModulesPath = path.join(this.rootDir, 'node_modules');
    this.packageLockPath = path.join(this.rootDir, 'package-lock.json');
  }

  // Clean node_modules and package-lock.json
  cleanDependencies() {
    console.log('🧹 Cleaning dependencies...');
    
    try {
      if (fs.existsSync(this.nodeModulesPath)) {
        console.log('📦 Removing node_modules...');
        fs.rmSync(this.nodeModulesPath, { recursive: true, force: true });
        console.log('✅ node_modules removed');
      }

      if (fs.existsSync(this.packageLockPath)) {
        console.log('📋 Removing package-lock.json...');
        fs.unlinkSync(this.packageLockPath);
        console.log('✅ package-lock.json removed');
      }

      console.log('✅ Dependencies cleaned successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to clean dependencies:', error.message);
      return false;
    }
  }

  // Clean log files
  cleanLogs() {
    console.log('🧹 Cleaning log files...');
    
    try {
      const logsDir = path.join(this.rootDir, 'logs');
      if (fs.existsSync(logsDir)) {
        const logFiles = fs.readdirSync(logsDir);
        logFiles.forEach(file => {
          const filePath = path.join(logsDir, file);
          if (file.endsWith('.log')) {
            fs.writeFileSync(filePath, ''); // Clear file content
            console.log(`🗑️  Cleared log file: ${file}`);
          }
        });
      }
      console.log('✅ Log files cleaned');
      return true;
    } catch (error) {
      console.error('❌ Failed to clean logs:', error.message);
      return false;
    }
  }

  // Clean temporary files
  cleanTempFiles() {
    console.log('🧹 Cleaning temporary files...');
    
    try {
      const tempDir = path.join(this.rootDir, 'temp');
      if (fs.existsSync(tempDir)) {
        const tempFiles = fs.readdirSync(tempDir);
        tempFiles.forEach(file => {
          const filePath = path.join(tempDir, file);
          fs.unlinkSync(filePath);
          console.log(`🗑️  Removed temp file: ${file}`);
        });
      }

      const uploadsDir = path.join(this.rootDir, 'uploads');
      if (fs.existsSync(uploadsDir)) {
        const uploadFiles = fs.readdirSync(uploadsDir);
        uploadFiles.forEach(file => {
          const filePath = path.join(uploadsDir, file);
          if (file !== '.gitkeep') { // Keep .gitkeep file
            fs.unlinkSync(filePath);
            console.log(`🗑️  Removed upload file: ${file}`);
          }
        });
      }

      console.log('✅ Temporary files cleaned');
      return true;
    } catch (error) {
      console.error('❌ Failed to clean temporary files:', error.message);
      return false;
    }
  }

  // Fix common issues
  fixCommonIssues() {
    console.log('🔧 Fixing common issues...');
    
    try {
      // Fix line endings
      this.fixLineEndings();
      
      // Fix file permissions
      this.fixFilePermissions();
      
      // Validate package.json
      this.validatePackageJson();
      
      console.log('✅ Common issues fixed');
      return true;
    } catch (error) {
      console.error('❌ Failed to fix common issues:', error.message);
      return false;
    }
  }

  // Fix line endings
  fixLineEndings() {
    console.log('📄 Fixing line endings...');
    
    const filesToFix = [
      'server.js',
      'package.json',
      '.env.example'
    ];

    filesToFix.forEach(file => {
      const filePath = path.join(this.rootDir, file);
      if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        content = content.replace(/\r\n/g, '\n'); // Convert CRLF to LF
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Fixed line endings: ${file}`);
      }
    });
  }

  // Fix file permissions
  fixFilePermissions() {
    console.log('🔒 Fixing file permissions...');
    
    try {
      // Make scripts executable (Unix-like systems)
      if (process.platform !== 'win32') {
        const scriptsDir = path.join(this.rootDir, 'scripts');
        if (fs.existsSync(scriptsDir)) {
          const scriptFiles = fs.readdirSync(scriptsDir);
          scriptFiles.forEach(file => {
            if (file.endsWith('.js')) {
              const filePath = path.join(scriptsDir, file);
              fs.chmodSync(filePath, '755');
              console.log(`✅ Fixed permissions: ${file}`);
            }
          });
        }
      }
    } catch (error) {
      console.log('⚠️  Could not fix file permissions (this is normal on Windows)');
    }
  }

  // Validate package.json
  validatePackageJson() {
    console.log('📋 Validating package.json...');
    
    try {
      const packagePath = path.join(this.rootDir, 'package.json');
      const packageContent = fs.readFileSync(packagePath, 'utf8');
      const packageJson = JSON.parse(packageContent);
      
      // Check for required fields
      const requiredFields = ['name', 'version', 'description', 'main', 'scripts'];
      const missingFields = requiredFields.filter(field => !packageJson[field]);
      
      if (missingFields.length > 0) {
        console.log(`⚠️  Missing fields in package.json: ${missingFields.join(', ')}`);
      } else {
        console.log('✅ package.json validation passed');
      }
      
      return true;
    } catch (error) {
      console.error('❌ package.json validation failed:', error.message);
      return false;
    }
  }

  // Reinstall dependencies
  reinstallDependencies() {
    console.log('📦 Reinstalling dependencies...');
    
    try {
      console.log('⏳ Installing dependencies...');
      execSync('npm install', { 
        stdio: 'inherit', 
        cwd: this.rootDir 
      });
      console.log('✅ Dependencies reinstalled successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to reinstall dependencies:', error.message);
      return false;
    }
  }

  // Run complete cleanup
  async runCleanup() {
    console.log('🚀 Starting VisionWell Project Cleanup...\n');
    
    try {
      // Step 1: Clean dependencies
      this.cleanDependencies();
      
      // Step 2: Clean logs
      this.cleanLogs();
      
      // Step 3: Clean temporary files
      this.cleanTempFiles();
      
      // Step 4: Fix common issues
      this.fixCommonIssues();
      
      // Step 5: Reinstall dependencies
      await this.reinstallDependencies();
      
      console.log('\n✅ Cleanup completed successfully!');
      console.log('\n📋 Next steps:');
      console.log('1. Update your .env file if needed');
      console.log('2. Run: npm run seed (to seed initial data)');
      console.log('3. Run: npm run dev (to start development server)');
      console.log('4. Test the API endpoints');
      
    } catch (error) {
      console.error('\n❌ Cleanup failed:', error.message);
      console.log('\n💡 Troubleshooting:');
      console.log('- Check your Node.js installation');
      console.log('- Verify your internet connection');
      console.log('- Check the logs for more details');
      process.exit(1);
    }
  }
}

// Run cleanup if this script is executed directly
if (require.main === module) {
  const cleanup = new ProjectCleanup();
  cleanup.runCleanup().catch(console.error);
}

module.exports = ProjectCleanup;