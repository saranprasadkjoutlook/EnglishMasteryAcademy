import { Module } from '@nestjs/common';
import { HmacPaymentProvider } from './hmac-payment.provider.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';

@Module({
  controllers: [PaymentsController],
  providers: [HmacPaymentProvider, PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
