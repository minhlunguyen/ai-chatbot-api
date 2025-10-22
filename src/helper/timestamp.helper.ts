import { Injectable } from '@nestjs/common';

@Injectable()
export class TimestampHelper {
  /**
   * Trả ra timestamp theo chuẩn ISO 8601 (UTC).
   * Ví dụ: "2025-07-15T09:45:00.123Z"
   */
  getTimestamp(): string {
    return new Date().toISOString();
  }

  /**
   * Trả ra timestamp dưới dạng số milliseconds (Epoch).
   * Ví dụ: 1752573500123
   */
  getEpoch(): number {
    return Date.now();
  }
}
