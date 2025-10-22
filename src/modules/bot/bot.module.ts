import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { ConversationHelperModule } from '@helper/conversation.helper.module';

@Module({
  imports: [ConversationHelperModule],
  providers: [BotService],
  exports: [BotService],
})
export class BotModule {}
