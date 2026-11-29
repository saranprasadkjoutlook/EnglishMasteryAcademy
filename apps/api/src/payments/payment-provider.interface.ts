import { VerifiedPaymentEvent } from './payment.types.js';

export interface PaymentProvider {
  verifyWebhook(rawBody: Buffer, signature: string): Promise<VerifiedPaymentEvent>;
}
