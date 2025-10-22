import { Body, Controller, Post } from '@nestjs/common';
import { TokenService } from './token.service';
import { GenerateTokenDto } from './dto/generate-token.dto';
import { tokenInterface } from '@common/interfaces';
import { AppConfigService } from '@config/appConfig.service';

@Controller({ path: 'directline', version: '3' })
export class AuthController {
  constructor(
    private readonly tokenService: TokenService,
    private readonly appConfigService: AppConfigService,
  ) {}

  @Post('tokens/generate')
  generateToken(@Body() payload: GenerateTokenDto): tokenInterface.genTokenRes {
    const { conversationId, token } = this.tokenService.buildToken(
      payload.userId,
    );

    const result: tokenInterface.genTokenRes = {
      conversationId: null,
      expires_in: this.appConfigService.jwtExpiresIn,
      streamUrl: null,
      token: token,
      defaultMessage: null,
    };

    return result;
  }
}
