/**
 * ============================================================================
 * FILE: server/services/notificationService.js
 * PURPOSE: Sends Satisfaction Lock OTP SMS messages to citizens via AWS SNS
 *          (Simple Notification Service) when enabled, or logs a simulated SMS
 *          to the server console during local development.
 * ============================================================================
 */

const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');

/**
 * sendOtpSms - Dispatches the 6-digit Satisfaction Lock OTP to the citizen's phone.
 *
 * @param {string} phoneNumber - Citizen's phone number
 * @param {string} otpCode - 6-digit numeric OTP
 * @param {string} ticketId - MongoDB Ticket ID for reference
 * @returns {Promise<{provider: string}>} Delivery provider used
 */
async function sendOtpSms(phoneNumber, otpCode, ticketId) {
  const message = `GramConnect Satisfaction Lock: Your OTP to confirm resolution of ticket ${ticketId} is ${otpCode}. Valid for 10 minutes. Do NOT share if work is incomplete.`;

  // Normalize Indian phone numbers to E.164 format if needed for AWS SNS
  const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber.replace(/\D/g, '')}`;

  if (process.env.ENABLE_AWS_SNS === 'true') {
    try {
      const sns = new SNSClient({
        region: process.env.AWS_REGION || 'ap-south-1',
      });

      await sns.send(
        new PublishCommand({
          PhoneNumber: formattedPhone,
          Message: message,
        })
      );

      console.log(`[AWS SNS] OTP SMS sent to ${formattedPhone}`);
      return { provider: 'aws-sns' };
    } catch (error) {
      console.warn('[AWS SNS] Failed to send SMS, falling back to console log:', error.message);
    }
  }

  // Local development fallback: print OTP clearly in terminal so developer can test Satisfaction Lock
  console.log('\n======================================================');
  console.log(`[LOCAL SMS SIMULATION] To: ${formattedPhone}`);
  console.log(`Ticket ID : ${ticketId}`);
  console.log(`OTP Code  : ${otpCode}`);
  console.log('======================================================\n');

  return { provider: 'local-console-simulation' };
}

module.exports = {
  sendOtpSms,
};
