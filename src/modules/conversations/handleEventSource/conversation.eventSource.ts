import { AppConfigService } from '@config/appConfig.service';
import { BaseEventSource } from '@infra/sse/baseEventSource';
import { ConversationRepository } from '../conversation.repository';
import { plainToInstance } from 'class-transformer';
import { ConversationEventSourceDto } from '@common/dto/conversationEventSource.dto';
import { validate } from 'class-validator';
import { ConversationHelper } from '@helper/conversation.helper';
import { logger } from '@utils/logger';
import { RedisService } from '@infra/redis/redis.service';
import {
  activityNameEnum,
  activityTypeEnum,
  eventSourcesEnum,
} from '@common/enum/event.enum';
import { ConversationService } from '../conversation.service';
import { createCustomActivity } from '@utils/createCustomActivity';

export class ConversationEventSource extends BaseEventSource {
  constructor(
    private readonly conversationRepo: ConversationRepository,
    private readonly conversationHelper: ConversationHelper,
    private readonly config: AppConfigService,
    private readonly conversationId: string,
    private readonly redisService: RedisService,
    private readonly savedMessageType: string[],
    private readonly conversationService: ConversationService,
  ) {
    super(`${config.skillBotSSEUrl}${conversationId}`);
  }

  protected async handleEvent(
    message: MessageEvent<string>,
    eventName: string,
  ): Promise<void> {
    // const data = await this.validateData(message.data);
    // const watermark = this.conversationHelper.generateWatermark();
    const data = JSON.parse(message.data) as ConversationEventSourceDto;
    data.timestamp = new Date().toISOString();
    data.activity = createCustomActivity(data.activity);

    const redisChannel = this.conversationHelper.getRedisChannel(
      data.conversationId,
    );

    const activityType = data?.activity?.type;
    const activityName = data?.activity?.name;
    if (
      data?.isComplete &&
      eventName == eventSourcesEnum.activity &&
      activityType == activityTypeEnum.event &&
      activityName == activityNameEnum.createConversation
    ) {
      const newConversation = await this.conversationService.getConversation({
        userId: this.conversationHelper.getUserIdFromConversationId(
          this.conversationId,
        ),
      });
      this.conversationHelper.addNewConversation(
        data.activity,
        newConversation,
      );
      const transferToLevel2Activity =
        this.conversationHelper.createBotActivity(
          data.activity.text,
          newConversation.conversationId,
          this.conversationHelper.getUserIdFromConversationId(
            this.conversationId,
          ),
        );
      const isEmptyConversation =
        await this.conversationService.checkEmptyConversation(
          newConversation.conversationId,
        );
      if (isEmptyConversation) {
        await this.upsertConversationActivities({
          conversationId: newConversation.conversationId,
          activity: transferToLevel2Activity,
        });
      }
    }

    const formatData = {
      activities: [data.activity || {}],
      watermark: data.activity.watermark,
    };

    await this.redisService.publish(redisChannel, JSON.stringify(formatData));

    if (data?.isComplete && eventName == eventSourcesEnum.activity) {
      if (activityType == activityTypeEnum.message) {
        await this.upsertConversationActivities(data);
      } else if (
        activityType == activityTypeEnum.event &&
        activityName == activityNameEnum.welcome
      ) {
        await this.upsertConversationActivities(data);
      }
    }
  }

  private async validateData(data: string) {
    try {
      const conversationData = plainToInstance(
        ConversationEventSourceDto,
        JSON.parse(data),
      );
      const errors = await validate(conversationData);

      if (errors.length > 0) {
        throw new Error(`Skill bot send a valid message: ${errors}`);
      }

      return conversationData;
    } catch (error) {
      throw new Error(`Skill bot send a valid message: ${error}`);
    }
  }

  private async upsertConversationActivities(
    conversationDto: ConversationEventSourceDto,
  ) {
    const { conversationId: id, timestamp, activity } = conversationDto;
    const conversationId = this.conversationHelper.addPrefix(id);

    const conversation = await this.conversationRepo.findById(conversationId);

    // activity.timestamp = new Date(timestamp || '');

    const activityStr = JSON.stringify(activity);

    if (!conversation) {
      return await this.conversationRepo.create({
        _id: conversationId,
        Document: {
          ConversationData: [activityStr],
        },
        Timestamp: timestamp ? new Date(timestamp) : new Date(),
      });
    }

    // Use atomic push instead of read-modify-write
    await this.conversationRepo.pushActivity(conversationId, activityStr);
  }

  closeConnect() {
    logger.info(`Closing EventSource for conversation ${this.conversationId}`);
    super.closeConnect();
    // this.closeConnect();
  }
}
