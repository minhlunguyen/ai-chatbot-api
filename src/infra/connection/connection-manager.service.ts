import { Injectable, Logger } from '@nestjs/common';
import { WebSocket } from 'ws';
import { v4 as uuid } from 'uuid';
import { RedisService } from '@infra/redis/redis.service';
import { ConversationHelper } from '@helper/conversation.helper';
import { ConversationEventSource } from '@modules/conversations/handleEventSource/conversation.eventSource';
import { ConversationRepository } from '@modules/conversations/conversation.repository';
import { AppConfigService } from '@config/appConfig.service';
import { ConversationService } from '@modules/conversations/conversation.service';
import { logger } from '@utils/logger';

@Injectable()
export class ConnectionManagerService {
  private readonly logger = new Logger(ConnectionManagerService.name);
  private readonly savedMessageType: string[];

  private readonly connections: Map<
    string,
    Set<{ ws: WebSocket; sse: ConversationEventSource }>
  > = new Map();

  private readonly subscribedChannels: Set<string> = new Set();

  constructor(
    private readonly redisService: RedisService,
    private readonly conversationHelper: ConversationHelper,
    private readonly conversationRepo: ConversationRepository,
    private readonly appConfigService: AppConfigService,
    private readonly conversationService: ConversationService,
  ) {
    this.savedMessageType = appConfigService.faiSavedMessageType;
  }

  async register(conversationId: string, ws: WebSocket): Promise<void> {
    const activities =
      await this.conversationService.getAllActivities(conversationId);
    ws.send(activities);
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
    if (!this.connections.has(conversationId)) {
      logger.info(`Register ws into connection ${conversationId}`);
      this.connections.set(conversationId, new Set([{ ws, sse }]));
    } else {
      this.connections.get(conversationId)?.add({ ws, sse });
    }

    this.logger.log(
      `✅ Registered connection for conversation ${conversationId}`,
    );
    // 👇 Sub Redis nếu chưa sub
    const channel = this.conversationHelper.getRedisChannel(conversationId);
    if (!this.subscribedChannels.has(channel)) {
      await this.redisService.subscribe(channel);
      this.redisService.addHandler({
        channel,
        handler: async (msg: string) => {
          await this.send(conversationId, msg);
        },
      });
      this.subscribedChannels.add(channel);
      this.logger.log(`📡 Subscribed Redis channel ${channel}`);
    }

    ws.on('close', async () => {
      await this.remove(conversationId, ws, sse);
    });

    ws.on('error', async (err) => {
      this.logger.warn(`⚠️ WebSocket error: ${err.message}`);
      await this.remove(conversationId, ws, sse);
    });
  }

  async remove(
    conversationId: string,
    ws: WebSocket,
    sse: ConversationEventSource,
  ): Promise<void> {
    const set = this.connections.get(conversationId);
    const channel = this.conversationHelper.getRedisChannel(conversationId);
    if (set) {
      set.delete({ ws, sse });
      if (set.size === 0) {
        this.connections.delete(conversationId);
        // 🔻 Nếu không còn connection → unsubscribe Redis
        if (this.subscribedChannels.has(channel)) {
          await this.redisService.getSubscriber().unsubscribe(channel);
          this.subscribedChannels.delete(channel);
          this.logger.log(`🧹 Unsubscribed Redis channel ${channel}`);
        }
      }
      this.logger.log(
        `❌ Removed connection from conversation ${conversationId}`,
      );
    }
  }

  get(
    conversationId: string,
  ): Set<{ ws: WebSocket; sse: ConversationEventSource }> {
    return new Set(this.connections.get(conversationId) || []);
  }

  has(conversationId: string): boolean {
    return this.connections.has(conversationId);
  }

  async send(conversationId: string, payload: string): Promise<void> {
    const conns = this.get(conversationId);

    for (const set of conns) {
      const { ws, sse } = set;
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.send(payload);
        } catch (err) {
          this.logger.error(`❌ Failed to send message: ${err}`);
        }
      }
    }
  }

  async getConnections() {
    await this.logAllConnections();
    return this.connections;
  }

  async logAllConnections(): Promise<void> {
    for (const [conversationId, connectionSet] of this.connections.entries()) {
      this.logger.log(
        `🔗 Conversation ID: ${conversationId} (${connectionSet.size} connections)`,
      );
      for (const conn of connectionSet) {
        this.logger.log(`   - WebSocket readyState: ${conn.ws.readyState}`);
      }
    }
  }
}
