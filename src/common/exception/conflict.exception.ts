import { HttpStatus } from '@nestjs/common';
import { BaseHttpException } from './baseHttp.exception';

export class ConflictException extends BaseHttpException {
  constructor(message: string) {
    super(message, HttpStatus.CONFLICT);
  }
}
