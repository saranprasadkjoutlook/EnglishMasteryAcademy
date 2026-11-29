export interface VerifiedPaymentEvent {
  providerEventId: string;
  eventType: 'payment.succeeded' | 'payment.failed' | 'subscription.cancelled';
  providerPaymentId?: string;
  providerSubscriptionId?: string;
  userId?: string;
  planCode?: string;
  amountMinor?: number;
  currency?: string;
  externalSubscriptionId?: string;
  periodStart?: string;
  periodEnd?: string;
}
