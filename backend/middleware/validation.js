const { validationResult, body, param, query } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        error: 'No token provided, authorization denied' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        error: 'Token is not valid' 
      });
    }

    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        error: 'Account is deactivated' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ 
      success: false,
      error: 'Token is not valid' 
    });
  }
};

// Sanitization helpers
const sanitizeInput = (value) => {
  if (typeof value === 'string') {
    return value.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }
  return value;
};

// Custom validators
const isStrongPassword = (value) => {
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return strongPasswordRegex.test(value);
};

const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validation rules for different routes
const authValidation = {
  register: [
    body('name')
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
      .customSanitizer(sanitizeInput),
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address')
      .custom((value) => isValidEmail(value))
      .withMessage('Please provide a valid email address'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .custom((value) => isStrongPassword(value))
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
    body('employeeId')
      .optional()
      .trim()
      .isLength({ min: 3, max: 20 })
      .withMessage('Employee ID must be between 3 and 20 characters'),
    body('department')
      .optional()
      .isMongoId()
      .withMessage('Invalid department ID'),
    body('role')
      .optional()
      .isIn(['employee', 'hr', 'admin'])
      .withMessage('Role must be employee, hr, or admin')
  ],
  
  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address'),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  
  forgotPassword: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address')
  ],
  
  resetPassword: [
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .custom((value) => isStrongPassword(value))
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
  ]
};

const userValidation = {
  updateProfile: [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Name must be between 2 and 50 characters')
      .customSanitizer(sanitizeInput),
    body('email')
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage('Please provide a valid email address'),
    body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Please provide a valid phone number'),
    body('department')
      .optional()
      .isMongoId()
      .withMessage('Invalid department ID')
  ],
  
  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('New password must be at least 8 characters long')
      .custom((value) => isStrongPassword(value))
      .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character')
  ]
};

const wellnessValidation = {
  moodEntry: [
    body('mood')
      .isInt({ min: 1, max: 10 })
      .withMessage('Mood must be between 1 and 10'),
    body('stress')
      .optional()
      .isInt({ min: 1, max: 10 })
      .withMessage('Stress level must be between 1 and 10'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Notes must not exceed 500 characters')
      .customSanitizer(sanitizeInput),
    body('factors')
      .optional()
      .isArray()
      .withMessage('Factors must be an array'),
    body('factors.*')
      .isIn(['work', 'personal', 'health', 'sleep', 'exercise', 'social', 'weather'])
      .withMessage('Invalid factor type')
  ],
  
  healthMetric: [
    body('metricType')
      .isIn(['sleep', 'exercise', 'heartRate', 'weight', 'bloodPressure', 'steps'])
      .withMessage('Invalid metric type'),
    body('value')
      .notEmpty()
      .withMessage('Value is required'),
    body('unit')
      .optional()
      .isLength({ max: 20 })
      .withMessage('Unit must not exceed 20 characters'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Notes must not exceed 200 characters')
      .customSanitizer(sanitizeInput)
  ],
  
  wellnessActivity: [
    body('activityId')
      .isMongoId()
      .withMessage('Invalid activity ID'),
    body('duration')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Duration must be a positive number'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Notes must not exceed 500 characters')
      .customSanitizer(sanitizeInput)
  ]
};

const analyticsValidation = {
  dateRange: [
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid ISO date'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid ISO date'),
    query('department')
      .optional()
      .isMongoId()
      .withMessage('Invalid department ID'),
    query('format')
      .optional()
      .isIn(['json', 'csv'])
      .withMessage('Format must be json or csv')
  ]
};

const adminValidation = {
  systemConfig: [
    body('key')
      .notEmpty()
      .trim()
      .isLength({ max: 50 })
      .withMessage('Config key must not exceed 50 characters'),
    body('value')
      .notEmpty()
      .withMessage('Config value is required'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 200 })
      .withMessage('Description must not exceed 200 characters')
  ],
  
  userStatus: [
    body('userId')
      .isMongoId()
      .withMessage('Invalid user ID'),
    body('isActive')
      .isBoolean()
      .withMessage('isActive must be a boolean value')
  ]
};

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(error => error.message);
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: errors
    });
  }

  // MongoDB duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      error: `${field} already exists`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: 'Token expired'
    });
  }

  // Rate limiting errors
  if (err.statusCode === 429) {
    return res.status(429).json({
      success: false,
      error: 'Too many requests, please try again later'
    });
  }

  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = {
  validate,
  authenticate,
  sanitizeInput,
  isStrongPassword,
  isValidEmail,
  authValidation,
  userValidation,
  wellnessValidation,
  analyticsValidation,
  adminValidation,
  errorHandler
};