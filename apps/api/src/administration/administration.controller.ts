import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Permissions } from '../auth/permissions.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdministrationService } from './administration.service.js';
import { ReplaceUserRolesDto, UpdateSettingDto, UpdateUserStatusDto } from './administration.dto.js';

@ApiTags('Administration')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class AdministrationController {
  constructor(private readonly administration: AdministrationService) {}

  @Get('overview')
  @Permissions('students.read')
  getOverview() {
    return this.administration.getOverview();
  }

  @Get('users')
  @Permissions('students.read')
  listUsers(@Query('page') page = '1', @Query('limit') limit = '25') {
    return this.administration.listUsers(Number(page), Number(limit));
  }

  @Put('users/:id/status')
  @Permissions('students.manage')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.administration.updateUserStatus(id, dto, actor);
  }

  @Put('users/:id/roles')
  @Permissions('roles.manage')
  replaceRoles(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplaceUserRolesDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.administration.replaceUserRoles(id, dto, actor);
  }

  @Get('roles')
  @Permissions('roles.manage')
  listRoles() {
    return this.administration.listRoles();
  }

  @Get('audit')
  @Permissions('platform.manage')
  listAudit(@Query('page') page = '1', @Query('limit') limit = '25') {
    return this.administration.listAudit(Number(page), Number(limit));
  }

  @Get('settings')
  @Permissions('platform.manage')
  listSettings() {
    return this.administration.listSettings();
  }

  @Put('settings/:key')
  @Permissions('platform.manage')
  updateSetting(
    @Param('key') key: string,
    @Body() dto: UpdateSettingDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.administration.updateSetting(key, dto, actor);
  }
}
