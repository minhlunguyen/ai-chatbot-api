export interface IAppConfig {
  appName: string;
  port: number;
  env: string;

  esApmServerName: string;
  esApmServerUrl: string;
  esApmSecretToken: string;
  esApmEnvironment: string;
  disableApm: boolean;

  mongoDbConnectionString: string;
  mongoDbDatabaseName: string;

  redisHost: string;
  redisPort: number;
  redisPassword: string;
  redisDb: number;

  jwtSecretKey: string;
  jwtExpiresIn: number;
  jwtIssuer: string;
  jwtAudience: string;

  skillBotSSEUrl: string;
  botUrl: string;

  conversationIdPrefix: string;
  connectionManageConfig: IConnectionManageConfig;
  faiConnectionConfigKey: string;
  faiSavedMessageType: string[];

  hostnameHeader: string;
  streamPath: string;

  redisAssistantKey: string;
  redisChannelForm: string;
  apiPrefix: string;
  guardrailRole: string;
  guardrailUrl: string;
}

export interface IConnectionManageConfig {
  cleanupIntervalMinutes: number;
  timeoutMinutes: number;
}
