/**
 * ============================================================================
 * FILE: server/controllers/ticketController.js
 * PURPOSE: Controller layer for all Ticket, AI Triage, Chatbot, Community
 *          Upvotes, Feedback Ratings, Escalations, and OTP Satisfaction Lock.
 * ============================================================================
 */

const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const OTP = require('../models/OTP');
const { analyzeComplaint, generateChatbotReply } = require('../services/aiService');
const { uploadMediaFile } = require('../services/storageService');
const { sendOtpSms } = require('../services/notificationService');

/**
 * analyzeComplaintPreview - POST /api/tickets/ai-analyze
 */
async function analyzeComplaintPreview(req, res, next) {
  try {
    const { title, description } = req.body;
    if (!title && !description) {
      return res.status(400).json({ error: 'Please provide a title or description to analyze.' });
    }
    const analysis = await analyzeComplaint(title || '', description || '');
    return res.json(analysis);
  } catch (error) {
    return next(error);
  }
}

/**
 * handleChatbotQuery - POST /api/tickets/chat
 */
async function handleChatbotQuery(req, res, next) {
  try {
    const query = (req.body.query || '').trim();
    if (!query) {
      return res.status(400).json({ error: 'Query text is required.' });
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const orConditions = [{ phoneNumber: { $regex: escaped, $options: 'i' } }];

    if (mongoose.Types.ObjectId.isValid(query)) {
      orConditions.push({ _id: query });
    }

    const matchedTickets = await Ticket.find({ $or: orConditions })
      .sort({ createdAt: -1 })
      .limit(5);

    const reply = await generateChatbotReply(query, matchedTickets);
    return res.json({ reply, tickets: matchedTickets });
  } catch (error) {
    return next(error);
  }
}

/**
 * createTicket - POST /api/tickets
 * Creates a new complaint linked to the logged-in Citizen (req.user) and records
 * the initial timeline audit entry.
 */
async function createTicket(req, res, next) {
  try {
    const {
      userName,
      phoneNumber,
      title,
      description,
      category,
      priority,
      location,
      lat,
      lng,
      attachment,
    } = req.body;

    const voiceNoteUrl = req.file ? await uploadMediaFile(req.file) : null;

    let parsedAttachment;
    if (attachment) {
      parsedAttachment = typeof attachment === 'string' ? JSON.parse(attachment) : attachment;
    }

    const aiAnalysis = await analyzeComplaint(title, description);

    const citizenName = userName || req.user?.name || 'Citizen';
    const citizenPhone = phoneNumber || req.user?.phoneNumber || '';

    const ticket = await Ticket.create({
      userId: req.user?._id || null,
      userName: citizenName,
      phoneNumber: citizenPhone,
      title,
      description,
      category: category || aiAnalysis.predictedCategory || 'other',
      priority: priority || aiAnalysis.predictedPriority || 'medium',
      location,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      voiceNoteUrl,
      attachment: parsedAttachment,
      aiAnalysis,
      timeline: [
        {
          status: 'pending',
          note: `Complaint filed and triaged via ${aiAnalysis.provider} (${aiAnalysis.sentiment || 'Concerned'})`,
          updatedBy: citizenName,
        },
      ],
    });

    return res.status(201).json(ticket);
  } catch (error) {
    return next(error);
  }
}

/**
 * getAllTickets - GET /api/tickets
 * Returns community-wide tickets (supports ?status= and ?category= filters).
 */
async function getAllTickets(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }
    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    return res.json(tickets);
  } catch (error) {
    return next(error);
  }
}

/**
 * getMyTickets - GET /api/tickets/mine
 * Returns tickets belonging to the authenticated citizen (matched by userId or phone).
 */
async function getMyTickets(req, res, next) {
  try {
    const tickets = await Ticket.find({
      $or: [{ userId: req.user._id }, { phoneNumber: req.user.phoneNumber }],
    }).sort({ createdAt: -1 });
    return res.json(tickets);
  } catch (error) {
    return next(error);
  }
}

/**
 * toggleUpvote - POST /api/tickets/:id/upvote
 * Allows citizens to upvote / support a community issue once.
 */
async function toggleUpvote(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const userIdStr = req.user._id.toString();
    const alreadyUpvoted = ticket.upvotes.some((id) => id.toString() === userIdStr);

    if (alreadyUpvoted) {
      ticket.upvotes = ticket.upvotes.filter((id) => id.toString() !== userIdStr);
    } else {
      ticket.upvotes.push(req.user._id);
    }

    await ticket.save();
    return res.json(ticket);
  } catch (error) {
    return next(error);
  }
}

/**
 * submitFeedback - POST /api/tickets/:id/feedback
 * Allows the citizen to rate (1-5 stars) and comment on a resolved ticket.
 */
async function submitFeedback(req, res, next) {
  try {
    const { rating, feedback } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (ticket.status !== 'resolved') {
      return res.status(400).json({ error: 'Feedback can only be submitted after resolution.' });
    }

    ticket.citizenRating = Number(rating);
    ticket.citizenFeedback = feedback || '';
    ticket.timeline.push({
      status: 'feedback',
      note: `Citizen rated resolution ${rating}/5${feedback ? `: "${feedback}"` : ''}`,
      updatedBy: req.user.name,
    });

    await ticket.save();
    return res.json(ticket);
  } catch (error) {
    return next(error);
  }
}

/**
 * updateTicketStatus - PATCH /api/tickets/:id (Admin only)
 */
async function updateTicketStatus(req, res, next) {
  try {
    const { status, adminNotes } = req.body;

    if (status === 'resolved') {
      return res.status(400).json({
        error: 'Satisfaction Lock active: use /generate-otp and /resolve to mark a ticket resolved.',
      });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    if (status) ticket.status = status;
    if (adminNotes !== undefined) ticket.adminNotes = adminNotes;

    ticket.timeline.push({
      status: ticket.status,
      note: adminNotes || `Status updated to ${ticket.status.replace('_', ' ')}`,
      updatedBy: req.user?.name || 'Panchayat Admin',
    });

    await ticket.save();
    return res.json(ticket);
  } catch (error) {
    return next(error);
  }
}

/**
 * escalateTicket - PATCH /api/tickets/:id/escalate (Admin only)
 * Manually escalates a ticket to STATE_AUTHORITY.
 */
async function escalateTicket(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    ticket.escalation_level = 'STATE_AUTHORITY';
    ticket.timeline.push({
      status: 'escalated',
      note: req.body.reason || 'Manually escalated to State Authority by Panchayat Admin.',
      updatedBy: req.user?.name || 'Panchayat Admin',
    });

    await ticket.save();
    return res.json(ticket);
  } catch (error) {
    return next(error);
  }
}

/**
 * deleteTicket - DELETE /api/tickets/:id (Admin only)
 */
async function deleteTicket(req, res, next) {
  try {
    const deleted = await Ticket.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Ticket not found' });

    await OTP.deleteMany({ ticketId: req.params.id });
    return res.json({ message: 'Ticket deleted successfully', id: req.params.id });
  } catch (error) {
    return next(error);
  }
}

/**
 * generateSatisfactionOtp - POST /api/tickets/:id/generate-otp (Admin only)
 */
async function generateSatisfactionOtp(req, res, next) {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await OTP.deleteMany({ ticketId: ticket._id });
    await OTP.create({ ticketId: ticket._id, code, expiresAt });

    const smsResult = await sendOtpSms(ticket.phoneNumber, code, ticket._id.toString());
    return res.json({
      message: 'OTP generated and dispatched successfully',
      provider: smsResult.provider,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * resolveTicketWithOtp - PUT /api/tickets/:id/resolve (Admin only)
 */
async function resolveTicketWithOtp(req, res, next) {
  try {
    const { otp, adminNotes } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

    const validOtp = await OTP.findOne({
      ticketId: ticket._id,
      code: String(otp).trim(),
      expiresAt: { $gt: new Date() },
    });

    if (!validOtp) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    ticket.status = 'resolved';
    if (adminNotes !== undefined) ticket.adminNotes = adminNotes;
    ticket.timeline.push({
      status: 'resolved',
      note: `Verified via Citizen Satisfaction Lock OTP. ${adminNotes || ''}`.trim(),
      updatedBy: req.user?.name || 'Panchayat Admin',
    });

    await ticket.save();
    await validOtp.deleteOne();

    return res.json({
      message: 'Ticket resolved successfully via Satisfaction Lock',
      ticket,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  analyzeComplaintPreview,
  handleChatbotQuery,
  createTicket,
  getAllTickets,
  getMyTickets,
  toggleUpvote,
  submitFeedback,
  updateTicketStatus,
  escalateTicket,
  deleteTicket,
  generateSatisfactionOtp,
  resolveTicketWithOtp,
};
