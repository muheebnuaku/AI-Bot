import dotenv from 'dotenv';

dotenv.config();

const REQUIRED_VARS = [
  'WHATSAPP_API_TOKEN',
  'OPENAI_API_KEY',
  'WEBHOOK_VERIFY_TOKEN',
  'META_PHONE_NUMBER_ID'
];

const missing = REQUIRED_VARS.filter((key) => !process.env[key]);
if (missing.length) {
  console.warn(
    `⚠️  Missing required environment variables: ${missing.join(', ')}. ` +
      'Some features will not work until they are provided.'
  );
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  whatsapp: {
    token: process.env.WHATSAPP_API_TOKEN ?? '',
    phoneNumberId: process.env.META_PHONE_NUMBER_ID ?? '',
    verifyToken: process.env.WEBHOOK_VERIFY_TOKEN ?? ''
  },
  meta: {
    appId: process.env.META_APP_ID ?? '',
    appSecret: process.env.META_APP_SECRET ?? ''
  },
  openAI: {
    apiKey: process.env.OPENAI_API_KEY ?? ''
  },
  storage: {
    redisUrl: process.env.REDIS_URL ?? '',
    databaseUrl: process.env.DATABASE_URL ?? ''
  },
  crm: {
    clientId: process.env.DYNAMICS_CLIENT_ID ?? '',
    clientSecret: process.env.DYNAMICS_CLIENT_SECRET ?? '',
    tenantId: process.env.DYNAMICS_TENANT_ID ?? '',
    resourceUrl: process.env.DYNAMICS_RESOURCE_URL ?? ''
  }
};

export const isProduction = config.nodeEnv === 'production';
