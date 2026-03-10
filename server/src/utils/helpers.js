import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';

// Generate unique ID
export const generateId = () => uuidv4();

// Generate invite code
export const generateInviteCode = () => {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
};

// Generate JWT token
export const generateToken = (payload, expiresIn = '7d') => {
  return jwt.sign(payload, process.env.JWT_SECRET || 'default-secret', { expiresIn });
};

// Verify JWT token
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET || 'default-secret');
  } catch (error) {
    return null;
  }
};

// Generate refresh token
export const generateRefreshToken = (userId) => {
  return generateToken({ userId, type: 'refresh' }, '30d');
};

// Generate access token
export const generateAccessToken = (userId) => {
  return generateToken({ userId, type: 'access' }, '15m');
};

// Generate verification token
export const generateVerificationToken = (userId) => {
  return generateToken({ userId, type: 'verification' }, '24h');
};

// Generate reset password token
export const generateResetToken = (userId) => {
  return generateToken({ userId, type: 'reset' }, '1h');
};

// Hash utility (for non-password data)
export const hash = async (data, saltRounds = 10) => {
  const bcrypt = await import('bcryptjs');
  const salt = await bcrypt.genSalt(saltRounds);
  return bcrypt.hash(data, salt);
};

// Compare utility
export const compare = async (data, hash) => {
  const bcrypt = await import('bcryptjs');
  return bcrypt.compare(data, hash);
};

// Rate limit key generator
export const rateLimitKey = (req) => {
  return req.ip || req.headers['x-forwarded-for'] || 'unknown';
};

// Pagination helper
export const paginate = (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return { skip, limit: parseInt(limit) };
};

// Sort helper
export const parseSort = (sortBy = 'createdAt', order = 'desc') => {
  const sortOrder = order.toLowerCase() === 'asc' ? 1 : -1;
  return { [sortBy]: sortOrder };
};

// File size formatter
export const formatFileSize = (bytes) => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  
  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

// Sanitize user object
export const sanitizeUser = (user) => {
  const { password, __v, ...sanitized } = user.toObject ? user.toObject() : user;
  return sanitized;
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function
export const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Sleep utility
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Retry utility
export const retry = async (fn, retries = 3, delay = 1000) => {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    await sleep(delay);
    return retry(fn, retries - 1, delay * 2);
  }
};
