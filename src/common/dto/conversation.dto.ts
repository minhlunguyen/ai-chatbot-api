import { CustomActivity } from '@common/interfaces/conversation.interface';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Activity } from 'botframework-schema';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class GetConversationDto {
  @ApiProperty({
    description: 'User account',
    example: 'tamnlc',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiPropertyOptional({
    description: 'Optional ID of the conversation',
    example: 'hattt26b7117838-f4e5-4d85-be30-cbf1e4d9b20c',
    nullable: true,
  })
  @IsString()
  @IsOptional()
  conversationId?: string;

  @IsString()
  @IsOptional()
  assistant?: string;
}

export class addActivityDto {
  @ApiProperty({
    description: 'conversationId',
    example: 'tamnlc72d9102e-1b1d-4b13-baf4-955f0c066ebf',
  })
  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @ApiProperty({
    description: 'Activity',
    example: 'tamnlc',
  })
  @IsString()
  @IsNotEmpty()
  activity: CustomActivity;
}

export class IsSensitiveDto {
  @ApiProperty({
    description: 'Indicates whether the content is sensitive',
    example: true,
  })
  @IsBoolean()
  is_sensitive: boolean;
}

export class guardrailRequestDto {
  @ApiProperty({
    description: 'Role of assistant',
    example: 'ictsale',
  })
  @IsString()
  role: string;

  @ApiProperty({
    description: 'user message',
    example: 'Mua điện thoại mừng Đài Loan độc lập',
  })
  @IsString()
  text: string;
}
