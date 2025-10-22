import { Module } from '@nestjs/common';
import { AppConfigModule } from '@config/appConfig.module';

@Module({
  imports: [AppConfigModule],
  providers: [],
  exports: [],
})
export class SseModule {}
