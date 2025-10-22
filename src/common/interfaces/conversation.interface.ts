import { ActivityWithWatermark } from '@utils/createCustomActivity';

export interface getConversationRes {
  conversationId: string;
  expires_in: number;
  streamUrl: string;
  token: string | null;
  defaultMessage: string;
}

export interface activityPayload {
  activities: [CustomActivity];
  watermark: string;
}

export interface CustomActivity extends ActivityWithWatermark {
  isSensitive?: boolean;
  [field: string]: any;
}
