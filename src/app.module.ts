import { Module } from '@nestjs/common';
import { AppConfigModule } from './config/appConfig.module';
import { MongooseModule } from '@nestjs/mongoose';
import { AppConfigService } from './config/appConfig.service';
import { ConversationModule } from './modules/conversations/conversation.module';
import { DirectlineModule } from '@modules/directline/directline.module';
import { SseModule } from '@infra/sse/sse.module';
import { RedisModule } from '@infra/redis/redis.module';
import { ConversationHelperModule } from '@helper/conversation.helper.module';
import { ConnectionManagerModule } from '@infra/connection/connection-manager.module';
import { AppController } from 'app.controller';
import { BotModule } from '@modules/bot/bot.module';
import { AppService } from 'app.service';

@Module({
  imports: [
    AppConfigModule,
    MongooseModule.forRootAsync({
      imports: [AppConfigModule],
      useFactory: (config: AppConfigService) => ({
        uri: config.mongoDbConnectionString,
        dbName: config.mongoDbDatabaseName,
        maxPoolSize: 20,
        minPoolSize: 5,
        maxIdleTimeMS: 30000,
        serverSelectionTimeoutMS: 5000,
      }),
      inject: [AppConfigService],
    }),
    RedisModule,
    ConversationModule,
    DirectlineModule,
    SseModule,
    ConversationHelperModule,
    ConnectionManagerModule,
    BotModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  exports: [],
})
export class AppModule {}
