import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import * as jwt from 'jsonwebtoken';
import { AppConfigService } from '@config/appConfig.service';
import { RequestWithUser, tokenInterface } from '@common/interfaces';
import { logger } from '@utils/logger';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly configService: AppConfigService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request: RequestWithUser = context.switchToHttp().getRequest();
    const token = request.headers['authorization']?.replace('Bearer ', '');

    if (!token) throw new UnauthorizedException('Missing token');

    try {
      const payload = jwt.verify(token, this.configService.jwtSecretKey);
      if (typeof payload !== 'object' || payload === null) {
        throw new UnauthorizedException('Invalid token payload');
      }
      request.userData = payload as tokenInterface.CustomJwtPayload;
      return true;
    } catch (error) {
      logger.error(error);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
