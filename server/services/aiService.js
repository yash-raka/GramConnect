/**
 * ============================================================================
 * FILE: server/services/aiService.js
 * PURPOSE: Provides AI-powered complaint triage and chatbot intelligence using
 *          AWS Bedrock (Claude 3 Haiku) with a seamless local fallback engine
 *          when running offline without AWS credentials.
 * ============================================================================
 */

const { BedrockRuntimeClient, InvokeModelCommand } = require('@aws-sdk/client-bedrock-runtime');

// Initialize AWS Bedrock client only if AWS Bedrock is enabled via .env
const isBedrockEnabled = () => process.env.ENABLE_AWS_BEDROCK === 'true';

let bedrockClient = null;
function getBedrockClient() {
  if (!bedrockClient) {
    bedrockClient = new BedrockRuntimeClient({
      region: process.env.AWS_REGION || 'ap-south-1',
    });
  }
  return bedrockClient;
}

/**
 * localAnalyzeComplaint - Deterministic keyword & heuristic AI fallback.
 *
 * Why this exists:
 * Allows developers and reviewers to test AI Triage locally on their machine
 * without needing an active AWS account or incurring Bedrock API costs.
 *
 * @param {string} title - Complaint headline
 * @param {string} description - Detailed complaint text
 * @returns {object} Structured AI analysis object
 */
function localAnalyzeComplaint(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();

  // 1. Predict civic category based on domain keywords
  let predictedCategory = 'other';
  if (/(water|pipe|leak|drinking|handpump|borewell|tap|tank)/.test(text)) {
    predictedCategory = 'water';
  } else if (/(road|pothole|highway|bridge|mud|crack|asphalt)/.test(text)) {
    predictedCategory = 'road';
  } else if (/(electric|power|wire|transformer|pole|outage|voltage|current)/.test(text)) {
    predictedCategory = 'electricity';
  } else if (/(garbage|trash|waste|clean|sanitation|toilet|sweeper|smell)/.test(text)) {
    predictedCategory = 'sanitation';
  } else if (/(light|lamp|dark|bulb|street light|streetlight)/.test(text)) {
    predictedCategory = 'street_light';
  } else if (/(drain|sewer|flood|gutter|stagnant|overflow|culvert)/.test(text)) {
    predictedCategory = 'drainage';
  }

  // 2. Predict urgency/priority based on hazard & severity keywords
  let predictedPriority = 'medium';
  let sentiment = 'Concerned';
  if (/(emergency|danger|shock|spark|collapse|hospital|school|contaminated|days|flooded|urgent)/.test(text)) {
    predictedPriority = 'urgent';
    sentiment = 'Critical';
  } else if (/(broken|blocked|no water|no power|dark|unsafe|overflowing|damaged)/.test(text)) {
    predictedPriority = 'high';
    sentiment = 'Frustrated';
  } else if (/(minor|request|slow|paint|maintenance)/.test(text)) {
    predictedPriority = 'low';
    sentiment = 'Neutral';
  }

  // 3. Map department-specific recommended first action for the Panchayat official
  const actionMap = {
    water: 'Dispatch Panchayat water technician to inspect pipeline/handpump and test water quality.',
    road: 'Assign Junior Engineer (JE) for site measurement and temporary pothole/gravel patching.',
    electricity: 'Alert local DISCOM / lineman immediately to inspect transformer and exposed wiring.',
    sanitation: 'Schedule Gram Panchayat sanitation crew and waste collection tractor for cleanup.',
    street_light: 'Send village electrician to replace LED fixture or repair pole timer switch.',
    drainage: 'Deploy desilting team to clear blocked culvert and prevent waterlogging.',
    other: 'Route ticket to Panchayat Secretary for field verification within 24 hours.',
  };

  return {
    predictedCategory,
    predictedPriority,
    sentiment,
    summary: title ? `${predictedCategory.toUpperCase()} issue: ${title.slice(0, 90)}` : 'Civic complaint requiring inspection.',
    suggestedAction: actionMap[predictedCategory] || actionMap.other,
    provider: 'local-ai-fallback',
  };
}

/**
 * analyzeComplaint - Analyzes a civic complaint using AWS Bedrock (Claude 3 Haiku)
 *                    or falls back to localAnalyzeComplaint() if Bedrock is disabled.
 *
 * @param {string} title - Complaint title
 * @param {string} description - Complaint description
 * @returns {Promise<object>} AI triage result
 */
async function analyzeComplaint(title, description) {
  if (!isBedrockEnabled()) {
    return localAnalyzeComplaint(title, description);
  }

  try {
    const client = getBedrockClient();
    const modelId = process.env.AWS_BEDROCK_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0';

    // Construct a strict JSON prompt for AWS Bedrock Claude 3 Messages API
    const prompt = `You are a civic-tech AI triage assistant for rural Indian Gram Panchayats.
Analyze the following citizen complaint and respond ONLY with a valid JSON object (no markdown, no extra text):
{
  "predictedCategory": one of ["road", "water", "electricity", "sanitation", "street_light", "drainage", "other"],
  "predictedPriority": one of ["low", "medium", "high", "urgent"],
  "sentiment": one of ["Critical", "Frustrated", "Concerned", "Neutral"],
  "summary": "one-sentence summary for the Panchayat official",
  "suggestedAction": "concrete next step for the local government team"
}

Complaint Title: ${title}
Complaint Description: ${description}`;

    const command = new InvokeModelCommand({
      modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 300,
        temperature: 0.2,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    const response = await client.send(command);
    const decoded = JSON.parse(new TextDecoder().decode(response.body));
    const rawText = decoded.content?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return {
      ...parsed,
      provider: 'aws-bedrock',
    };
  } catch (error) {
    console.warn('[AWS Bedrock] Falling back to local AI triage:', error.message);
    return localAnalyzeComplaint(title, description);
  }
}

/**
 * generateChatbotReply - Generates a helpful conversational response for the
 *                        GramConnect citizen chatbot using AWS Bedrock or local logic.
 *
 * @param {string} userMessage - What the citizen typed
 * @param {Array} matchedTickets - Any tickets found in MongoDB matching their query
 * @returns {Promise<string>} Natural-language reply
 */
async function generateChatbotReply(userMessage, matchedTickets) {
  if (matchedTickets.length > 0) {
    return matchedTickets.length === 1
      ? 'I found your complaint in our MongoDB records! Here are the live status details:'
      : `I found ${matchedTickets.length} complaints matching your details in our records:`;
  }

  if (!isBedrockEnabled()) {
    const q = userMessage.toLowerCase();
    if (/(otp|resolve|satisfaction|lock)/.test(q)) {
      return 'Satisfaction Lock ensures officials cannot close your complaint without a 6-digit OTP sent to your phone. Share the OTP only after the work is actually completed!';
    }
    if (/(escalat|7 days|state|delay)/.test(q)) {
      return 'Any unresolved complaint older than 7 days is automatically escalated from the Village Panchayat to the State Authority every midnight.';
    }
    return "I couldn't find a ticket matching that ID or phone number. Try entering your 10-digit phone number, or ask me about 'OTP Satisfaction Lock' or '7-day escalation'.";
  }

  try {
    const client = getBedrockClient();
    const modelId = process.env.AWS_BEDROCK_MODEL_ID || 'anthropic.claude-3-haiku-20240307-v1:0';
    const command = new InvokeModelCommand({
      modelId,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 180,
        temperature: 0.4,
        messages: [
          {
            role: 'user',
            content: `You are GramConnect Assistant for rural Indian citizens. Answer concisely in 2 sentences. User said: "${userMessage}". Note: No matching ticket ID/phone was found in the database.`,
          },
        ],
      }),
    });

    const response = await client.send(command);
    const decoded = JSON.parse(new TextDecoder().decode(response.body));
    return decoded.content?.[0]?.text || "Please share your Ticket ID or 10-digit phone number to check status.";
  } catch (error) {
    console.warn('[AWS Bedrock Chatbot] Fallback used:', error.message);
    return "I couldn't find a ticket with that ID or phone number. Please double-check and try again.";
  }
}

module.exports = {
  analyzeComplaint,
  generateChatbotReply,
};
