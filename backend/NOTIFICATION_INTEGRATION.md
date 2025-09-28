# VisionWell Notification System Integration Guide

## Overview

The VisionWell backend includes a comprehensive notification system that supports both in-app notifications and email notifications. This guide explains how to integrate and use the notification features.

## Features

### 🔔 In-App Notifications
- Real-time notifications using Socket.IO
- Notification persistence in MongoDB
- Unread notification count tracking
- Mark as read/delete functionality

### 📧 Email Notifications
- Configurable email templates
- SMTP support via Nodemailer
- Batch email processing
- Email delivery tracking

### 📱 Notification Types
- **Wellness Reminders**: Daily wellness check reminders
- **Achievement Notifications**: Milestone and goal completions
- **System Alerts**: Important system updates
- **HR Notifications**: HR-related announcements
- **Custom Notifications**: Custom business logic notifications

## Quick Start

### 1. Environment Configuration

Update your `.env` file with notification settings:

```env
# Notification Configuration
ENABLE_NOTIFICATIONS=true
ENABLE_EMAIL_NOTIFICATIONS=true

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=VisionWell <your_email@gmail.com>

# Socket.IO Configuration
SOCKET_PORT=5001
ENABLE_REALTIME_NOTIFICATIONS=true
```

### 2. Install Dependencies

```bash
npm install socket.io node-cron winston
```

### 3. Start the Notification Service

The notification service starts automatically with your server. No additional setup required.

## API Endpoints

### Notification Management

#### Get User Notifications
```http
GET /api/notifications
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "_id": "notification_id",
        "userId": "user_id",
        "type": "wellness_reminder",
        "title": "Daily Wellness Check",
        "message": "Don't forget to complete your daily wellness check!",
        "isRead": false,
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "total": 5,
    "unread": 3
  }
}
```

#### Get Unread Count
```http
GET /api/notifications/unread-count
Authorization: Bearer <token>
```

#### Mark Notification as Read
```http
PUT /api/notifications/:id/read
Authorization: Bearer <token>
```

#### Mark All as Read
```http
PUT /api/notifications/mark-all-read
Authorization: Bearer <token>
```

#### Delete Notification
```http
DELETE /api/notifications/:id
Authorization: Bearer <token>
```

### Test Endpoints

#### Send Wellness Reminder
```http
POST /api/notifications/test/wellness-reminder
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user_id",
  "message": "Custom reminder message (optional)"
}
```

#### Send Achievement Notification
```http
POST /api/notifications/test/achievement
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user_id",
  "achievement": "First Wellness Goal",
  "message": "Congratulations! You've completed your first wellness goal!"
}
```

## Integration Examples

### 1. Frontend Integration (Socket.IO)

```javascript
// Install Socket.IO client
npm install socket.io-client

// Connect to notification service
import io from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: localStorage.getItem('token')
  }
});

// Listen for notifications
socket.on('notification', (notification) => {
  console.log('New notification:', notification);
  // Update UI, show toast, etc.
});

// Listen for unread count updates
socket.on('unreadCount', (count) => {
  console.log('Unread notifications:', count);
  // Update badge in UI
});
```

### 2. Backend Integration (Creating Notifications)

```javascript
const NotificationService = require('./services/notificationService');

// Create notification service instance
const notificationService = new NotificationService();

// Send wellness reminder
await notificationService.sendWellnessReminder(userId, {
  title: "Daily Check-in Reminder",
  message: "Time for your daily wellness check!"
});

// Send achievement notification
await notificationService.sendAchievementNotification(userId, {
  achievement: "7-Day Streak",
  title: "Achievement Unlocked!",
  message: "You've maintained a 7-day wellness streak!"
});

// Send custom notification
await notificationService.createNotification({
  userId: userId,
  type: 'custom',
  title: 'Custom Notification',
  message: 'Your custom message here',
  sendEmail: true
});
```

### 3. Scheduled Notifications

```javascript
const cron = require('node-cron');

// Daily wellness reminders at 9 AM
const notificationService = new NotificationService();

cron.schedule('0 9 * * *', async () => {
  console.log('Running daily wellness reminder job...');
  
  // Get all active users
  const users = await User.find({ isActive: true });
  
  // Send reminders to each user
  for (const user of users) {
    await notificationService.sendWellnessReminder(user._id);
  }
});

// Weekly achievement summary every Monday at 10 AM
cron.schedule('0 10 * * 1', async () => {
  console.log('Running weekly achievement summary...');
  
  // Get users with achievements this week
  const users = await User.find({ 
    lastAchievementDate: { 
      $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) 
    }
  });
  
  // Send achievement summaries
  for (const user of users) {
    await notificationService.sendAchievementSummary(user._id);
  }
});
```

## Email Templates

### Default Templates

The system includes default email templates for different notification types:

#### Wellness Reminder Email
```html
Subject: Daily Wellness Check Reminder

Hi {name},

This is your friendly reminder to complete your daily wellness check!

Click here to log your wellness data: {wellness_link}

Stay healthy,
The VisionWell Team
```

#### Achievement Email
```html
Subject: 🎉 Achievement Unlocked!

Congratulations {name}!

You've unlocked the achievement: {achievement_name}

{achievement_description}

Keep up the great work!
The VisionWell Team
```

### Custom Email Templates

You can create custom email templates:

```javascript
// Custom template
const customTemplate = {
  subject: 'Welcome to VisionWell!',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h1 style="color: #4CAF50;">Welcome!</h1>
      <p>Hello {name},</p>
      <p>Welcome to VisionWell! We're excited to have you on board.</p>
      <p>Get started by completing your first wellness check.</p>
      <a href="{dashboard_link}" style="background: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
        Get Started
      </a>
    </div>
  `,
  text: 'Welcome {name}! Get started with VisionWell at {dashboard_link}'
};

// Send with custom template
await notificationService.sendEmail(user.email, customTemplate, {
  name: user.name,
  dashboard_link: 'http://localhost:3000/dashboard'
});
```

## Configuration Options

### Notification Settings

```javascript
// In your service or controller
const notificationConfig = {
  // Enable/disable notifications
  enabled: true,
  
  // Email settings
  email: {
    enabled: true,
    service: 'gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  },
  
  // Rate limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  },
  
  // Notification retention
  retention: {
    deleteAfterDays: 30,
    archiveAfterDays: 7
  }
};
```

### Socket.IO Configuration

```javascript
// server.js or separate socket configuration
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  },
  auth: {
    type: "Bearer"
  }
});

// Socket authentication middleware
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return next(new Error("Authentication error"));
    }
    
    socket.userId = user._id;
    next();
  } catch (err) {
    next(new Error("Authentication error"));
  }
});
```

## Testing

### Unit Tests

```javascript
// test/notification.test.js
const request = require('supertest');
const app = require('../server');
const Notification = require('../models/Notification');

describe('Notification API', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Setup test user and get auth token
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    
    authToken = response.body.token;
    userId = response.body.user._id;
  });

  test('Should get user notifications', async () => {
    const response = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('notifications');
  });

  test('Should create notification', async () => {
    const response = await request(app)
      .post('/api/notifications/test/wellness-reminder')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        userId: userId,
        message: 'Test reminder'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});
```

### Integration Tests

```bash
# Test notification endpoints
npm test -- --testPathPattern=notification

# Test with coverage
npm test -- --coverage --testPathPattern=notification
```

## Troubleshooting

### Common Issues

#### 1. Email Not Sending
```bash
# Check email configuration
node -e "console.log(require('dotenv').config())"

# Test email service
node scripts/testEmail.js
```

#### 2. Socket.IO Connection Issues
```javascript
// Debug socket connections
io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
  });
});
```

#### 3. Notification Not Persisting
```bash
# Check MongoDB connection
mongo
> use visionwell
> db.notifications.find().limit(5)
```

### Debug Mode

Enable debug logging:

```bash
# Set debug environment variable
DEBUG=visionwell:notifications npm run dev
```

## Performance Optimization

### 1. Database Indexing

```javascript
// models/Notification.js
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ isRead: 1, userId: 1 });
notificationSchema.index({ type: 1, createdAt: -1 });
```

### 2. Caching

```javascript
// Redis caching for unread counts
const redis = require('redis');
const client = redis.createClient();

// Cache unread count
async function getUnreadCount(userId) {
  const cacheKey = `unread_count:${userId}`;
  const cached = await client.get(cacheKey);
  
  if (cached) {
    return parseInt(cached);
  }
  
  const count = await Notification.countDocuments({ 
    userId, 
    isRead: false 
  });
  
  // Cache for 5 minutes
  await client.setex(cacheKey, 300, count);
  return count;
}
```

### 3. Batch Processing

```javascript
// Batch email sending
async function sendBatchNotifications(notifications) {
  const batchSize = 50;
  const batches = [];
  
  for (let i = 0; i < notifications.length; i += batchSize) {
    batches.push(notifications.slice(i, i + batchSize));
  }
  
  for (const batch of batches) {
    await Promise.all(batch.map(notification => 
      sendEmailNotification(notification)
    ));
    
    // Small delay between batches
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}
```

## Security Considerations

### 1. Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const notificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many notification requests'
});

app.use('/api/notifications', notificationLimiter);
```

### 2. Input Validation
```javascript
const { body, validationResult } = require('express-validator');

const validateNotification = [
  body('userId').isMongoId().withMessage('Invalid user ID'),
  body('type').isIn(['wellness_reminder', 'achievement', 'system']).withMessage('Invalid notification type'),
  body('message').isLength({ min: 1, max: 500 }).withMessage('Message must be 1-500 characters')
];
```

### 3. Authentication
```javascript
const jwt = require('jsonwebtoken');

const authenticateNotification = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};
```

## Support

For issues and questions:
- Check the troubleshooting section above
- Review the API documentation
- Check server logs in `logs/` directory
- Contact support at support@visionwell.com