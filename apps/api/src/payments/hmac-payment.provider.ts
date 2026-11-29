import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PaymentProvider } from './payment-provider.interface.js';
import { VerifiedPaymentEvent } from './payment.types.js';

@Injectable()
export class HmacPaymentProvider implements PaymentProvider {
  constructor(private readonly config: ConfigService) {}

  async verifyWebhook(rawBody: Buffer, signature: string): Promise<VerifiedPaymentEvent> {
    const secret = this.config.get<string>('PAYMENT_WEBHOOK_SECRET');
    if (!secret) {
      throw new ServiceUnavailableException('Payment webhook verification is not configured');
    }
    const digest = createHmac('sha256', secret).update(rawBody).digest('hex');
    const supplied = Buffer.from(signature.replace(/^sha256=/, ''), 'utf8');
    const expected = Buffer.from(digest, 'utf8');
    if (
      supplied.length !== expected.length ||
      !timingSafeEqual(supplied, expected)
    ) {
      throw new UnauthorizedException('Invalid payment webhook signature');
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as {
      id?: string;
      eventType?: VerifiedPaymentEvent['eventType'];
      providerPaymentId?: string;
      providerSubscriptionId?: string;
      userId?: string;
      planCode?: string;
      amountMinor?: number;
      currency?: string;
      periodStart?: string;
      periodEnd?: string;
    };
    if (!payload.id || !payload.eventType) {
      throw new UnauthorizedException('Payment webhook payload is incomplete');
    }
    return {
      providerEventId: payload.id,
      eventType: payload.eventType,
      providerPaymentId: payload.providerPaymentId,
      providerSubscriptionId: payload.providerSubscriptionId,
      userId: payload.userId,
      planCode: payload.planCode,
      amountMinor: payload.amountMinor,
      currency: payload.currency,
      externalSubscriptionId: payload.providerSubscriptionId,
      periodStart: payload.periodStart,
      periodEnd: payload.periodEnd,
    };
  }
}
