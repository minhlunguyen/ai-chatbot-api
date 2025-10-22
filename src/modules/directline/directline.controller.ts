import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DirectlineService } from './directline.service';
import { GenerateTokenDto, GetConversationDto } from './dto/index';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '@common/guards/auth.guard';
import {
  RequestWithHostname,
  RequestWithUser,
} from '@common/interfaces/request-with-user.interface';
import { commonConversationDto } from '@common/dto';
import { tokenInterface } from '@common/interfaces';
import { Activity } from 'botframework-schema';
import { logger } from '@utils/logger';

@ApiBearerAuth()
@ApiTags('Directline')
@Controller({ path: 'directline', version: '3' })
export class DirectLineController {
  constructor(private readonly directLineService: DirectlineService) {}

  @Post('tokens/generate')
  generate(@Body() payload: GenerateTokenDto): tokenInterface.genTokenRes {
    return this.directLineService.generateToken(payload);
  }

  @UseGuards(JwtAuthGuard)
  @Post('conversations')
  async getConversation(
    @Req() req: RequestWithUser,
    @Body() payload: GetConversationDto,
  ) {
    const hostname = req.frtHostname;
    const data: commonConversationDto.GetConversationDto = {
      userId: req.userData.user,
      conversationId: payload.conversationId,
    };
    const result = await this.directLineService.getConversation(data, hostname);
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Post('tokens/refresh')
  refreshToken(@Req() req: RequestWithUser) {
    const user = req.userData;
    return this.directLineService.refreshToken(user);
  }

  @Post('conversations/:conversationId/activities')
  async postActivities(
    @Param('conversationId') conversationId: string,
    @Body() activity: Activity,
    @Req() req: RequestWithUser,
  ): Promise<{ id: string }> {
    return await this.directLineService.postActivity(conversationId, activity);
  }

  @Get('assistant/get')
  getAssistants() {
    return this.directLineService.getAssistant();
  }

  @Get('conversations/:conversationId/activities')
  getActivities(
    @Param('conversationId') conversationId: string,
    @Query('watermark') watermark?: string,
  ) {
    logger.info('👉 Hit GET /activities');
    return this.directLineService.getActivities(conversationId);

    // return activity;
  }

  @Get('conversations/:conversationId')
  getConversationReconnect(
    @Req() req: RequestWithHostname,
    @Param('conversationId') conversationId: string,
    @Query('watermark') watermark?: string,
  ) {
    const hostname = req.frtHostname;
    return this.directLineService.getConversationReconnect(
      conversationId,
      hostname,
      watermark,
    );
  }
}
