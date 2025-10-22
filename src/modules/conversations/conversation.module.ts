import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Conversation, ConversationSchema } from '@schema/conversation.schema';
import { ConversationController } from './conversation.controller';
import { ConversationRepository } from './conversation.repository';
import { ConversationService } from './conversation.service';
import { ConversationHelperModule } from '@helper/conversation.helper.module';
import { AuthModule } from '@infra/auth/auth.module';
import { CreateConversationService } from './create/createConversation.service';
import { RedisModule } from '@infra/redis/redis.module';
import { SseModule } from '@infra/sse/sse.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Conversation.name, schema: ConversationSchema },
    ]),
    AuthModule,
    RedisModule,
    SseModule,
    ConversationHelperModule,
  ],
  controllers: [ConversationController],
  providers: [
    ConversationRepository,
    ConversationService,
    CreateConversationService,
  ],
  exports: [ConversationService, ConversationRepository],
})
export class ConversationModule {}
