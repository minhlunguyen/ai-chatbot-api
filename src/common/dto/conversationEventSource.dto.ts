import { ActivityWithWatermark } from '@utils/createCustomActivity';
import { Activity } from 'botframework-schema';
import {
  IsBoolean,
  IsDateString,
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class ConversationEventSourceDto {
  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsDefined()
  activity: ActivityWithWatermark;

  @IsBoolean()
  @IsOptional()
  isComplete?: boolean;

  @IsDateString()
  @IsOptional()
  timestamp?: string = new Date().toISOString();
}
