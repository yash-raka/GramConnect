/**
 * ============================================================================
 * FILE: server/models/OTP.js
 * PURPOSE: Defines the Mongoose Schema for Satisfaction Lock OTPs.
 *          Prevents fake-resolution fraud by requiring citizen OTP verification
 *          before an official can mark a complaint as 'resolved'.
 * ============================================================================
 */

const mongoose = require('mongoose');

/**
 * OTPSchema - Stores temporary 6-digit verification codes linked to a Ticket.
 */
const OTPSchema = new mongoose.Schema(
  {
    // Reference to the specific Ticket document in MongoDB
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ticket',
      required: true,
    },

    // 6-digit numeric OTP string
    code: {
      type: String,
      required: true,
    },

    // Expiration timestamp (typically 10 minutes after generation)
    expiresAt: {
      type: Date,
      required: true,
      // MongoDB TTL (Time-To-Live) index automatically deletes expired OTP docs
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
  }
);

// Export the OTP model
module.exports = mongoose.model('OTP', OTPSchema);
