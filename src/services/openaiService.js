import OpenAI from 'openai';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';

let client;
if (config.openAI.apiKey) {
  client = new OpenAI({ apiKey: config.openAI.apiKey });
}

const FALLBACK_MESSAGE =
  'Thanks for your message! Our sales team will get back to you shortly with property details.';

export async function generateConversationalReply({ userText, conversationContext = {} }) {
  if (!client) {
    logger.warn('OpenAI API key is missing. Returning fallback message.');
    return FALLBACK_MESSAGE;
  }

  const propertyContext = (conversationContext.propertySummaries ?? [])
    .map((item) => item.summary)
    .join('\n---\n');

  const systemPrompt = `You are a professional real-estate assistant for Knowledge Innovations. ` +
    `Answer concisely, capture leads, respect data privacy, and offer to schedule viewings. ` +
    `If property summaries are provided, reference the ref IDs and invite the user to choose. ` +
    `Conversation filters: ${JSON.stringify(conversationContext.requestedFilters ?? {})}. ` +
    (propertyContext ? `Matching properties:\n${propertyContext}` : '');

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userText }
      ],
      temperature: 0.3,
      max_tokens: 350
    });

    return response.choices?.[0]?.message?.content?.trim() ?? FALLBACK_MESSAGE;
  } catch (error) {
    logger.error({ err: error }, 'OpenAI request failed');
    return FALLBACK_MESSAGE;
  }
}
