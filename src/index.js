import express from 'express';
import { config } from './config/env.js';
import { webhookRouter } from './routes/webhook.js';
import { propertyRouter } from './routes/properties.js';
import { logger } from './utils/logger.js';

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/healthz', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

app.use('/webhook', webhookRouter);
app.use('/properties', propertyRouter);

app.use((err, req, res, next) => {
  logger.error({ err, path: req.path }, 'Unhandled error');
  const statusCode = err.statusCode ?? 500;
  res.status(statusCode).json({ error: err.message ?? 'Internal Server Error' });
});

app.listen(config.port, () => {
  logger.info(`🚀 WhatsApp AI chatbot server listening on port ${config.port}`);
});
