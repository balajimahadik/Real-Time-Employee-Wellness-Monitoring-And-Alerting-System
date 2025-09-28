const nodemailer = require('nodemailer');
const Notification = require('../models/Analytics');

class NotificationService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async createNotification(userId, type, title, message, priority = 'medium') {
    try {
      const notification = new Notification.Notification({
        userId,
        type,
        title,
        message,
        priority,
        read: false
      });

      await notification.save();
      
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  async sendEmailNotification(email, subject, htmlContent) {
    try {
      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        console.log('Email configuration not set - skipping email notification');
        return false;
      }

      const mailOptions = {
        from: process.env.SMTP_USER,
        to: email,
        subject: subject,
        html: htmlContent
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', result.messageId);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  async sendWellnessReminder(userId, userEmail, wellnessType) {
    const messages = {
      mood: {
        title: 'Daily Mood Check-in Reminder',
        message: 'Don\'t forget to log your mood today! It helps us track your wellness journey.',
        emailSubject: 'Daily Wellness Reminder - Mood Check-in'
      },
      activity: {
        title: 'Wellness Activity Reminder',
        message: 'Time for your scheduled wellness activity! Take a break and focus on your well-being.',
        emailSubject: 'Wellness Activity Reminder'
      },
      health: {
        title: 'Health Metrics Update',
        message: 'Please update your health metrics (sleep, exercise, heart rate) for today.',
        emailSubject: 'Health Metrics Reminder'
      }
    };

    const reminder = messages[wellnessType] || messages.mood;

    // Create in-app notification
    await this.createNotification(
      userId,
      'wellness_reminder',
      reminder.title,
      reminder.message,
      'medium'
    );

    // Send email notification
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">${reminder.title}</h2>
        <p>Hello,</p>
        <p>${reminder.message}</p>
        <div style="background: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <p><strong>Quick Actions:</strong></p>
          <a href="http://localhost:3000/wellness" style="background: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Log Wellness Data</a>
        </div>
        <p style="color: #666; font-size: 12px;">This is an automated reminder from VisionWell.</p>
      </div>
    `;

    await this.sendEmailNotification(userEmail, reminder.emailSubject, emailHtml);
  }

  async sendAchievementNotification(userId, userEmail, achievementTitle, achievementDescription) {
    // Create in-app notification
    await this.createNotification(
      userId,
      'achievement',
      `🏆 Achievement Unlocked: ${achievementTitle}`,
      achievementDescription,
      'high'
    );

    // Send email notification
    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(45deg, #FFD700, #FFA500); padding: 20px; border-radius: 10px; text-align: center; color: white;">
          <h1>🏆 ACHIEVEMENT UNLOCKED! 🏆</h1>
          <h2>${achievementTitle}</h2>
          <p>${achievementDescription}</p>
        </div>
        <div style="padding: 20px;">
          <p>Congratulations on your achievement! Keep up the great work on your wellness journey.</p>
          <a href="http://localhost:3000/achievements" style="background: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Achievements</a>
        </div>
      </div>
    `;

    await this.sendEmailNotification(userEmail, '🏆 Achievement Unlocked!', emailHtml);
  }

  async sendSystemAlert(userId, userEmail, alertType, alertMessage) {
    const alertTypes = {
      maintenance: { title: 'System Maintenance', priority: 'medium' },
      update: { title: 'System Update', priority: 'medium' },
      security: { title: 'Security Alert', priority: 'high' },
      performance: { title: 'Performance Alert', priority: 'low' }
    };

    const alert = alertTypes[alertType] || { title: 'System Alert', priority: 'medium' };

    await this.createNotification(
      userId,
      'system_alert',
      alert.title,
      alertMessage,
      alert.priority
    );

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: ${alert.priority === 'high' ? '#f44336' : '#2196F3'}; color: white; padding: 20px; border-radius: 10px;">
          <h2>🔔 ${alert.title}</h2>
          <p>${alertMessage}</p>
        </div>
        <div style="padding: 20px;">
          <p>This is an important system notification. Please check your dashboard for more details.</p>
          <a href="http://localhost:3000/dashboard" style="background: #2196F3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Go to Dashboard</a>
        </div>
      </div>
    `;

    await this.sendEmailNotification(userEmail, alert.title, emailHtml);
  }

  async getUserNotifications(userId, limit = 20) {
    try {
      const notifications = await Notification.Notification.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();

      return notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  }

  async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { read: true, readAt: new Date() },
        { new: true }
      );

      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllAsRead(userId) {
    try {
      const result = await Notification.Notification.updateMany(
        { userId, read: false },
        { read: true, readAt: new Date() }
      );

      return result;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  async getUnreadCount(userId) {
    try {
      const count = await Notification.Notification.countDocuments({ userId, read: false });
      return count;
    } catch (error) {
      console.error('Error getting unread count:', error);
      throw error;
    }
  }

  async deleteNotification(notificationId, userId) {
    try {
      const result = await Notification.Notification.findOneAndDelete({
        _id: notificationId,
        userId
      });

      return result;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();