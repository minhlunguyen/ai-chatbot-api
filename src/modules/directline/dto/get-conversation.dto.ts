import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class GetConversationDto {
  @IsString()
  @IsOptional()
  @ApiProperty()
  conversationId?: string;
}
