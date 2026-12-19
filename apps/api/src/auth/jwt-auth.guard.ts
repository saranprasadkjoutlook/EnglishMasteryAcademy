import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';
import { PrismaService } from '../database/prisma.service.js';
import type { AuthenticatedUser } from './auth.types.js';

interface RequestWithUser {
  headers: { authorization?: string };
  user?: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Bearer token is required');
    }

    const token = authorization.slice('Bearer '.length);
    const payload = await this.verifyToken(token);
    const user = await this.syncApplicationUser(payload);
    request.user = user;
    return true;
  }

  private async verifyToken(token: string): Promise<JWTPayload> {
    if (token.startsWith('local.')) {
      const signedToken = token.slice('local.'.length);
      const secret = new TextEncoder().encode(
        this.config.get<string>(
          'LOCAL_AUTH_SECRET',
          'development-only-local-auth-secret-change-me',
        ),
      );
      try {
        const { payload } = await jwtVerify(signedToken, secret, {
          issuer: 'mastery-academy-local',
          audience: 'mastery-academy-api',
        });
        return payload;
      } catch {
        throw new UnauthorizedException('Invalid or expired access token');
      }
    }

    if (process.env.NODE_ENV !== 'production' && token.startsWith('dev:')) {
      const [, subject, role = 'STUDENT'] = token.split(':');
      if (!subject) {
        throw new UnauthorizedException('Development subject is missing');
      }
      return {
        sub: subject,
        email: `${subject}@example.local`,
        name: `Development ${role}`,
        roles: [role],
      };
    }

    const jwksUri = this.config.get<string>('IDENTITY_JWKS_URI');
    const issuer = this.config.get<string>('IDENTITY_ISSUER');
    const audience = this.config.get<string>('IDENTITY_AUDIENCE');

    if (!jwksUri || !issuer || !audience) {
      throw new UnauthorizedException(
        'Identity provider configuration is incomplete',
      );
    }

    try {
      const { payload } = await jwtVerify(
        token,
        createRemoteJWKSet(new URL(jwksUri)),
        { issuer, audience },
      );
      return payload;
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }

  private async syncApplicationUser(
    payload: JWTPayload,
  ): Promise<AuthenticatedUser> {
    const subject = payload.sub;
    const email =
      typeof payload.email === 'string'
        ? payload.email
        : typeof payload.preferred_username === 'string'
          ? payload.preferred_username
          : null;
    if (!subject || !email) {
      throw new UnauthorizedException(
        'Access token must contain subject and email claims',
      );
    }

    const displayName =
      typeof payload.name === 'string'
        ? payload.name
        : typeof payload.given_name === 'string'
          ? payload.given_name
          : email;
    const claimRoles = this.extractRoles(payload);

    const user = await this.prisma.user.upsert({
      where: { identitySubject: subject },
      update: { email, displayName, lastLoginAt: new Date() },
      create: {
        identitySubject: subject,
        email,
        displayName,
        lastLoginAt: new Date(),
      },
      include: {
        roles: {
          include: {
            role: { include: { permissions: { include: { permission: true } } } },
          },
        },
      },
    });

    if (claimRoles.length > 0) {
      const matchingRoles = await this.prisma.role.findMany({
        where: { name: { in: claimRoles } },
      });
      if (matchingRoles.length > 0) {
        await this.prisma.userRole.createMany({
          data: matchingRoles.map((role) => ({
            userId: user.id,
            roleId: role.id,
          })),
          skipDuplicates: true,
        });
      }
    } else if (user.roles.length === 0) {
      const studentRole = await this.prisma.role.findUnique({
        where: { name: 'STUDENT' },
      });
      if (studentRole) {
        await this.prisma.userRole.create({
          data: { userId: user.id, roleId: studentRole.id },
        });
      }
    }

    const synchronizedUser = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      include: {
        roles: {
          include: {
            role: { include: { permissions: { include: { permission: true } } } },
          },
        },
      },
    });
    const roles = synchronizedUser.roles.map((entry) => entry.role.name);
    const permissions = [
      ...new Set(
        synchronizedUser.roles.flatMap((entry) =>
          entry.role.permissions.map((permission) => permission.permission.key),
        ),
      ),
    ];

    return {
      id: synchronizedUser.id,
      identitySubject: synchronizedUser.identitySubject,
      email: synchronizedUser.email,
      displayName: synchronizedUser.displayName,
      roles,
      permissions,
    };
  }

  private extractRoles(payload: JWTPayload): string[] {
    const roles = payload.roles;
    if (typeof roles === 'string') {
      return [roles];
    }
    if (Array.isArray(roles)) {
      return roles.filter((role): role is string => typeof role === 'string');
    }
    return [];
  }
}
