// helpers/conversation.helper.ts
import { Injectable } from '@nestjs/common';
import { AppConfigService } from '@config/appConfig.service';
import { v4 as uuidv4 } from 'uuid';
import { TokenService } from '@infra/auth/token.service';
import { conversationInterface, ProtocolInterface } from '@common/interfaces';
import { httpProtocolEnum, wsProtocolEnum } from '@common/enum/protocol.enum';
import {
  guardrailRequestDto,
  IsSensitiveDto,
} from '@common/dto/conversation.dto';
import axios from 'axios';
import { ActivityWithWatermark } from '@utils/createCustomActivity';
import { CustomActivity } from '@common/interfaces/conversation.interface';
import { logger } from '@utils/logger';

@Injectable()
export class ConversationHelper {
  constructor(
    private readonly configService: AppConfigService,
    private readonly tokenService: TokenService,
  ) {}

  getProtocol(): ProtocolInterface {
    const result: ProtocolInterface =
      this.configService.env == 'local'
        ? { http: httpProtocolEnum.http, ws: wsProtocolEnum.ws }
        : { http: httpProtocolEnum.https, ws: wsProtocolEnum.wss };
    return result;
  }

  removePrefix(conversationId: string): string {
    const prefix = this.configService.conversationIdPrefix;
    return conversationId?.split(prefix)[1];
  }

  addPrefix(conversationId: string): string {
    return `${this.configService.conversationIdPrefix}${conversationId}`;
  }

  generateConversationId(userId: string): string {
    return `${this.configService.conversationIdPrefix}${userId}-${uuidv4()}`;
  }

  generateWsUrl(
    conversationId: string,
    userId: string,
    claims: Record<string, string> = {},
  ) {
    return `${this.configService.streamPath}/${this.removePrefix(conversationId)}/stream?t=${this.tokenService.buildToken(userId, claims).token}`;
  }

  getRedisChannel(conversationId: string) {
    return this.configService.redisChannelForm.replace(
      '{{conversationId}}',
      conversationId,
    );
  }

  generateWatermark(): string {
    return `${Date.now()}`;
  }

  async guardrailCheck(payload: guardrailRequestDto): Promise<IsSensitiveDto> {
    try {
      return (await axios.post(this.configService.guardrailUrl, payload)).data;
    } catch (error) {
      logger.error(`Error while calling guardrail: ${JSON.stringify(error)}`);
      return { is_sensitive: false };
    }
  }

  async isSensitive(msg: string): Promise<boolean> {
    const payloadGuardrail: guardrailRequestDto = {
      role: this.configService.guardrailRole,
      text: msg,
    };

    const result = await this.guardrailCheck(payloadGuardrail);

    return result.is_sensitive;
  }

  async addSensitiveField(
    activity: ActivityWithWatermark & Partial<{ isSensitive: boolean }>,
  ): Promise<void> {
    const isSensitive = await this.isSensitive(activity.text);
    activity.isSensitive = isSensitive;
  }

  /**
   * Returns the userId (part before the first '-') from a conversationId.
   * For example, conversationId: InDirectLine/conversations/anhnht5-7dc81795-db35-47ec-8ed1-aa4b95e3b774 => userId: anhnht5
   * @param conversationId
   * @returns
   */
  getUserIdFromConversationId(conversationId: string): string {
    if (typeof conversationId !== 'string') return '';

    const trimmed = conversationId.trim();
    if (!trimmed) return '';

    // split by '/', drop empty pieces (handles trailing slashes)
    const segments = trimmed.split('/').filter(Boolean);
    if (segments.length === 0) return '';

    const lastSegment = segments[segments.length - 1];

    // If there's a hyphen, userId is the part before it; otherwise use the whole segment
    const userId = lastSegment.includes('-')
      ? lastSegment.split('-')[0]
      : lastSegment;

    return userId || '';
  }

  addNewConversation(
    activity: CustomActivity,
    conversation: conversationInterface.getConversationRes,
  ): void {
    activity.newConversation = { conversationId: conversation.conversationId };
  }

  createBotActivity(
    msg: string,
    conversationId: string,
    recipient: string,
    type: string = 'message',
  ): CustomActivity {
    const activity: CustomActivity = {
      type: type,
      id: uuidv4(),
      timestamp: new Date(),
      channelId: 'directline',
      from: { id: 'Bot', name: 'Bot' },
      recipient: { id: recipient, name: recipient },
      conversation: {
        id: conversationId,
        isGroup: false,
        conversationType: '',
        name: '',
      },
      text: msg,
      locale: 'vi-VN',
      localTimezone: '',
      callerId: '',
      serviceUrl: '',
      label: '',
      valueType: '',
      listenFor: [],
      watermark: this.generateWatermark(),
    };
    return activity;
  }
}
