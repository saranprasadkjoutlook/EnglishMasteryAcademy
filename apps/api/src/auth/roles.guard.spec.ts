import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard.js';

function createContext(user: {
  roles: string[];
  permissions: string[];
}): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as ExecutionContext;
}

describe('RolesGuard', () => {
  it('allows a matching role', () => {
    const reflector = {
      getAllAndOverride: (key: string) =>
        key === 'roles' ? ['ACADEMIC_ADMIN'] : [],
    } as Reflector;
    const guard = new RolesGuard(reflector);

    expect(
      guard.canActivate(
        createContext({
          roles: ['ACADEMIC_ADMIN'],
          permissions: [],
        }),
      ),
    ).toBe(true);
  });

  it('allows super administrators by role or platform permission', () => {
    const reflector = {
      getAllAndOverride: (key: string) =>
        key === 'roles' ? ['STUDENT'] : ['curriculum.manage'],
    } as Reflector;
    const guard = new RolesGuard(reflector);

    expect(
      guard.canActivate(
        createContext({
          roles: ['SUPER_ADMIN'],
          permissions: [],
        }),
      ),
    ).toBe(true);
  });

  it('rejects insufficient permissions', () => {
    const reflector = {
      getAllAndOverride: (key: string) =>
        key === 'permissions' ? ['roles.manage'] : [],
    } as Reflector;
    const guard = new RolesGuard(reflector);

    expect(() =>
      guard.canActivate(
        createContext({
          roles: ['STUDENT'],
          permissions: ['curriculum.manage'],
        }),
      ),
    ).toThrow(ForbiddenException);
  });
});
