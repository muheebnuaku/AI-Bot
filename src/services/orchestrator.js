import { generateConversationalReply } from './openaiService.js';
import { markMessageRead, sendTextMessage } from './whatsappService.js';
import { scoreLead, syncLeadToCRM } from './leadService.js';
import { searchProperties, getFeaturedProperties, formatPropertySummary } from './propertyService.js';
import { extractFiltersFromMessage, isPropertyIntent } from '../utils/textParser.js';
import { logger } from '../utils/logger.js';

function extractMessageBody(message) {
  if (!message) return '';
  switch (message.type) {
    case 'text':
      return message.text?.body ?? '';
    case 'button':
      return message.button?.text ?? '';
    case 'interactive':
      return message.interactive?.list_reply?.title ?? message.interactive?.button_reply?.title ?? '';
    default:
      return '';
  }
}

export async function handleIncomingMessage(message, profile = {}) {
  const customerPhone = message.from;
  const userText = extractMessageBody(message);

  if (!customerPhone || !userText) {
    logger.warn({ message }, 'Received unsupported WhatsApp payload');
    return { skipped: true };
  }

  await markMessageRead(message.id);

  const leadScore = scoreLead({
    message: userText,
    metadata: { customerPhone, name: profile.name }
  });

  const propertyIntent = isPropertyIntent(userText);
  const filters = propertyIntent ? extractFiltersFromMessage(userText) : {};
  let matchedProperties = [];

  if (propertyIntent) {
    matchedProperties = searchProperties(filters);
    if (!matchedProperties.length) {
      matchedProperties = getFeaturedProperties(2);
    }
  }

  const propertySummaries = matchedProperties.slice(0, 3).map((property) => ({
    id: property.id,
    summary: formatPropertySummary(property)
  }));

  const conversationContext = {
    leadScore,
    customerPhone,
    customerName: profile.name,
    requestedFilters: filters,
    propertySummaries
  };

  if (leadScore >= 70) {
    await syncLeadToCRM({
      source: 'whatsapp',
      customerPhone,
      customerName: profile.name,
      inquiry: userText,
      leadScore
    });
  }

  const aiReply = await generateConversationalReply({
    userText,
    conversationContext
  });

  const propertySummaryText = propertySummaries
    .map((item, index) => `Option ${index + 1}\n${item.summary}`)
    .join('\n\n');

  const combinedReply = propertySummaryText
    ? `${propertySummaryText}\n\n${aiReply}`
    : aiReply;

  await sendTextMessage({ to: customerPhone, body: combinedReply });

  return { leadScore, reply: combinedReply, propertyMatches: propertySummaries.length };
}
