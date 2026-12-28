/**
 * ============================================================================
 * FILE: server/controllers/authController.js
 * PURPOSE: Handles user registration, login (Citizen & Admin), JWT generation,
 *          and active session profile lookup (/api/auth/me).
 * ============================================================================
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * signToken - Generates a signed JWT containing user ID and role.
 */
function signToken(user) {
  const secret = process.env.JWT_SECRET || 'gramconnect_super_secret_jwt_key_2026';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: user._id.toString(), role: user.role }, secret, { expiresIn });
}

/**
 * register - POST /api/auth/register
 * Registers a new citizen account in MongoDB Atlas and returns a JWT token.
 */
async function register(req, res, next) {
  try {
    const { name, email, phoneNumber, password, village, ward } = req.body;

    if (!name || !email || !phoneNumber || !password) {
      return res.status(400).json({ error: 'Name, email, phone number, and password are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name,
      email,
      phoneNumber,
      password,
      role: 'citizen', // Public registration always creates a citizen account
      village: village || 'Rampur Gram Panchayat',
      ward: ward || 'Ward 1',
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    return next(error);
  }
}

/**
 * login - POST /api/auth/login
 * Authenticates Citizen or Admin via email (or phoneNumber) + password.
 * Optionally validates expected portal role ('citizen' vs 'admin') so citizens
 * cannot log into the Admin login screen and vice versa.
 */
async function login(req, res, next) {
  try {
    const { identifier, email, password, expectedRole } = req.body;
    const loginKey = (identifier || email || '').trim();

    if (!loginKey || !password) {
      return res.status(400).json({ error: 'Email/Phone and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: loginKey.toLowerCase() }, { phoneNumber: loginKey }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        error:
          expectedRole === 'admin'
            ? 'This account is registered as a Citizen. Please use the Citizen Login portal.'
            : 'This account is an Admin account. Please use the Official Admin Login portal.',
      });
    }

    const token = signToken(user);
    return res.json({ token, user });
  } catch (error) {
    return next(error);
  }
}

/**
 * getMe - GET /api/auth/me
 * Returns the currently authenticated user's profile based on their JWT.
 */
async function getMe(req, res) {
  return res.json({ user: req.user });
}

/**
 * listDirectory - GET /api/auth/users (Admin only)
 * Returns registered citizens and officials for the Admin Directory view.
 */
async function listDirectory(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  listDirectory,
};
