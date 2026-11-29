import {
  Controller,
  Headers,
  Post,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { PaymentsService } from './payments.service.js';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('webhooks/configured')
  async webhook(
    @Req() request: Request & { rawBody?: Buffer },
    @Headers('x-payment-signature') signature?: string,
  ) {
    if (!signature) {
      throw new ServiceUnavailableException('Payment signature header is required');
    }
    const rawBody = request.rawBody;
    if (!rawBody) {
      throw new ServiceUnavailableException('Raw webhook body is unavailable');
    }
    return this.payments.processWebhook(rawBody, signature);
  }
}
