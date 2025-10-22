import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import { AppConfigService } from 'config/appConfig.service';
import { logger } from '@utils/logger';
import { REDIS_CHANNELS } from '@common/constant/RedisChannels.enum';

export interface IRedisHandler {
  channel: REDIS_CHANNELS | string;
  handler: (message: string) => Promise<void>;
}

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: Redis;
  private subscriber: Redis;
  private handlers: IRedisHandler[] = [];

  constructor(private readonly configService: AppConfigService) {
    const options = {
      host: this.configService.redisHost,
      port: this.configService.redisPort,
      password: this.configService.redisPassword,
      db: this.configService.redisDb,
    };

    this.client = new Redis(options);
    this.client.on('ready', () => {
      logger.info('Redis client connection is already to use');
    });
    this.client.on('error', (error) => {
      logger.error('Redis has error', error);
    });

    this.subscriber = this.client.duplicate();
    this.subscriber.on('ready', () => {
      logger.info('Redis subscriber connection is already to use');
    });
    this.subscriber.on('error', (error) => {
      logger.error('Redis has error', error);
    });
  }

  onModuleInit() {
    this.subscriber.on('message', async (channel, message) => {
      await this.handleMessage(channel, message);
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
    await this.subscriber.quit();
  }

  getClient() {
    return this.client;
  }

  getSubscriber() {
    return this.subscriber;
  }

  async publish(channel: REDIS_CHANNELS | string, message: string) {
    await this.client.publish(channel, message);
  }

  private async handleMessage(channel: string, message: string) {
    for (const handler of this.handlers) {
      if (handler.channel === channel) {
        await handler.handler(message);
      }
    }
  }

  async subscribe(channel: REDIS_CHANNELS | string) {
    await this.subscriber.subscribe(channel);
  }

  addHandler(handlerObject: IRedisHandler) {
    // TODO check not push duplicate handler
    this.handlers.push(handlerObject);
  }

  async subscribe2(channel: string, handler: (msg: string) => void) {
    await this.subscriber.subscribe(channel);
    this.subscriber.on('message', (ch, msg) => {
      if (ch === channel) {
        handler(msg);
      }
    });
  }

  async get(key: string) {
    return this.client.get(key);
  }

  async set(key: string, value: string, expireIn = 0) {
    if (!expireIn) {
      return await this.client.set(key, value);
    }

    return await this.client.set(key, value, 'EX', expireIn);
  }

  async del(key: string) {
    await this.client.del(key);
  }

  async hGet(key: string, fieldName?: string) {
    if (!fieldName) {
      return await this.client.hgetall(key);
    }

    return this.client.hget(key, fieldName);
  }

  async hSet(key: string, value: object) {
    await this.client.hset(key, value);
  }

  async hDel(key: string, ...fields: string[]) {
    await this.client.hdel(key, ...fields);
  }
}
