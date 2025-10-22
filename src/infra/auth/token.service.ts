import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import { AppConfigService } from 'config/appConfig.service';
import { tokenInterface } from '@common/interfaces';

@Injectable()
export class TokenService {
  constructor(private readonly configService: AppConfigService) {}
  /**
   * Generate JWT token for a user with optional claims
   */
  buildToken(
    userName: string,
    claims: Record<string, string | number> = {},
  ): { token: string; conversationId: string } {
    if (!userName) throw new Error('Missing userName');

    const conversationId = String(claims.conversationId);
    if (!conversationId) throw new Error('Missing conversationId');

    const payload = {
      ...claims,
      name: userName,
      user: userName,
      conversationId,
    };

    const token = jwt.sign(payload, this.configService.jwtSecretKey, {
      expiresIn: this.configService.jwtExpiresIn,
      issuer: this.configService.jwtIssuer,
      audience: this.configService.jwtAudience,
      algorithm: 'HS256',
    });

    return { token, conversationId };
  }

  /**
   * Verify and decode token
   */
  verifyToken(token: string): tokenInterface.CustomJwtPayload {
    const decoded = jwt.verify(token, this.configService.jwtSecretKey, {
      issuer: this.configService.jwtIssuer,
      audience: this.configService.jwtAudience,
    });

    if (typeof decoded === 'string') {
      throw new Error('Invalid token payload: expected object but got string');
    }

    return decoded as tokenInterface.CustomJwtPayload;
  }

  refreshToken(userData: jwt.JwtPayload) {
    const { user, conversationId } = userData;

    if (!user || !conversationId) {
      throw new Error('Missing userId or conversationId');
    }

    const claims = { conversationId };
    const { token } = this.buildToken(user, claims);

    return {
      token,
      expiresIn: this.configService.jwtExpiresIn,
    };
  }
}
