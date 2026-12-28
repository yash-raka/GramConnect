/**
 * ============================================================================
 * FILE: server/models/Ticket.js
 * PURPOSE: Enhanced Mongoose schema for GramConnect civic complaints.
 *          Adds user ownership (userId), community upvotes, step-by-step
 *          audit timeline, citizen satisfaction rating, and AI triage metadata.
 * ============================================================================
 */

const mongoose = require('mongoose');

const TimelineEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, required: true },
    updatedBy: { type: String, default: 'System' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const TicketSchema = new mongoose.Schema(
  {
    // Reference to the Citizen who filed this complaint
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    userName: {
      type: String,
      required: [true, 'Citizen name is required'],
      trim: true,
    },

    phoneNumber: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },

    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
    },

    description: {
      type: String,
      required: [true, 'Complaint description is required'],
    },

    category: {
      type: String,
      required: true,
      enum: ['road', 'water', 'electricity', 'sanitation', 'street_light', 'drainage', 'other'],
      default: 'other',
    },

    priority: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },

    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },

    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },

    lat: {
      type: Number,
      default: null,
    },

    lng: {
      type: Number,
      default: null,
    },

    escalation_level: {
      type: String,
      enum: ['VILLAGE_PANCHAYAT', 'STATE_AUTHORITY'],
      default: 'VILLAGE_PANCHAYAT',
    },

    adminNotes: {
      type: String,
      default: '',
    },

    voiceNoteUrl: {
      type: String,
      default: null,
    },

    attachment: {
      kind: { type: String, enum: ['image', 'video'] },
      name: { type: String },
      url: { type: String },
    },

    // Community support upvotes (array of User ObjectIds so each user votes once)
    upvotes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // Chronological audit trail shown in Citizen Tracking & Admin Review
    timeline: {
      type: [TimelineEventSchema],
      default: [],
    },

    // Post-resolution Citizen Rating & Feedback
    citizenRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    citizenFeedback: {
      type: String,
      default: '',
    },

    // AI Triage Analysis (AWS Bedrock Claude 3 or local AI fallback)
    aiAnalysis: {
      predictedCategory: { type: String },
      predictedPriority: { type: String },
      sentiment: { type: String },
      summary: { type: String },
      suggestedAction: { type: String },
      provider: { type: String },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        ret.upvoteCount = Array.isArray(ret.upvotes) ? ret.upvotes.length : 0;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model('Ticket', TicketSchema);
