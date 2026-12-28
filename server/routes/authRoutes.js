/**
 * ============================================================================
 * FILE: server/routes/authRoutes.js
 * PURPOSE: Authentication & directory API route definitions under /api/auth.
 * ============================================================================
 */

const express = require('express');
const authController = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', protect, authController.getMe);
router.get('/users', protect, authorizeRoles('admin'), authController.listDirectory);

module.exports = router;
