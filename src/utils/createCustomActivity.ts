import { Activity } from 'botframework-schema';

export interface ActivityWithWatermark extends Activity {
  watermark?: string;
}

export function createCustomActivity(
  activity: Activity,
): ActivityWithWatermark {
  return {
    ...activity,
    timestamp: new Date(),
    watermark: String(Date.now()),
  };
}
