import { TokenService } from '@infra/auth/token.service';
import { conversationInterface, tokenInterface } from '@interfaces';
import { GenerateTokenDto } from './dto';
import { AppConfigService } from 'config/appConfig.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { commonConversationDto } from '@common/dto';
import { ConversationService } from '@modules/conversations/conversation.service';
import { RedisService } from '@infra/redis/redis.service';
import { JwtPayload } from 'jsonwebtoken';
import { Activity } from 'botframework-schema';
import { v4 as uuid } from 'uuid';
import { ConversationHelper } from '@helper/conversation.helper';
import { BotService } from '@modules/bot/bot.service';
import {
  createCustomActivity,
  ActivityWithWatermark,
} from '@utils/createCustomActivity';
import { CustomActivity } from '@common/interfaces/conversation.interface';

@Injectable()
export class DirectlineService {
  constructor(
    private readonly tokenService: TokenService,
    private readonly appConfigService: AppConfigService,
    private readonly redisService: RedisService,
    private readonly conversationService: ConversationService,
    private readonly conversationHelper: ConversationHelper,
    private readonly botService: BotService,
  ) {}

  generateToken(data: GenerateTokenDto): tokenInterface.genTokenRes {
    const token = this.tokenService.buildToken(data.userId);

    const result: tokenInterface.genTokenRes = {
      conversationId: null,
      expires_in: this.appConfigService.jwtExpiresIn,
      streamUrl: null,
      token: token.token,
      defaultMessage: null,
    };

    return result;
  }

  // OPTIONAL
  getAssistant() {
    return this.redisService.get(this.appConfigService.redisAssistantKey);
  }
  async getConversation(
    payload: commonConversationDto.GetConversationDto,
    hostname: string,
  ): Promise<conversationInterface.getConversationRes> {
    const conversationRes =
      await this.conversationService.getConversation(payload);
    conversationRes.streamUrl = `${this.conversationHelper.getProtocol().ws}://localhost:3001${conversationRes.streamUrl}`;
    return conversationRes;
  }

  refreshToken(user: JwtPayload) {
    return this.tokenService.refreshToken(user);
  }

  async postActivity(
    conversationId: string,
    activity: Activity,
  ): Promise<{ id: string }> {
    const userActivityId = uuid();
    activity.id = userActivityId;
    activity.conversation = {
      id: conversationId,
      isGroup: false,
      conversationType: 'ClientCapabilities',
      name: '',
    };
    const activityWithWatermark: ActivityWithWatermark =
      createCustomActivity(activity);

    if (
      this.appConfigService.guardrailRole &&
      this.appConfigService.guardrailUrl
    ) {
      console.log('Check in guardaril');

      await this.conversationHelper.addSensitiveField(activityWithWatermark);
    }

    const userActivity: conversationInterface.activityPayload = {
      activities: [activityWithWatermark],
      watermark: this.conversationHelper.generateWatermark(),
    };
    const channel = this.conversationHelper.getRedisChannel(conversationId);
    await this.redisService.publish(channel, JSON.stringify(userActivity));
    const result = { id: userActivityId };
    await this.conversationService.addActivity({
      conversationId,
      activity: activityWithWatermark,
    });

    await this.botService.sendToBotService(activityWithWatermark);
    return result;
  }

  async getActivities(conversationId: string, watermark?: string) {
    return this.conversationService.getAllActivities(conversationId);
  }

  async getConversationReconnect(
    conversationId: string,
    domain: string,
    watermark?: string,
  ) {
    const userId = conversationId.split('-')[0];
    const token = this.tokenService.buildToken(userId, { conversationId });
    const streamUrl = this.conversationHelper.generateWsUrl(
      this.conversationHelper.addPrefix(conversationId),
      userId,
      { assistant: 'ict' },
    );
    return {
      conversationId,
      token: token.token,
      streamUrl: `${this.conversationHelper.getProtocol().ws}://${domain}${streamUrl}`,
    };
  }
}
