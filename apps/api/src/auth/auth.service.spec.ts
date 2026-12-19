import { randomBytes, scryptSync } from 'node:crypto';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service.js';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

describe('AuthService', () => {
  it('returns a local access token and roles for valid credentials', async () => {
    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'user-id',
          identitySubject: 'local:saran',
          loginName: 'saran',
          passwordHash: hashPassword('saran123'),
          email: 'saran@example.local',
          displayName: 'Saran',
          roles: [{ role: { name: 'STUDENT' } }],
        }),
        update: vi.fn().mockResolvedValue({}),
      },
    };
    const config = {
      get: vi.fn().mockReturnValue('mastery-academy-test-secret-that-is-long'),
    } as unknown as ConfigService;

    const service = new AuthService(prisma as never, config);
    const result = await service.login('saran', 'saran123');

    expect(result.accessToken).toMatch(/^local\./);
    expect(result.user.roles).toEqual(['STUDENT']);
  });

  it('rejects invalid credentials', async () => {
    const prisma = {
      user: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'user-id',
          identitySubject: 'local:saran',
          passwordHash: hashPassword('saran123'),
          email: 'saran@example.local',
          displayName: 'Saran',
          roles: [{ role: { name: 'STUDENT' } }],
        }),
        update: vi.fn(),
      },
    };
    const config = {
      get: vi.fn().mockReturnValue('mastery-academy-test-secret-that-is-long'),
    } as unknown as ConfigService;

    const service = new AuthService(prisma as never, config);

    await expect(service.login('saran', 'wrong-password')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
