// import { JwtModule } from '@nestjs/jwt';
import { AppConfigModule } from 'config/appConfig.module';
import { TokenService } from './token.service';
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';

@Module({
  imports: [AppConfigModule],
  providers: [TokenService],
  // controllers: [AuthController],
  exports: [TokenService],
})
export class AuthModule {}
