import { Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { AppConfigModule } from '@config/appConfig.module';

@Module({
  imports: [AppConfigModule],
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}
