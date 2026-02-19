import axios from 'axios';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { HttpError } from '../utils/httpError.js';

const GRAPH_API_BASE = 'https://graph.facebook.com/v19.0';

function getHttpClient() {
  if (!config.whatsapp.token) {
    throw new HttpError(500, 'WhatsApp API token is not configured.');
  }

  return axios.create({
    baseURL: `${GRAPH_API_BASE}/${config.whatsapp.phoneNumberId}`,
    headers: {
      Authorization: `Bearer ${config.whatsapp.token}`,
      'Content-Type': 'application/json'
    },
    timeout: 10000
  });
}

export async function sendTextMessage({ to, body }) {
  const client = getHttpClient();
  const payload = {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body, preview_url: false }
  };

  try {
    const { data } = await client.post('/messages', payload);
    logger.debug({ payload, response: data }, 'WhatsApp message sent');
    return data;
  } catch (error) {
    logger.error({ err: error?.response?.data ?? error.message }, 'Failed to send WhatsApp message');
    throw error;
  }
}

export async function markMessageRead(messageId) {
  const client = getHttpClient();
  try {
    const { data } = await client.post('/messages', {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId
    });
    return data;
  } catch (error) {
    logger.warn({ err: error?.response?.data ?? error.message }, 'Failed to mark message read');
    return null;
  }
}
