import { parse } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { ConnectionManagerServiceV2 } from '@infra/connection/connection-manager-v2.service';
import { logger } from '@utils/logger';

export function createWebSocketUpgradeHandler(
  wsServer: WebSocketServer,
  connectionManager: ConnectionManagerServiceV2,
) {
  return (req: any, socket: any, head: any) => {
    const { pathname, query } = parse(req.url || '', true);
    const match = /\/v3\/directline\/conversations\/([^/]+)\/stream$/.exec(
      pathname || '',
    );
    if (!match) return socket.destroy();

    const conversationId = match[1];
    // const token = query?.t as string;

    // (TODO): kiểm tra token nếu cần

    wsServer.handleUpgrade(req, socket, head, (ws: WebSocket) => {
      logger.info(`✅ WebSocket connected for conversation: ${conversationId}`);

      void connectionManager.register(conversationId, ws);
    });
  };
}
