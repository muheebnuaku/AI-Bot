import { logger } from '../utils/logger.js';

export function scoreLead({ message, metadata = {} }) {
  const keywords = ['buy', 'rent', 'schedule', 'visit', 'view'];
  const score = keywords.reduce((acc, keyword) => {
    return acc + (message.toLowerCase().includes(keyword) ? 20 : 0);
  }, 10);

  return Math.min(score, 100);
}

export async function syncLeadToCRM(leadPayload) {
  logger.info({ leadPayload }, 'CRM sync placeholder - connect Dynamics API here');
  return { status: 'queued', leadId: `temp-${Date.now()}` };
}
