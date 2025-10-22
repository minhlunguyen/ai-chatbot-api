import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import {
  CompositePropagator,
  W3CBaggagePropagator,
  W3CTraceContextPropagator,
} from '@opentelemetry/core';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { B3InjectEncoding, B3Propagator } from '@opentelemetry/propagator-b3';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import 'dotenv/config';
import * as apm from 'elastic-apm-node';

export const apmAgent =
  process.env.DISABLED_APM === 'true'
    ? null
    : apm.start({
        serverUrl: process.env.ELASTIC_APM_SERVER_URL || '',
        secretToken: process.env.ELASTIC_APM_SECRET_TOKEN || '',
        serviceName: process.env.ELASTIC_APM_SERVER_NAME || '',
        usePathAsTransactionName: true,
        centralConfig: false,
        environment: process.env.ELASTIC_APM_ENV || '',
      });

const traceExporter = new OTLPTraceExporter();

export const sdk = new NodeSDK({
  serviceName: process.env.ELASTIC_APM_SERVER_NAME,
  traceExporter,
  resource: resourceFromAttributes({
    [SemanticResourceAttributes.SERVICE_NAME]:
      process.env.ELASTIC_APM_SERVER_NAME,
  }),
  spanProcessor: new BatchSpanProcessor(traceExporter, {
    scheduledDelayMillis: 500,
  }),
  contextManager: new AsyncLocalStorageContextManager(),
  textMapPropagator: new CompositePropagator({
    propagators: [
      new W3CTraceContextPropagator(),
      new W3CBaggagePropagator(),
      new B3Propagator(),
      new B3Propagator({ injectEncoding: B3InjectEncoding.MULTI_HEADER }),
    ],
  }),
  instrumentations: [getNodeAutoInstrumentations()],
});

export default sdk;

process.on('SIGTERM', () => {
  sdk
    .shutdown()

    .then(() => console.log('Tracing terminated'))

    .catch((error) => console.log('Error terminating tracing', error))
    .finally(() => process.exit(0));
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // You may want to handle the rejection or log it appropriately.
});
