import { ElasticsearchTransport } from 'winston-elasticsearch';
import { apmAgent } from './tracing';
import { createLogger, format, transports } from 'winston';
import { format as utilFormat } from 'util';

const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

const esTransportOptions = {
  level: process.env.ES_LOG_LEVEL || LOG_LEVEL,
  indexPrefix: process.env.ES_LOG_PREFIX || '',
  indexSuffixPattern: 'YYYY.MM.DD',
  clientOpts: {
    nodes: process.env.ES_LOG_NODE?.split(',') || '',
    auth: {
      username: process.env.ES_LOG_USER || '',
      password: process.env.ES_LOG_PASSWORD || '',
    },
  },
  // Number of retries to connect to ES before giving up
  retryLimit: parseInt(process.env.ES_LOG_RETRY_LIMIT || '5', 10) || 5,
  // Timeout for one health check (health checks will be retried forever).
  healthCheckTimeout: process.env.ES_LOG_HEALTH_CHECK_TIMEOUT || '30s',
  // Time span between bulk writes in ms. Default is 1000ms.
  flushInterval:
    parseInt(process.env.ES_LOG_FLUSH_INTERVAL || '1000', 10) || 1000,
  // Buffering of messages in case of unavailability of ES. The limit is the memory as all unwritten messages are kept in memory.
  buffering: Boolean(process.env.ES_LOG_BUFFERING),
  // Limit for the number of log messages in the buffer.
  bufferLimit: parseInt(process.env.ES_LOG_BUFFER_LIMIT || '1000', 10) || 1000,
};

const consoleFormat = format.printf((data) => {
  const { message, level, timestamp, label, ...metadata } = data;

  const splat = metadata[Symbol.for('splat')];

  return `[${label}] [${timestamp}] [${level.toUpperCase()}] ${utilFormat(message, splat || '')}`;
});

const transportsList = [];
transportsList.push(
  new transports.Console({
    format: format.combine(format.timestamp(), format.ms(), consoleFormat),
  }),
);

if (process.env.NODE_ENV !== 'Local') {
  transportsList.push(
    new ElasticsearchTransport({
      apm: apmAgent,
      ...esTransportOptions,
    }),
  );
}

// Create the logger
export const logger = createLogger({
  level: LOG_LEVEL,
  defaultMeta: {
    label: process.env.APP_NAME,
  },
  format: format.combine(format.timestamp(), format.json()),
  transports: transportsList,
});
