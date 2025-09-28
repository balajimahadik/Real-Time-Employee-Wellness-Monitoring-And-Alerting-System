const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const notificationService = require('../services/notificationService');
const { authenticate, validate } = require('../middleware/validation');
const User = require('../models/User');

// Get user's notifications
router.get('/',
  authenticate,
  async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 20;
      const notifications = await notificationService.getUserNotifications(req.user.id, limit);
      
      res.json({
        success: true,
        notifications,
        count: notifications.length
      });
    } catch (error) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch notifications'
      });
    }
  }
);

// Get unread notification count
router.get('/unread-count',
  authenticate,
  async (req, res) => {
    try {
      const count = await notificationService.getUnreadCount(req.user.id);
      
      res.json({
        success: true,
        unreadCount: count
      });
    } catch (error) {
      console.error('Error fetching unread count:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch unread count'
      });
    }
  }
);

// Mark notification as read
router.put('/:id/read',
  authenticate,
  [
    param('id').isMongoId().withMessage('Invalid notification ID')
  ],
  validate,
  async (req, res) => {
    try {
      const notification = await notificationService.markAsRead(req.params.id, req.user.id);
      
      if (!notification) {
        return res.status(404).json({
          success: false,
          error: 'Notification not found'
        });
      }
      
      res.json({
        success: true,
        notification
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to mark notification as read'
      });
    }
  }
);

// Mark all notifications as read
router.put('/read-all',
  authenticate,
  async (req, res) => {
    try {
      const result = await notificationService.markAllAsRead(req.user.id);
      
      res.json({
        success: true,
        message: `${result.modifiedCount} notifications marked as read`
      });
    } catch (error) {
      console.error('Error marking all as read:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to mark all notifications as read'
      });
    }
  }
);

// Delete notification
router.delete('/:id',
  authenticate,
  [
    param('id').isMongoId().withMessage('Invalid notification ID')
  ],
  validate,
  async (req, res) => {
    try {
      const result = await notificationService.deleteNotification(req.params.id, req.user.id);
      
      if (!result) {
        return res.status(404).json({
          success: false,
          error: 'Notification not found'
        });
      }
      
      res.json({
        success: true,
        message: 'Notification deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting notification:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete notification'
      });
    }
  }
);

// Create wellness reminder (for testing)
router.post('/wellness-reminder',
  authenticate,
  [
    body('wellnessType').isIn(['mood', 'activity', 'health']).withMessage('Invalid wellness type')
  ],
  validate,
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      await notificationService.sendWellnessReminder(
        req.user.id,
        user.email,
        req.body.wellnessType
      );
      
      res.json({
        success: true,
        message: 'Wellness reminder sent successfully'
      });
    } catch (error) {
      console.error('Error sending wellness reminder:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to send wellness reminder'
      });
    }
  }
);

// Create achievement notification (for testing)
router.post('/achievement',
  authenticate,
  [
    body('achievementTitle').notEmpty().withMessage('Achievement title is required'),
    body('achievementDescription').notEmpty().withMessage('Achievement description is required')
  ],
  validate,
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      await notificationService.sendAchievementNotification(
        req.user.id,
        user.email,
        req.body.achievementTitle,
        req.body.achievementDescription
      );
      
      res.json({
        success: true,
        message: 'Achievement notification sent successfully'
      });
    } catch (error) {
      console.error('Error sending achievement notification:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to send achievement notification'
      });
    }
  }
);

module.exports = router;