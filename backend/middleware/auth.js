const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { SystemLog } = require('../models/Admin');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ error: 'Token is not valid' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ error: 'Token is not valid' });
  }
};

const roleMiddleware = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions' });
    }

    next();
  };
};

const logActivity = async (req, res, next) => {
  try {
    const logData = {
      level: 'info',
      message: `${req.method} ${req.originalUrl}`,
      category: 'api',
      userId: req.user?._id || null,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent'),
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      metadata: {
        body: req.method !== 'GET' ? req.body : null,
        params: req.params,
        query: req.query
      }
    };

    await SystemLog.create(logData);
  } catch (error) {
    console.error('Activity logging error:', error);
  }
  
  next();
};

const rateLimitByUser = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const userId = req.user?._id || req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!requests.has(userId)) {
      requests.set(userId, []);
    }
    
    const userRequests = requests.get(userId).filter(time => time > windowStart);
    userRequests.push(now);
    requests.set(userId, userRequests);
    
    if (userRequests.length > max) {
      return res.status(429).json({ 
        error: 'Too many requests from this user, please try again later.' 
      });
    }
    
    next();
  };
};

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

module.exports = {
  generateToken,
  authMiddleware,
  roleMiddleware,
  logActivity,
  rateLimitByUser,
  validate
};