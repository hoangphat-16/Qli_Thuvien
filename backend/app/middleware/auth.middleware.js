const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/api-error');

exports.verifyToken = async (req, res, next) => {
  const header = req.headers['authorization'];
  if (!header) return next(new ApiError(401, 'No token provided'));
  const parts = header.split(' ');
  if (parts.length !== 2) return next(new ApiError(401, 'Invalid token'));
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    
    req.user = { 
        id: decoded.id, 
        role: decoded.role, 
        type: decoded.type 
    };
    next();
  } catch (err) {
    next(new ApiError(401, 'Unauthorized'));
  }
};

exports.isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return next(new ApiError(403, 'Require admin role'));
};