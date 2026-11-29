import { IsArray, IsEnum, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { AccountStatus } from '@prisma/client';
import type { Prisma } from '@prisma/client';

export class UpdateUserStatusDto {
  @IsEnum(AccountStatus)
  status: AccountStatus;
}

export class ReplaceUserRolesDto {
  @IsArray()
  @IsUUID('4', { each: true })
  roleIds: string[];
}

export class UpdateSettingDto {
  @IsObject()
  value: Prisma.JsonObject;

  @IsOptional()
  @IsString()
  description?: string;
}
