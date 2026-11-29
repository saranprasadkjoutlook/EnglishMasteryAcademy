import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import {
  PaymentStatus,
  SubscriptionStatus,
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { HmacPaymentProvider } from './hmac-payment.provider.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly provider: HmacPaymentProvider,
  ) {}

  async processWebhook(rawBody: Buffer, signature: string) {
    const event = await this.provider.verifyWebhook(rawBody, signature);
    const payloadHash = createHash('sha256').update(rawBody).digest('hex');
    const existing = await this.prisma.paymentWebhookEvent.findUnique({
      where: { externalEventId: event.providerEventId },
    });
    if (existing) {
      return { received: true, duplicate: true };
    }

    let paymentId: string | undefined;
    if (event.userId && event.providerPaymentId) {
      const existingPayment = await this.prisma.payment.findFirst({
        where: { provider: 'configured', providerPaymentId: event.providerPaymentId },
      });
      const payment = existingPayment
        ? await this.prisma.payment.update({
            where: { id: existingPayment.id },
            data: {
              status:
                event.eventType === 'payment.succeeded'
                  ? PaymentStatus.SUCCEEDED
                  : PaymentStatus.FAILED,
              amountMinor: event.amountMinor ?? 0,
              currency: event.currency ?? 'USD',
              metadata: { eventType: event.eventType },
            },
          })
        : await this.prisma.payment.create({
            data: {
          userId: event.userId,
          provider: 'configured',
          providerPaymentId: event.providerPaymentId,
          idempotencyKey: event.providerEventId,
          amountMinor: event.amountMinor ?? 0,
          currency: event.currency ?? 'USD',
          status:
            event.eventType === 'payment.succeeded'
              ? PaymentStatus.SUCCEEDED
              : PaymentStatus.FAILED,
          metadata: { eventType: event.eventType },
            },
          });
      paymentId = payment.id;
    }

    if (event.userId && event.externalSubscriptionId) {
      const existingSubscription = await this.prisma.subscription.findFirst({
        where: {
          provider: 'configured',
          providerSubscriptionId: event.externalSubscriptionId,
        },
      });
      const status =
        event.eventType === 'subscription.cancelled'
          ? SubscriptionStatus.CANCELLED
          : event.eventType === 'payment.succeeded'
            ? SubscriptionStatus.ACTIVE
            : SubscriptionStatus.PAST_DUE;
      if (existingSubscription) {
        await this.prisma.subscription.update({
          where: { id: existingSubscription.id },
          data: {
            status,
            cancelAtPeriodEnd: event.eventType === 'subscription.cancelled',
            currentPeriodStart: event.periodStart ? new Date(event.periodStart) : null,
            currentPeriodEnd: event.periodEnd ? new Date(event.periodEnd) : null,
          },
        });
      } else {
        await this.prisma.subscription.create({
          data: {
            userId: event.userId,
            planCode: event.planCode ?? 'unspecified',
            provider: 'configured',
            providerSubscriptionId: event.externalSubscriptionId,
            status,
            currentPeriodStart: event.periodStart ? new Date(event.periodStart) : null,
            currentPeriodEnd: event.periodEnd ? new Date(event.periodEnd) : null,
          },
        });
      }
    }

    await this.prisma.paymentWebhookEvent.create({
      data: {
        provider: 'configured',
        externalEventId: event.providerEventId,
        eventType: event.eventType,
        paymentId,
        payloadHash,
      },
    });
    return { received: true, duplicate: false };
  }
}
