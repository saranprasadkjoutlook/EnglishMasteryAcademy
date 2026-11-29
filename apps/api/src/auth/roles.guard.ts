import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedUser } from './auth.types.js';
import { ROLES_KEY } from './roles.decorator.js';
import { PERMISSIONS_KEY } from './permissions.decorator.js';

interface RequestWithUser {
  user?: AuthenticatedUser;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]) ?? [];
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (requiredRoles.length === 0 && requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Authentication context is missing');
    }

    const roleAllowed =
      requiredRoles.length === 0 ||
      requiredRoles.some((role) => user.roles.includes(role));
    const permissionAllowed =
      requiredPermissions.length === 0 ||
      requiredPermissions.some((permission) =>
        user.permissions.includes(permission),
      );
    const superAdministrator =
      user.roles.includes('SUPER_ADMIN') ||
      user.permissions.includes('platform.manage');

    if (!superAdministrator && (!roleAllowed || !permissionAllowed)) {
      throw new ForbiddenException('Insufficient platform permissions');
    }

    return true;
  }
}
