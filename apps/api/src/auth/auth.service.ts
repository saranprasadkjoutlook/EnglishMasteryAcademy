import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { scryptSync, timingSafeEqual } from 'node:crypto';
import { SignJWT } from 'jose';
import { PrismaService } from '../database/prisma.service.js';

export interface LocalLoginResult {
  accessToken: string;
  user: {
    id: string;
    displayName: string;
    email: string;
    roles: string[];
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async login(loginName: string, password: string): Promise<LocalLoginResult> {
    const normalizedLoginName = loginName.trim().toLowerCase();
    const account = await this.prisma.user.findUnique({
      where: { loginName: normalizedLoginName },
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!account?.passwordHash || !this.verifyPassword(password, account.passwordHash)) {
      throw new UnauthorizedException('Invalid login name or password');
    }

    const roles = account.roles.map((entry) => entry.role.name);
    const secret = new TextEncoder().encode(
      this.config.get<string>(
        'LOCAL_AUTH_SECRET',
        'development-only-local-auth-secret-change-me',
      ),
    );
    const signed = await new SignJWT({
      email: account.email,
      name: account.displayName,
      roles,
    })
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setSubject(account.identitySubject)
      .setIssuer('mastery-academy-local')
      .setAudience('mastery-academy-api')
      .setIssuedAt()
      .setExpirationTime('8h')
      .sign(secret);

    await this.prisma.user.update({
      where: { id: account.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      accessToken: `local.${signed}`,
      user: {
        id: account.id,
        displayName: account.displayName,
        email: account.email,
        roles,
      },
    };
  }

  private verifyPassword(password: string, encodedHash: string): boolean {
    const [, salt, storedHash] = encodedHash.split(':');
    if (!salt || !storedHash) return false;

    const calculated = scryptSync(password, salt, 64);
    const expected = Buffer.from(storedHash, 'hex');
    return expected.length === calculated.length && timingSafeEqual(calculated, expected);
  }
}
