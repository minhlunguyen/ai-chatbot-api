import { HttpStatus } from '@nestjs/common';
import { BaseHttpException } from './baseHttp.exception';

export class BadRequestException extends BaseHttpException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}
