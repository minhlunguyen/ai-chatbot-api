import { Module } from '@nestjs/common';
import { ConversationHelper } from './conversation.helper';
import { AppConfigModule } from '@config/appConfig.module';
import { AuthModule } from '@infra/auth/auth.module';
import { TimestampHelper } from './timestamp.helper';
import { ConversationModule } from '@modules/conversations/conversation.module';

@Module({
  imports: [AppConfigModule, AuthModule],
  providers: [ConversationHelper, TimestampHelper],
  exports: [ConversationHelper, TimestampHelper],
})
export class ConversationHelperModule {}
