import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus } from '@prisma/client';
import type { Prisma } from '@prisma/client';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { PrismaService } from '../database/prisma.service.js';
import { ReplaceUserRolesDto, UpdateSettingDto, UpdateUserStatusDto } from './administration.dto.js';

@Injectable()
export class AdministrationService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [students, courses, enrolments, submissions, aiSessions, recentAudit] =
      await Promise.all([
        this.prisma.user.count({ where: { roles: { some: { role: { name: 'STUDENT' } } } } }),
        this.prisma.course.count(),
        this.prisma.enrolment.count(),
        this.prisma.submission.count(),
        this.prisma.aiTutorSession.count(),
        this.prisma.auditLog.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { actor: { select: { displayName: true, email: true } } },
        }),
      ]);
    return {
      totals: { students, courses, enrolments, submissions, aiSessions },
      recentAudit,
    };
  }

  async listUsers(page = 1, limit = 25) {
    const safeLimit = Math.min(limit, 100);
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where: { deletedAt: null },
        include: { roles: { include: { role: true } } },
        skip: (page - 1) * safeLimit,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where: { deletedAt: null } }),
    ]);
    return {
      items: items.map((user) => ({
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        status: user.status,
        lastLoginAt: user.lastLoginAt,
        roles: user.roles.map((entry) => entry.role),
      })),
      total,
      page,
      limit: safeLimit,
    };
  }

  async updateUserStatus(
    userId: string,
    dto: UpdateUserStatusDto,
    actor: AuthenticatedUser,
  ) {
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        status: dto.status,
        deletedAt: dto.status === AccountStatus.DELETED ? new Date() : null,
      },
    });
    await this.recordAudit(actor.id, 'USER_STATUS_UPDATED', 'User', user.id, {
      status: dto.status,
    });
    return { id: user.id, status: user.status };
  }

  async replaceUserRoles(
    userId: string,
    dto: ReplaceUserRolesDto,
    actor: AuthenticatedUser,
  ) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    const roles = await this.prisma.role.findMany({
      where: { id: { in: dto.roleIds } },
    });
    if (roles.length !== dto.roleIds.length) {
      throw new NotFoundException('One or more roles were not found');
    }
    await this.prisma.$transaction([
      this.prisma.userRole.deleteMany({ where: { userId } }),
      this.prisma.userRole.createMany({
        data: dto.roleIds.map((roleId) => ({
          userId,
          roleId,
          assignedBy: actor.id,
        })),
      }),
    ]);
    await this.recordAudit(actor.id, 'USER_ROLES_REPLACED', 'User', userId, {
      roleIds: dto.roleIds,
    });
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { roles: { include: { role: true } } },
    });
  }

  async listRoles() {
    return this.prisma.role.findMany({
      include: { permissions: { include: { permission: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async listAudit(page = 1, limit = 25) {
    const safeLimit = Math.min(limit, 100);
    const [items, total] = await this.prisma.$transaction([
      this.prisma.auditLog.findMany({
        include: { actor: { select: { displayName: true, email: true } } },
        skip: (page - 1) * safeLimit,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count(),
    ]);
    return { items, total, page, limit: safeLimit };
  }

  async listSettings() {
    return this.prisma.platformSetting.findMany({ orderBy: { key: 'asc' } });
  }

  async updateSetting(key: string, dto: UpdateSettingDto, actor: AuthenticatedUser) {
    const setting = await this.prisma.platformSetting.upsert({
      where: { key },
      update: {
        value: dto.value,
        description: dto.description,
        updatedById: actor.id,
      },
      create: {
        key,
        value: dto.value,
        description: dto.description,
        updatedById: actor.id,
      },
    });
    await this.recordAudit(actor.id, 'PLATFORM_SETTING_UPDATED', 'PlatformSetting', key, {
      key,
    });
    return setting;
  }

  private async recordAudit(
    actorId: string,
    action: string,
    entityType: string,
    entityId: string,
    metadata: Prisma.JsonObject,
  ) {
    await this.prisma.auditLog.create({
      data: { actorId, action, entityType, entityId, metadata },
    });
  }
}
