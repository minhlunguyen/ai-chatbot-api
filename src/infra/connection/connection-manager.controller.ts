import { Controller, Get, Post } from '@nestjs/common';
import { ConnectionManagerServiceV2 } from './connection-manager-v2.service';

@Controller('connection-management')
export class ConnectionManagerController {
  constructor(
    private readonly connectionManagerService: ConnectionManagerServiceV2,
  ) {}

  @Get('get-coonections')
  getConnection() {
    return this.connectionManagerService.getConnections();
  }

  @Post('config/reload')
  async reloadConfig(): Promise<{ success: boolean }> {
    await this.connectionManagerService.reloadConnectionConfigFromRedis();
    return { success: true };
  }
}
