import { logger } from '@utils/logger';
import { EventSource } from 'eventsource';
import { eventSourcesEnum } from '@common/enum/event.enum';

export abstract class BaseEventSource {
  private readonly eventSource: EventSource;

  constructor(sseUrl: string) {
    this.eventSource = new EventSource(sseUrl);

    this.eventSource.onopen = (_) => {
      logger.info(`🚀 Open sse: ${sseUrl}`);
    };

    this.eventSource.onerror = (error) => {
      logger.error(
        'Server can not receive message form the skill bot server.',
        error,
      );
    };
  }

  handler() {
    this.eventSource.onmessage = async (message) => {
      // logger.info(`Bot ping keep connection: ${message.data}`);
    };

    this.eventSource.addEventListener(
      eventSourcesEnum.activity,
      async (event: MessageEvent) => {
        await this.handleEvent(event, eventSourcesEnum.activity);
      },
    );

    this.eventSource.addEventListener(
      eventSourcesEnum.debug,
      async (event: MessageEvent) => {
        await this.handleEvent(event, eventSourcesEnum.debug);
      },
    );
  }

  protected closeConnect() {
    this.eventSource.close();
  }

  protected abstract handleEvent(
    message: MessageEvent<string>,
    eventName: string,
  ): Promise<void>;
}
