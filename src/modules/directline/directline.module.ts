import { AppConfigModule } from '@config/appConfig.module';
import { AuthModule } from '@infra/auth/auth.module';
import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { DirectLineController } from './directline.controller';
import { DirectlineService } from './directline.service';
import { ConversationModule } from '@modules/conversations/conversation.module';
import { DirectLineWsMiddleware } from 'middlewares/directline-ws.middleware';
import { RedisModule } from '@infra/redis/redis.module';
import { ConnectionManagerModule } from '@infra/connection/connection-manager.module';
import { ConversationHelperModule } from '@helper/conversation.helper.module';
import { BotModule } from '@modules/bot/bot.module';

@Module({
  imports: [
    AuthModule,
    AppConfigModule,
    ConversationModule,
    RedisModule,
    ConnectionManagerModule,
    ConversationHelperModule,
    BotModule,
  ],
  controllers: [DirectLineController],
  providers: [DirectlineService],
  exports: [],
})
export class DirectlineModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(DirectLineWsMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
