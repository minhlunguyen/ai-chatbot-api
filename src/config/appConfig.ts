import { IAppConfig } from './appConfig.interface';

export const appConfig = (): IAppConfig => ({
  appName: process.env.APP_NAME || 'directline-websocket-api',
  port: Number(process.env.PORT) || 3000,
  env: process.env.ENV || 'local',

  esApmServerName:
    process.env.ELASTIC_APM_SERVER_NAME || 'directline-websocket-api',
  esApmServerUrl: process.env.ELASTIC_APM_SERVER_URL || '',
  esApmSecretToken: process.env.ELASTIC_APM_SECRET_TOKEN || '',
  esApmEnvironment: process.env.ELASTIC_APM_ENV || 'LOCAL',
  disableApm: Boolean(process.env.DISABLED_APM) || false,

  mongoDbConnectionString: process.env.MONGODB_CONNECTION_STRING || 'mongodb://localhost:27017',
  mongoDbDatabaseName: process.env.MONGODB_DATABASE_NAME || 'directline_db',

  redisHost: process.env.FAI_REDIS_HOST || 'localhost',
  redisPort: Number(process.env.FAI_REDIS_PORT) || 6379,
  redisPassword: process.env.FAI_REDIS_PASSWORD || '',
  redisDb: Number(process.env.FAI_REDIS_DB) || 0,

  jwtSecretKey: process.env.JWT_SECRET_KEY || 'your-secret-key-here',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 3600,
  jwtIssuer: process.env.JWT_ISSUER || 'directline-api',
  jwtAudience: process.env.JWT_AUDIENCE || 'web-client',

  skillBotSSEUrl:
    process.env.SKILL_BOT_ICT_SSE_URL || 'http://localhost:3002/sse',
  botUrl: process.env.BOT_URL || 'http://localhost:3002',

  conversationIdPrefix:
    process.env.CONVERSATION_ID_PREFIX || 'DirectLine/conversations/',
  connectionManageConfig: {
    cleanupIntervalMinutes: Number(process.env.CLEANUP_INTERVAL_MINUTES) || 5,
    timeoutMinutes: Number(process.env.TIMEOUT_MINUTES) || 72,
  },
  faiConnectionConfigKey:
    process.env.FAI_CONNECTION_CONFIG_KEY || 'directline:connection:config',
  faiSavedMessageType: process.env.FAI_SAVED_MESSAGE_TYPE?.split(',') || [
    'message',
    'event',
  ],

  hostnameHeader: process.env.HOSTNAME_HEADER || 'x-hostname-header',
  streamPath: process.env.STREAM_PATH || '/v3/directline/conversations/stream',

  redisAssistantKey: process.env.REDIS_ASSISTANT_KEY || 'assistant:common',
  redisChannelForm:
    process.env.REDIS_CHANNEL_FORM ||
    'Directline:conversation:{{conversationId}}',
  guardrailRole: process.env.GUARDRAIL_ROLE || '',
  guardrailUrl: process.env.GUARDRAIL_URL || '',
  apiPrefix: process.env.API_PREFIX || '',
});
