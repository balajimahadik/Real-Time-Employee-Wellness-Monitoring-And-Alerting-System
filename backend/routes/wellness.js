const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const { Mood, WellnessActivity, HealthMetric } = require('../models/Wellness');
const User = require('../models/User');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { SystemLog } = require('../models/Admin');
const moment = require('moment');

const router = express.Router();

const validateMood = [
  body('mood').isIn(['excellent', 'good', 'neutral', 'bad', 'terrible']).withMessage('Invalid mood value'),
  body('moodScore').isInt({ min: 1, max: 5 }).withMessage('Mood score must be between 1 and 5'),
  body('stressLevel').isInt({ min: 1, max: 10 }).withMessage('Stress level must be between 1 and 10'),
  body('energyLevel').isInt({ min: 1, max: 10 }).withMessage('Energy level must be between 1 and 10'),
  body('sleepHours').optional().isFloat({ min: 0, max: 24 }).withMessage('Sleep hours must be between 0 and 24'),
  body('sleepQuality').optional().isIn(['excellent', 'good', 'fair', 'poor']).withMessage('Invalid sleep quality'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
];

const validateActivity = [
  body('activityType').isIn(['exercise', 'meditation', 'break', 'social', 'learning', 'hobby']).withMessage('Invalid activity type'),
  body('activityName').trim().isLength({ min: 2, max: 100 }).withMessage('Activity name must be between 2 and 100 characters'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  body('durationUnit').optional().isIn(['minutes', 'hours']).withMessage('Duration unit must be minutes or hours'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be less than 500 characters')
];

const validateHealthMetric = [
  body('metricType').isIn(['weight', 'steps', 'heart_rate', 'blood_pressure', 'calories', 'water_intake']).withMessage('Invalid metric type'),
  body('value').isFloat({ min: 0 }).withMessage('Value must be a positive number'),
  body('unit').trim().isLength({ min: 1, max: 20 }).withMessage('Unit is required and must be less than 20 characters'),
  body('notes').optional().trim().isLength({ max: 200 }).withMessage('Notes must be less than 200 characters')
];

router.post('/mood', authMiddleware, validateMood, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { mood, moodScore, stressLevel, energyLevel, sleepHours, sleepQuality, notes, factors } = req.body;

    const today = moment().startOf('day');
    const existingMood = await Mood.findOne({
      userId: req.user._id,
      date: { $gte: today.toDate(), $lt: moment(today).endOf('day').toDate() }
    });

    if (existingMood) {
      return res.status(400).json({ error: 'Mood already recorded for today' });
    }

    const moodEntry = new Mood({
      userId: req.user._id,
      mood,
      moodScore,
      stressLevel,
      energyLevel,
      sleepHours,
      sleepQuality,
      notes,
      factors: factors || {}
    });

    await moodEntry.save();

    const user = await User.findById(req.user._id);
    if (user) {
      const recentMoods = await Mood.find({ userId: req.user._id })
        .sort({ date: -1 })
        .limit(7);
      
      const avgScore = recentMoods.reduce((sum, mood) => sum + mood.moodScore, 0) / recentMoods.length;
      user.wellnessScore = Math.round(avgScore * 20);
      user.totalWellnessPoints += 5;
      await user.save();
    }

    res.status(201).json({
      message: 'Mood recorded successfully',
      mood: moodEntry
    });
  } catch (error) {
    console.error('Record mood error:', error);
    res.status(500).json({ error: 'Failed to record mood' });
  }
});

router.get('/mood', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate, limit = 30 } = req.query;
    
    let query = { userId: req.user._id };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const moods = await Mood.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json({ moods });
  } catch (error) {
    console.error('Get mood history error:', error);
    res.status(500).json({ error: 'Failed to fetch mood history' });
  }
});

router.post('/activity', authMiddleware, validateActivity, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { activityType, activityName, duration, durationUnit, notes } = req.body;
    
    const wellnessPoints = Math.floor(duration * (durationUnit === 'hours' ? 10 : 0.5));

    const activity = new WellnessActivity({
      userId: req.user._id,
      activityType,
      activityName,
      duration,
      durationUnit: durationUnit || 'minutes',
      wellnessPoints,
      notes
    });

    await activity.save();

    const user = await User.findById(req.user._id);
    if (user) {
      user.totalWellnessPoints += wellnessPoints;
      await user.save();
    }

    res.status(201).json({
      message: 'Activity recorded successfully',
      activity,
      wellnessPointsEarned: wellnessPoints
    });
  } catch (error) {
    console.error('Record activity error:', error);
    res.status(500).json({ error: 'Failed to record activity' });
  }
});

router.get('/activity', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate, activityType, limit = 50 } = req.query;
    
    let query = { userId: req.user._id };
    
    if (startDate || endDate) {
      query.completedAt = {};
      if (startDate) query.completedAt.$gte = new Date(startDate);
      if (endDate) query.completedAt.$lte = new Date(endDate);
    }
    
    if (activityType) {
      query.activityType = activityType;
    }

    const activities = await WellnessActivity.find(query)
      .sort({ completedAt: -1 })
      .limit(parseInt(limit));

    const totalPoints = activities.reduce((sum, activity) => sum + activity.wellnessPoints, 0);

    res.json({ 
      activities,
      totalPoints,
      count: activities.length
    });
  } catch (error) {
    console.error('Get activity history error:', error);
    res.status(500).json({ error: 'Failed to fetch activity history' });
  }
});

router.post('/health-metric', authMiddleware, validateHealthMetric, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { metricType, value, unit, notes } = req.body;

    const metric = new HealthMetric({
      userId: req.user._id,
      metricType,
      value,
      unit,
      notes
    });

    await metric.save();

    res.status(201).json({
      message: 'Health metric recorded successfully',
      metric
    });
  } catch (error) {
    console.error('Record health metric error:', error);
    res.status(500).json({ error: 'Failed to record health metric' });
  }
});

router.get('/health-metric', authMiddleware, async (req, res) => {
  try {
    const { metricType, startDate, endDate, limit = 100 } = req.query;
    
    let query = { userId: req.user._id };
    
    if (metricType) query.metricType = metricType;
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const metrics = await HealthMetric.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json({ metrics });
  } catch (error) {
    console.error('Get health metrics error:', error);
    res.status(500).json({ error: 'Failed to fetch health metrics' });
  }
});

router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const today = moment().startOf('day');
    const weekAgo = moment(today).subtract(7, 'days');

    const [
      recentMoods,
      recentActivities,
      recentHealthMetrics,
      totalActivities,
      moodStreak
    ] = await Promise.all([
      Mood.find({ userId, date: { $gte: weekAgo.toDate() } })
        .sort({ date: -1 })
        .limit(7),
      
      WellnessActivity.find({ userId, completedAt: { $gte: weekAgo.toDate() } })
        .sort({ completedAt: -1 })
        .limit(10),
      
      HealthMetric.find({ userId, date: { $gte: weekAgo.toDate() } })
        .sort({ date: -1 })
        .limit(10),
      
      WellnessActivity.countDocuments({ userId }),
      
      Mood.find({ userId })
        .sort({ date: -1 })
        .limit(30)
    ]);

    const todayMood = recentMoods.find(mood => 
      moment(mood.date).isSame(today, 'day')
    );

    const avgMoodScore = recentMoods.length > 0 
      ? recentMoods.reduce((sum, mood) => sum + mood.moodScore, 0) / recentMoods.length 
      : 0;

    const totalWellnessPoints = recentActivities.reduce((sum, activity) => 
      sum + activity.wellnessPoints, 0
    );

    let currentStreak = 0;
    let streakFound = false;
    const sortedMoods = moodStreak.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    for (let i = 0; i < sortedMoods.length; i++) {
      const moodDate = moment(sortedMoods[i].date);
      const expectedDate = moment().subtract(i, 'days');
      
      if (moodDate.isSame(expectedDate, 'day')) {
        currentStreak++;
      } else {
        break;
      }
    }

    res.json({
      todayMood,
      recentMoods: recentMoods.slice(0, 7),
      recentActivities: recentActivities.slice(0, 5),
      recentHealthMetrics: recentHealthMetrics.slice(0, 5),
      statistics: {
        totalActivities,
        avgMoodScore: Math.round(avgMoodScore * 10) / 10,
        totalWellnessPoints,
        moodStreak: currentStreak,
        totalMoods: recentMoods.length
      }
    });
  } catch (error) {
    console.error('Get wellness dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch wellness dashboard' });
  }
});

module.exports = router;