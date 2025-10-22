import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { WebSocket } from 'ws';
import { v4 as uuid } from 'uuid';
import { RedisService } from '@infra/redis/redis.service';
import { ConversationHelper } from '@helper/conversation.helper';
import { ConversationEventSource } from '@modules/conversations/handleEventSource/conversation.eventSource';
import { ConversationRepository } from '@modules/conversations/conversation.repository';
import { AppConfigService } from '@config/appConfig.service';
import { ConversationService } from '@modules/conversations/conversation.service';
import { logger } from '@utils/logger';
import { IConnectionManageConfig } from '@config/appConfig.interface';
import { setInterval, clearInterval } from 'node:timers';

class Connection {
  constructor(
    public readonly socketId: string,
    public readonly ws: WebSocket,
    public readonly sse: ConversationEventSource,
    public lastSeen: Date = new Date(),
  ) {}

  equals(other: Connection): boolean {
    return this.ws === other.ws;
  }
}

@Injectable()
export class ConnectionManagerServiceV2 implements OnModuleInit {
  private readonly connections: Map<string, Map<string, Connection>> =
    new Map();
  private readonly subscribedChannels: Set<string> = new Set();
  private connectionManageConfig: IConnectionManageConfig;
  private cleanupIntervalRef: ReturnType<typeof setInterval>;
  private readonly savedMessageType: string[];

  constructor(
    private readonly redisService: RedisService,
    private readonly conversationHelper: ConversationHelper,
    private readonly conversationRepo: ConversationRepository,
    private readonly appConfigService: AppConfigService,
    private readonly conversationService: ConversationService,
  ) {
    this.savedMessageType = this.appConfigService.faiSavedMessageType;
  }

  async onModuleInit() {
    const defaultConfig = this.appConfigService.connectionManageConfig;
    this.connectionManageConfig = defaultConfig;
    try {
      const configStr = await this.redisService.get(
        this.appConfigService.faiConnectionConfigKey,
      );
      if (configStr) {
        const parsed = JSON.parse(configStr);
        this.connectionManageConfig = {
          cleanupIntervalMinutes:
            typeof parsed.cleanupIntervalMinutes === 'number'
              ? parsed.cleanupIntervalMinutes
              : defaultConfig.cleanupIntervalMinutes,
          timeoutMinutes:
            typeof parsed.timeoutMinutes === 'number'
              ? parsed.timeoutMinutes
              : defaultConfig.timeoutMinutes,
        };
      }
    } catch (error) {
      console.log(
        `error while get connectino config: ${JSON.stringify(error)}`,
      );
      this.connectionManageConfig = defaultConfig;
    }
    logger.info(
      `Connection manage config: ${JSON.stringify(this.connectionManageConfig)}`,
    );
    this.startConnectionCleanup(this.connectionManageConfig);
  }

  async register(conversationId: string, ws: WebSocket): Promise<void> {
    const activities =
      await this.conversationService.getAllActivities(conversationId);
    ws.send(activities);

    const socketId = uuid();
    const sse = new ConversationEventSource(
      this.conversationRepo,
      this.conversationHelper,
      this.appConfigService,
      conversationId,
      this.redisService,
      this.savedMessageType,
      this.conversationService,
    );
    sse.handler();

    const conn = new Connection(socketId, ws, sse);
    if (!this.connections.has(conversationId)) {
      this.connections.set(conversationId, new Map([[socketId, conn]]));
    } else {
      this.connections.get(conversationId)!.set(socketId, conn);
    }

    logger.info(
      `✅ Registered connection [${socketId}] for conversation ${conversationId}`,
    );

    const channel = this.conversationHelper.getRedisChannel(conversationId);
    if (!this.subscribedChannels.has(channel)) {
      await this.redisService.subscribe(channel);
      this.redisService.addHandler({
        channel,
        handler: async (msg: string) => await this.send(conversationId, msg),
      });
      this.subscribedChannels.add(channel);
      logger.info(`📡 Subscribed Redis channel ${channel}`);
    }

    ws.on('close', async () => await this.remove(conversationId, socketId));
    ws.on('error', async (err) => {
      logger.error(`⚠️ WebSocket error: ${err.message}`);
      await this.remove(conversationId, socketId);
    });
  }

  async remove(conversationId: string, socketId: string): Promise<void> {
    const convMap = this.connections.get(conversationId);
    if (convMap && convMap.has(socketId)) {
      const conn = convMap.get(socketId)!;
      conn.ws.terminate();
      conn.sse.closeConnect();
      convMap.delete(socketId);

      if (convMap.size === 0) {
        this.connections.delete(conversationId);
        const channel = this.conversationHelper.getRedisChannel(conversationId);
        await this.redisService.getSubscriber().unsubscribe(channel);
        this.subscribedChannels.delete(channel);
        logger.info(`🧹 Unsubscribed Redis channel ${channel}`);
      }
      logger.info(`❌ Removed connection [${socketId}] from ${conversationId}`);
    }
  }

  async send(conversationId: string, payload: string): Promise<void> {
    const convMap = this.connections.get(conversationId);
    if (!convMap) return;

    for (const [socketId, conn] of convMap.entries()) {
      if (conn.ws.readyState === WebSocket.OPEN) {
        try {
          conn.ws.send(payload);
          conn.lastSeen = new Date();
        } catch (err) {
          logger.error(`❌ Failed to send to [${socketId}]: ${err}`);
        }
      }
    }
    // logger.info(
    //   `📨 Sent message to ${convMap.size} clients in ${conversationId}`,
    // );
  }

  async getConnections(): Promise<Map<string, Map<string, Connection>>> {
    await this.logAllConnections();
    return this.connections;
  }

  async logAllConnections(): Promise<void> {
    for (const [conversationId, connMap] of this.connections.entries()) {
      logger.info(
        `🔗 Conversation ID: ${conversationId} (${connMap.size} connections)`,
      );
      for (const [socketId, conn] of connMap.entries()) {
        logger.info(
          `   - [${socketId}] WebSocket readyState: ${conn.ws.readyState}, lastSeen: ${conn.lastSeen.toISOString()}`,
        );
      }
    }
  }

  /**
   * Clean connections that not active in 60 minutes
   * @param timeoutMinutes
   */
  cleanupInactiveConnections(timeoutMinutes: number = 720): void {
    const now = new Date();
    logger.warn(
      `Cleaning inactive connection with timeout ${timeoutMinutes} mins`,
    );
    for (const [conversationId, connMap] of this.connections.entries()) {
      for (const [socketId, conn] of connMap.entries()) {
        if (now.getTime() - conn.lastSeen.getTime() > timeoutMinutes * 60_000) {
          logger.warn(
            `🛑 Cleaning inactive connection [${socketId}] in ${conversationId}`,
          );
          void this.remove(conversationId, socketId);
        }
      }
    }
  }

  startConnectionCleanup(
    connectionManageConfig: IConnectionManageConfig,
  ): void {
    this.cleanupIntervalRef = setInterval(
      () => {
        this.cleanupInactiveConnections(connectionManageConfig.timeoutMinutes);
      },
      connectionManageConfig.cleanupIntervalMinutes * 60 * 1000,
    );
    logger.info(
      `♻️ Connection cleanup scheduler started (every ${connectionManageConfig.cleanupIntervalMinutes} minutes)`,
    );
  }

  private restartConnectionCleanup(): void {
    if (this.cleanupIntervalRef) {
      logger.info(`Clear current interval`);
      clearInterval(this.cleanupIntervalRef);
    }

    this.startConnectionCleanup(this.connectionManageConfig);
  }

  async reloadConnectionConfigFromRedis() {
    const defaultConfig = this.appConfigService.connectionManageConfig;

    try {
      const configStr = await this.redisService.get(
        this.appConfigService.faiConnectionConfigKey,
      );
      if (configStr) {
        const parsed = JSON.parse(configStr);
        this.connectionManageConfig = {
          cleanupIntervalMinutes:
            typeof parsed.cleanupIntervalMinutes === 'number'
              ? parsed.cleanupIntervalMinutes
              : defaultConfig.cleanupIntervalMinutes,
          timeoutMinutes:
            typeof parsed.timeoutMinutes === 'number'
              ? parsed.timeoutMinutes
              : defaultConfig.timeoutMinutes,
        };
      } else {
        this.connectionManageConfig = defaultConfig;
      }
    } catch (err) {
      logger.warn(`❗ Lỗi khi đọc config Redis: ${err}`);
      this.connectionManageConfig = defaultConfig;
    }

    logger.info(
      `🔁 Reloaded connection config: ${JSON.stringify(this.connectionManageConfig)}`,
    );

    this.restartConnectionCleanup();
  }
}
