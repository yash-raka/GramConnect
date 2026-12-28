/**
 * ============================================================================
 * FILE: server/jobs/escalationJob.js
 * PURPOSE: Encapsulates the scheduled background cron job for the 7-day
 *          Automatic Escalation Matrix.
 * ============================================================================
 */

const cron = require('node-cron');
const Ticket = require('../models/Ticket');

/**
 * startEscalationJob - Schedules a daily midnight job ('0 0 * * *') that
 *                      finds unresolved tickets older than 7 days and
 *                      escalates them from VILLAGE_PANCHAYAT to STATE_AUTHORITY.
 */
function startEscalationJob() {
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron] Running 7-day Automatic Escalation Matrix check...');
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const result = await Ticket.updateMany(
        {
          status: { $ne: 'resolved' },
          escalation_level: { $ne: 'STATE_AUTHORITY' },
          createdAt: { $lt: sevenDaysAgo },
        },
        {
          $set: { escalation_level: 'STATE_AUTHORITY' },
        }
      );

      console.log(
        `[Cron] Escalation complete. Escalated ${result.modifiedCount} tickets to STATE_AUTHORITY.`
      );
    } catch (error) {
      console.error('[Cron] Auto-escalation error:', error);
    }
  });
}

module.exports = { startEscalationJob };
