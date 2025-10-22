import { HttpException, HttpStatus } from '@nestjs/common';

export class BaseHttpException extends HttpException {
  constructor(message: string, status: HttpStatus) {
    super(message, status);
  }

  getResponse() {
    return this.message;
  }
}
