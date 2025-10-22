import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IAppConfig, IConnectionManageConfig } from './appConfig.interface';

@Injectable()
export class AppConfigService implements IAppConfig {
  constructor(
    private readonly configService: ConfigService<IAppConfig, true>,
  ) {}

  get appName(): string {
    return this.configService.get<string>('appName');
  }

  get port(): number {
    return this.configService.get<number>('port');
  }

  get env(): string {
    return this.configService.get<string>('env');
  }

  get esApmServerName(): string {
    return this.configService.get<string>('esApmServerName');
  }

  get esApmServerUrl(): string {
    return this.configService.get<string>('esApmServerUrl');
  }

  get esApmSecretToken(): string {
    return this.configService.get<string>('esApmSecretToken');
  }

  get esApmEnvironment(): string {
    return this.configService.get<string>('esApmEnvironment');
  }

  get disableApm(): boolean {
    return this.configService.get<boolean>('disableApm');
  }

  get mongoDbConnectionString(): string {
    return this.configService.get<string>('mongoDbConnectionString');
  }

  get mongoDbDatabaseName(): string {
    return this.configService.get<string>('mongoDbDatabaseName');
  }

  get redisHost(): string {
    return this.configService.get<string>('redisHost');
  }

  get redisPort(): number {
    return this.configService.get<number>('redisPort');
  }

  get redisPassword(): string {
    return this.configService.get<string>('redisPassword');
  }

  get redisDb(): number {
    return this.configService.get<number>('redisDb');
  }

  get jwtSecretKey(): string {
    return this.configService.get<string>('jwtSecretKey');
  }

  get jwtExpiresIn(): number {
    return this.configService.get<number>('jwtExpiresIn');
  }

  get jwtIssuer(): string {
    return this.configService.get<string>('jwtIssuer');
  }

  get jwtAudience(): string {
    return this.configService.get<string>('jwtAudience');
  }

  get skillBotSSEUrl(): string {
    return this.configService.get<string>('skillBotSSEUrl');
  }

  get botUrl(): string {
    return this.configService.get<string>('botUrl');
  }

  get conversationIdPrefix(): string {
    return this.configService.get<string>('conversationIdPrefix');
  }

  get connectionManageConfig(): IConnectionManageConfig {
    return this.configService.get<IConnectionManageConfig>(
      'connectionManageConfig',
    );
  }
  get hostnameHeader(): string {
    return this.configService.get<string>('hostnameHeader');
  }

  get streamPath(): string {
    return this.configService.get<string>('streamPath');
  }

  get redisAssistantKey(): string {
    return this.configService.get<string>('redisAssistantKey');
  }

  get redisChannelForm(): string {
    return this.configService.get<string>('redisChannelForm');
  }

  get faiConnectionConfigKey(): string {
    return this.configService.get<string>('faiConnectionConfigKey');
  }

  get faiSavedMessageType(): string[] {
    return this.configService.get<string[]>('faiSavedMessageType');
  }
  get guardrailRole(): string {
    return this.configService.get<string>('guardrailRole');
  }

  get guardrailUrl(): string {
    return this.configService.get<string>('guardrailUrl');
  }

  get apiPrefix(): string {
    return this.configService.get<string>('apiPrefix');
  }
}
