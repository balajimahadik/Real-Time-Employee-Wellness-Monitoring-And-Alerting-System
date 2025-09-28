const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const { Mood, WellnessActivity, HealthMetric } = require('./models/Wellness');
const SystemLog = require('./models/Admin');
const SystemConfig = require('./models/Admin');
const Department = require('./models/Admin');
require('dotenv').config();

// Sample data
const departments = [
  { name: 'Human Resources', description: 'HR Department' },
  { name: 'Engineering', description: 'Software Development' },
  { name: 'Marketing', description: 'Marketing and Communications' },
  { name: 'Sales', description: 'Sales Department' },
  { name: 'Finance', description: 'Finance and Accounting' }
];

const users = [
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@company.com',
    password: 'Admin@123',
    role: 'admin',
    department: 'Human Resources',
    employeeId: 'EMP001',
    phone: '+1234567890',
    jobTitle: 'System Administrator'
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@company.com',
    password: 'Hr@123456',
    role: 'hr',
    department: 'Human Resources',
    employeeId: 'EMP002',
    phone: '+1234567891',
    jobTitle: 'HR Manager'
  },
  {
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@company.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Engineering',
    employeeId: 'EMP003',
    phone: '+1234567892',
    jobTitle: 'Software Engineer'
  },
  {
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah.williams@company.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Marketing',
    employeeId: 'EMP004',
    phone: '+1234567893',
    jobTitle: 'Marketing Specialist'
  },
  {
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@company.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Sales',
    employeeId: 'EMP005',
    phone: '+1234567894',
    jobTitle: 'Sales Representative'
  },
  {
    firstName: 'Lisa',
    lastName: 'Davis',
    email: 'lisa.davis@company.com',
    password: 'Employee@123',
    role: 'employee',
    department: 'Finance',
    employeeId: 'EMP006',
    phone: '+1234567895',
    jobTitle: 'Financial Analyst'
  }
];

const wellnessActivities = [
  'meditation', 'exercise', 'wellness_challenge', 'webinar', 'workshop'
];

const moods = ['happy', 'sad', 'stressed', 'relaxed', 'anxious', 'energetic', 'tired'];

const systemConfigs = [
  { key: 'session_timeout', value: '30', category: 'security', description: 'Session timeout in minutes' },
  { key: 'password_expiry_days', value: '90', category: 'security', description: 'Password expiry in days' },
  { key: 'max_login_attempts', value: '5', category: 'security', description: 'Maximum failed login attempts' },
  { key: 'wellness_reminder_interval', value: '24', category: 'wellness', description: 'Wellness reminder interval in hours' },
  { key: 'mood_tracking_enabled', value: 'true', category: 'wellness', description: 'Enable mood tracking feature' },
  { key: 'analytics_retention_days', value: '365', category: 'analytics', description: 'Analytics data retention in days' }
];

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/visionwell', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

// Clear existing data
async function clearData() {
  console.log('Clearing existing data...');
  await User.deleteMany({});
  await Mood.deleteMany({});
  await WellnessActivity.deleteMany({});
  await HealthMetric.deleteMany({});
  await SystemLog.deleteMany({});
  await SystemConfig.deleteMany({});
  await Department.deleteMany({});
  console.log('Existing data cleared');
}

// Create departments
async function createDepartments() {
  console.log('Creating departments...');
  const createdDepartments = [];
  for (const dept of departments) {
    const department = new Department(dept);
    await department.save();
    createdDepartments.push(department);
    console.log(`Created department: ${dept.name}`);
  }
  return createdDepartments;
}

// Create users
async function createUsers() {
  console.log('Creating users...');
  const createdUsers = [];
  for (const userData of users) {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const user = new User({
      ...userData,
      password: hashedPassword,
      status: 'active',
      wellnessScore: Math.floor(Math.random() * 40) + 60, // Random score between 60-100
      isEmailVerified: true,
      lastLogin: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)) // Random login within last 7 days
    });
    await user.save();
    createdUsers.push(user);
    console.log(`Created user: ${userData.email} (${userData.role})`);
  }
  return createdUsers;
}

// Create wellness data
async function createWellnessData(users) {
  console.log('Creating wellness data...');
  const employeeUsers = users.filter(user => user.role === 'employee');
  
  for (const user of employeeUsers) {
    // Create mood entries
    for (let i = 0; i < 10; i++) {
      const mood = new Mood({
        userId: user._id,
        mood: moods[Math.floor(Math.random() * moods.length)],
        stressLevel: Math.floor(Math.random() * 10) + 1,
        notes: `Sample mood entry ${i + 1}`,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))
      });
      await mood.save();
    }
    
    // Create health metrics
    for (let i = 0; i < 5; i++) {
      const healthMetric = new HealthMetric({
        userId: user._id,
        stressLevel: Math.floor(Math.random() * 10) + 1,
        sleepHours: Math.floor(Math.random() * 5) + 4, // 4-8 hours
        exerciseMinutes: Math.floor(Math.random() * 60) + 30, // 30-90 minutes
        waterGlasses: Math.floor(Math.random() * 4) + 4, // 4-8 glasses
        steps: Math.floor(Math.random() * 5000) + 5000, // 5000-10000 steps
        heartRate: Math.floor(Math.random() * 40) + 60, // 60-100 bpm
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))
      });
      await healthMetric.save();
    }
    
    // Create wellness activities
    for (let i = 0; i < 8; i++) {
      const activityType = wellnessActivities[Math.floor(Math.random() * wellnessActivities.length)];
      const activity = new WellnessActivity({
        userId: user._id,
        type: activityType,
        title: `${activityType.charAt(0).toUpperCase() + activityType.slice(1)} Session ${i + 1}`,
        duration: Math.floor(Math.random() * 60) + 15, // 15-75 minutes
        description: `Sample ${activityType} activity`,
        completed: Math.random() > 0.2, // 80% completion rate
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))
      });
      await activity.save();
    }
    
    console.log(`Created wellness data for user: ${user.email}`);
  }
}

// Create system logs
async function createSystemLogs(users) {
  console.log('Creating system logs...');
  const actions = ['LOGIN', 'LOGOUT', 'PROFILE_UPDATE', 'PASSWORD_CHANGE', 'WELLNESS_ENTRY'];
  const levels = ['info', 'warning', 'error'];
  
  for (let i = 0; i < 50; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const log = new SystemLog({
      level: levels[Math.floor(Math.random() * levels.length)],
      action: actions[Math.floor(Math.random() * actions.length)],
      message: `Sample system log ${i + 1}`,
      userId: user._id,
      details: { sample: true, index: i + 1 },
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000))
    });
    await log.save();
  }
  console.log('Created system logs');
}

// Create system configurations
async function createSystemConfigs() {
  console.log('Creating system configurations...');
  for (const config of systemConfigs) {
    const systemConfig = new SystemConfig(config);
    await systemConfig.save();
    console.log(`Created config: ${config.key}`);
  }
}

// Test API endpoints
async function testEndpoints() {
  console.log('\nTesting API endpoints...');
  const axios = require('axios');
  
  const baseURL = `http://localhost:${process.env.PORT || 5000}/api`;
  
  try {
    // Test health endpoint
    const healthResponse = await axios.get(`${baseURL}/health`);
    console.log('✓ Health check:', healthResponse.data);
    
    // Test login endpoint
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: 'john.doe@company.com',
      password: 'Admin@123'
    });
    console.log('✓ Login successful:', loginResponse.data.user.email);
    
    const token = loginResponse.data.token;
    
    // Test user profile endpoint
    const profileResponse = await axios.get(`${baseURL}/users/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✓ Profile retrieved:', profileResponse.data.email);
    
    // Test wellness dashboard endpoint
    const wellnessResponse = await axios.get(`${baseURL}/wellness/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✓ Wellness dashboard:', wellnessResponse.data);
    
    console.log('\n✅ All API tests passed!');
    
  } catch (error) {
    console.error('❌ API test failed:', error.response?.data || error.message);
  }
}

// Main function
async function main() {
  try {
    console.log('🚀 Starting database seeding...\n');
    
    await connectDB();
    await clearData();
    
    const createdDepartments = await createDepartments();
    const createdUsers = await createUsers();
    await createWellnessData(createdUsers);
    await createSystemLogs(createdUsers);
    await createSystemConfigs();
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nCreated data summary:');
    console.log(`- ${createdDepartments.length} departments`);
    console.log(`- ${createdUsers.length} users`);
    console.log(`- ${await Mood.countDocuments()} mood entries`);
    console.log(`- ${await WellnessActivity.countDocuments()} wellness activities`);
    console.log(`- ${await HealthMetric.countDocuments()} health metrics`);
    console.log(`- ${await SystemLog.countDocuments()} system logs`);
    console.log(`- ${await SystemConfig.countDocuments()} system configurations`);
    
    // Test endpoints if server is running
    console.log('\n🔍 Testing API endpoints...');
    await testEndpoints();
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Database disconnected. Seeding complete!');
    process.exit(0);
  }
}

// Run the seeder
if (require.main === module) {
  main();
}

module.exports = {
  connectDB,
  clearData,
  createDepartments,
  createUsers,
  createWellnessData,
  createSystemLogs,
  createSystemConfigs,
  testEndpoints
};