/**
 * ============================================================================
 * FILE: server/routes/ticketRoutes.js
 * PURPOSE: Protected REST API routes for tickets, AI triage, chatbot,
 *          community upvotes, feedback, escalations, and OTP Satisfaction Lock.
 * ============================================================================
 */

const express = require('express');
const upload = require('../middleware/upload');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const ticketController = require('../controllers/ticketController');

const router = express.Router();

// Authenticated Citizen & Admin endpoints
router.post('/ai-analyze', protect, ticketController.analyzeComplaintPreview);
router.post('/chat', protect, ticketController.handleChatbotQuery);
router.get('/mine', protect, ticketController.getMyTickets);
router.get('/', protect, ticketController.getAllTickets);
router.post('/', protect, upload.single('voiceNote'), ticketController.createTicket);
router.post('/:id/upvote', protect, ticketController.toggleUpvote);
router.post('/:id/feedback', protect, ticketController.submitFeedback);

// Admin-only Governance & Satisfaction Lock endpoints
router.patch('/:id', protect, authorizeRoles('admin'), ticketController.updateTicketStatus);
router.patch('/:id/escalate', protect, authorizeRoles('admin'), ticketController.escalateTicket);
router.delete('/:id', protect, authorizeRoles('admin'), ticketController.deleteTicket);
router.post('/:id/generate-otp', protect, authorizeRoles('admin'), ticketController.generateSatisfactionOtp);
router.put('/:id/resolve', protect, authorizeRoles('admin'), ticketController.resolveTicketWithOtp);

module.exports = router;
