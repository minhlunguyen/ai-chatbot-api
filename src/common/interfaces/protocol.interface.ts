import { httpProtocolEnum, wsProtocolEnum } from '@common/enum/protocol.enum';

export interface ProtocolInterface {
  http: httpProtocolEnum;
  ws: wsProtocolEnum;
}
