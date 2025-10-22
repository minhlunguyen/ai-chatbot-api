import { Injectable } from '@nestjs/common';
import { ConversationRepository } from '../conversation.repository';
import { BadRequestException } from '@common/exception/badRequest.exception';
import { ConflictException } from '@common/exception/conflict.exception';
import { RedisService } from '@infra/redis/redis.service';
import { REDIS_CHANNELS } from '@common/constant/RedisChannels.enum';
import { logger } from '@utils/logger';

@Injectable()
export class CreateConversationService {
  constructor(
    private readonly conversationRepo: ConversationRepository,
    private readonly redisService: RedisService,
  ) {
    redisService.addHandler({
      channel: REDIS_CHANNELS.TEST,
      handler: this.conversationSubscribeHandler.bind(this),
    });
  }

  async execute() {
    const conversationId = 'hattta4d1b7ec-9f7a-4e7e-a5e8-72fbb49c0c5e';
    const assistant = 'common';

    const isExistsConversation =
      await this.conversationRepo.checkExistsConversation(conversationId);

    if (isExistsConversation) {
      throw new BadRequestException(
        `conversation with ID ${conversationId} is exists`,
      );
    }

    const conversation = await this.conversationRepo.create({
      _id: conversationId,
      Document: { ConversationData: [] },
      Timestamp: new Date(),
      Assistant: assistant,
    });

    if (!conversation) {
      throw new ConflictException('create conversation failed');
    }

    await this.redisService.subscribe(REDIS_CHANNELS.TEST);
    await this.redisService.publish(
      REDIS_CHANNELS.TEST,
      JSON.stringify(conversation),
    );

    return conversation;
  }

  async conversationSubscribeHandler(message: string) {
    logger.log(
      '🚀 ~ CreateConversationService ~ conversationHandler ~ message:',
      message,
    );
  }
}
