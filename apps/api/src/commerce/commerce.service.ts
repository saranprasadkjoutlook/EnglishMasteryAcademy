import { Injectable } from '@nestjs/common';
import { SubscriptionStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class CommerceService {
  constructor(private readonly prisma: PrismaService) {}

  async getEntitlements(userId: string) {
    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        userId,
        status: {
          in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.TRIALING],
        },
        OR: [
          { currentPeriodEnd: null },
          { currentPeriodEnd: { gt: new Date() } },
        ],
      },
      orderBy: { updatedAt: 'desc' },
    });
    return {
      active: subscriptions.length > 0,
      plans: subscriptions.map((subscription) => subscription.planCode),
      subscriptions,
    };
  }
}
