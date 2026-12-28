/**
 * ============================================================================
 * FILE: server/middleware/authMiddleware.js
 * PURPOSE: Express authentication & Role-Based Access Control (RBAC) middleware.
 *          Verifies JWT Bearer tokens and enforces 'citizen' vs 'admin' access.
 * ============================================================================
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * protect - Validates the Authorization: Bearer <token> header, decodes the JWT,
 *           and attaches the authenticated user document to req.user.
 */
async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'gramconnect_super_secret_jwt_key_2026';

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
  }
}

/**
 * authorizeRoles - Restricts access to specific user roles (e.g., 'admin').
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }
    return next();
  };
}

module.exports = {
  protect,
  authorizeRoles,
};
