const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'neutral', 'bad', 'terrible'],
    required: true
  },
  moodScore: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  stressLevel: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  energyLevel: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  sleepQuality: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor'],
  },
  notes: {
    type: String,
    maxlength: 500
  },
  factors: {
    workRelated: { type: Boolean, default: false },
    personal: { type: Boolean, default: false },
    health: { type: Boolean, default: false },
    weather: { type: Boolean, default: false },
    social: { type: Boolean, default: false }
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const wellnessActivitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['exercise', 'meditation', 'break', 'social', 'learning', 'hobby'],
    required: true
  },
  activityName: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number,
    required: true,
    min: 1
  },
  durationUnit: {
    type: String,
    enum: ['minutes', 'hours'],
    default: 'minutes'
  },
  wellnessPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  completedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 500
  }
}, {
  timestamps: true
});

const healthMetricSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  metricType: {
    type: String,
    enum: ['weight', 'steps', 'heart_rate', 'blood_pressure', 'calories', 'water_intake'],
    required: true
  },
  value: {
    type: Number,
    required: true
  },
  unit: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    maxlength: 200
  }
}, {
  timestamps: true
});

moodSchema.index({ userId: 1, date: -1 });
moodSchema.index({ date: -1 });

wellnessActivitySchema.index({ userId: 1, completedAt: -1 });
wellnessActivitySchema.index({ activityType: 1 });

healthMetricSchema.index({ userId: 1, metricType: 1, date: -1 });
healthMetricSchema.index({ date: -1 });

module.exports = {
  Mood: mongoose.model('Mood', moodSchema),
  WellnessActivity: mongoose.model('WellnessActivity', wellnessActivitySchema),
  HealthMetric: mongoose.model('HealthMetric', healthMetricSchema)
};