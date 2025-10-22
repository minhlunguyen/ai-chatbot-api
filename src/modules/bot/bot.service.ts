import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios'; // Importing Axios
import { AppConfigService } from 'config/appConfig.service';
import { Activity } from 'botframework-schema';
import { logger } from '@utils/logger';
import { CustomActivity } from '@common/interfaces/conversation.interface';
import { v4 as uuidv4 } from 'uuid';
import { ConversationHelper } from '@helper/conversation.helper';

@Injectable()
export class BotService {
  private readonly logger = new Logger(BotService.name);

  constructor(
    private readonly appConfigService: AppConfigService,
    private readonly conversationHelper: ConversationHelper,
  ) {}

  /**
   * Send activity (message) to the Bot Service using Axios.
   * @param activity The activity (message) to send to the bot.
   */
  async sendToBotService(activity: Activity): Promise<any> {
    try {
      activity.timestamp = new Date();
      activity.channelId = 'directline';
      activity.recipient = {
        id: 'bot',
        name: 'FAI Skillbot ICT Sale',
      };
      const botServiceUrl = `${this.appConfigService.botUrl}/api/messages`; // URL of Bot Service
      const response = await axios.post(botServiceUrl, activity);

      if (response.status !== 200) {
        logger.error('Fail sending message to bot : ', response);
        throw new Error(
          `Failed to send message to Bot Service: ${response.statusText}`,
        );
      }

      return response.data; // Return the Bot Service's response
    } catch (error) {
      logger.error('Error sending message to Bot Service:', error);
      throw error;
    }
  }
}
