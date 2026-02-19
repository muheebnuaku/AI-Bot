import { config } from '../config/env.js';
import { handleIncomingMessage } from '../services/orchestrator.js';
import { logger } from '../utils/logger.js';

function buildVerifyResponse(req, res) {
  const verifyToken = config.whatsapp.verifyToken;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === verifyToken) {
    logger.info('Webhook verified with Meta');
    res.status(200).send(challenge);
  } else {
    logger.warn('Failed webhook verification attempt');
    res.sendStatus(403);
  }
}

async function handleWebhookEvent(req, res) {
  const body = req.body;

  if (body.object !== 'whatsapp_business_account') {
    return res.sendStatus(404);
  }

  const results = [];

  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value ?? {};
      const messages = value.messages ?? [];
      const contacts = value.contacts ?? [];

      for (const message of messages) {
        const profile = contacts.find((contact) => contact.wa_id === message.from)?.profile ?? {};
        try {
          const result = await handleIncomingMessage(message, profile);
          results.push(result);
        } catch (error) {
          logger.error({ err: error }, 'Failed to handle WhatsApp message');
        }
      }
    }
  }

  res.status(200).json({ status: 'ok', results });
}

export const webhookController = {
  verify: buildVerifyResponse,
  receive: handleWebhookEvent
};
