import { Injectable, NestMiddleware } from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { RequestWithHostname } from '@common/interfaces/request-with-user.interface';
import { AppConfigService } from '@config/appConfig.service';

@Injectable()
export class DirectLineWsMiddleware implements NestMiddleware {
  constructor(private readonly appConfigService: AppConfigService) {}

  async use(req: RequestWithHostname, res: Response, next: NextFunction) {
    const headerValue =
      req.get(this.appConfigService.hostnameHeader) ||
      'Cant-get-host-via-header-of-gateway';

    req.frtHostname = headerValue;
    return next();
  }
}
