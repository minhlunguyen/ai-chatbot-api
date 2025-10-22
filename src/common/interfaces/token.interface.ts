import { JwtPayload } from 'jsonwebtoken';

export interface genTokenRes {
  conversationId: null;
  expires_in: number;
  streamUrl: null;
  token: string;
  defaultMessage: string | null;
}

export interface CustomJwtPayload extends JwtPayload {
  user: string;
  name: string;
  assistant?: string | null;
}
