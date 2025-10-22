import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConversationRepository } from './conversation.repository';
import { Conversation } from '@schema/conversation.schema';
import { commonConversationDto } from '@common/dto';
import { AppConfigService } from '@config/appConfig.service';
import { ConversationHelper } from '@helper/conversation.helper';
import { conversationInterface } from '@common/interfaces';
import { createCustomActivity } from '@utils/createCustomActivity';
import { logger } from '@utils/logger';
import { TimestampHelper } from '@helper/timestamp.helper';

@Injectable()
export class ConversationService {
  constructor(
    private readonly conversationRepo: ConversationRepository,
    private readonly appConfigService: AppConfigService,
    private readonly conversationHelper: ConversationHelper,
    private readonly timestampHelper: TimestampHelper,
  ) {}

  async createNewConversationWithId(
    conversationId: string,
    assistant?: string,
  ): Promise<Conversation> {
    const newConversation: Conversation = {
      _id: conversationId,
      Assistant: assistant,
      Timestamp: new Date(),
      Document: {
        ConversationData: [],
        ETag: null,
      },
    };

    return this.conversationRepo.create(newConversation);
  }

  async getConversation(
    getConversationDto: commonConversationDto.GetConversationDto,
  ): Promise<conversationInterface.getConversationRes> {
    const { userId, conversationId } = getConversationDto;
    if (!conversationId) {
      const newConversationId =
        this.conversationHelper.generateConversationId(userId);
      const createdConversation =
        await this.createNewConversationWithId(newConversationId);

      return {
        conversationId: this.conversationHelper.removePrefix(
          createdConversation._id,
        ),
        expires_in: 0,
        streamUrl: this.conversationHelper.generateWsUrl(
          newConversationId,
          userId,
        ),
        token: null,
        defaultMessage: 'default',
      } as conversationInterface.getConversationRes;
    }
    const existingConversation = await this.conversationRepo.findById(
      this.conversationHelper.addPrefix(conversationId),
    );

    if (!existingConversation) {
      throw new InternalServerErrorException(
        `Conversation with ID ${conversationId} not found`,
      );
    }

    return {
      conversationId: this.conversationHelper.removePrefix(
        existingConversation._id,
      ),
      expires_in: 0,
      streamUrl: this.conversationHelper.generateWsUrl(
        existingConversation._id,
        userId,
      ),
      token: null,
      defaultMessage: 'default',
    } as conversationInterface.getConversationRes;
  }

  async addActivity(addActivityDto: commonConversationDto.addActivityDto) {
    try {
      const { conversationId: originConversationId, activity } = addActivityDto;
      const conversationId =
        this.conversationHelper.addPrefix(originConversationId);
      const existingConversation =
        await this.conversationRepo.findById(conversationId);

      if (!existingConversation) {
        throw new NotFoundException('Conversation not found when add activity');
      }

      const { type, id, from, text, ...rest } = activity;

      const formattedActivity = {
        type,
        id,
        from,
        text,
        ...rest,
      };

      const activities = [
        ...existingConversation.Document.ConversationData,
        JSON.stringify(formattedActivity),
      ];

      // await this.conversationRepo.update(conversationId, {
      //   Document: {
      //     ConversationData: activities,
      //   },
      // });
      await this.conversationRepo.pushActivity(
        conversationId,
        JSON.stringify(formattedActivity),
      );
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }

  async getAllActivities(id: string) {
    const conversationId = this.conversationHelper.addPrefix(id);
    const conversation = await this.conversationRepo.findById(conversationId);

    const activitiesResponse = conversation?.Document.ConversationData.map(
      (activityStr) => {
        const activity = JSON.parse(activityStr); // parse lại activity
        return {
          ...activity,
        };
      },
    );

    const result = JSON.stringify({
      activities: activitiesResponse ? activitiesResponse : [],
      watermark: activitiesResponse
        ? activitiesResponse[activitiesResponse.length - 1]?.watermark
        : String(Date.now()),
    });
    return result;
  }

  async checkEmptyConversation(conversationId: string): Promise<boolean> {
    return await this.conversationRepo.checkEmptyConversation(
      this.conversationHelper.addPrefix(conversationId),
    );
  }
}
