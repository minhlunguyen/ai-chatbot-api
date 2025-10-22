import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import * as express from 'express';
import * as http from 'http';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { WebSocketServer } from 'ws';
import { ConnectionManagerServiceV2 } from '@infra/connection/connection-manager-v2.service';
import { VERSION_NEUTRAL, VersioningType } from '@nestjs/common';
import { createWebSocketUpgradeHandler } from '@infra/websocket/websocket-upgrade.handler';
import { AppConfigService } from '@config/appConfig.service';
import { logger } from '@utils/logger';

async function bootstrap() {
  const expressApp = express();
  const adapter = new ExpressAdapter(expressApp);
  await adapter.init();

  const app = await NestFactory.create(AppModule, adapter);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: VERSION_NEUTRAL,
  });

  app.enableCors({
    origin: '*',
    allowedHeaders: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: false,
  });
  // Set global prefix if configured
  const appConfig = app.get(AppConfigService);
  if (appConfig.apiPrefix && appConfig.apiPrefix.trim() !== '') {
    app.setGlobalPrefix(appConfig.apiPrefix);
    logger.info(`API prefix set to: ${appConfig.apiPrefix}`);
  }

  const config = new DocumentBuilder()
    .setTitle('DirectLine')
    .setDescription('DirectLine Swagger UI')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);

  await app.init();
  expressApp.set('trust proxy', true);

  const connectionManager = app.get(ConnectionManagerServiceV2);
  const server = http.createServer(expressApp);
  const wsServer = new WebSocketServer({ noServer: true });

  server.on(
    'upgrade',
    createWebSocketUpgradeHandler(wsServer, connectionManager),
  );
  server.listen(appConfig.port, () => {
    logger.info(`Swagger start on port ${appConfig.port}`);
  });
}
bootstrap();
