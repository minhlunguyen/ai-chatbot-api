import { Request } from 'express';
import { CustomJwtPayload } from './token.interface';

export interface RequestWithUser extends RequestWithHostname {
  userData: CustomJwtPayload;
}

export interface RequestWithHostname extends Request {
  frtHostname: string;
}
