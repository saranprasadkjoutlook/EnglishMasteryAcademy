import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Permissions } from '../auth/permissions.decorator.js';
import { CreateMediaUploadDto } from './media.dto.js';
import { MediaService } from './media.service.js';

@ApiTags('Media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post('uploads')
  createUpload(
    @Body() dto: CreateMediaUploadDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.media.createUpload(user.id, dto);
  }

  @Patch(':id/ready')
  @Permissions('media.manage')
  markReady(@Param('id', ParseUUIDPipe) id: string) {
    return this.media.markReady(id);
  }

  @Get(':id/access')
  createAccessUrl(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.media.createAccessUrl(user.id, id);
  }
}
