import { Module } from '@nestjs/common';
import { ConnectionManagerService } from './connection-manager.service';
import { ConnectionManagerServiceV2 } from './connection-manager-v2.service';
import { RedisModule } from '@infra/redis/redis.module';
import { ConversationHelperModule } from '@helper/conversation.helper.module';
import { ConnectionManagerController } from './connection-manager.controller';
import { AppConfigModule } from '@config/appConfig.module';
import { ConversationModule } from '@modules/conversations/conversation.module';
import { AuthModule } from '@infra/auth/auth.module';

@Module({
  imports: [
    RedisModule,
    ConversationHelperModule,
    AppConfigModule,
    ConversationModule,
    AuthModule,
  ],
  providers: [ConnectionManagerService, ConnectionManagerServiceV2],
  controllers: [ConnectionManagerController],
  exports: [ConnectionManagerService, ConnectionManagerServiceV2],
})
export class ConnectionManagerModule {}
