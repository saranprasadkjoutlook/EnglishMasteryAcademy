import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AiTutorService } from './ai-tutor.service.js';
import { CreateAiSessionDto, SendAiMessageDto } from './ai.dto.js';

@ApiTags('AI Tutor')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('ai')
export class AiTutorController {
  constructor(private readonly tutor: AiTutorService) {}

  @Post('sessions')
  createSession(
    @Body() dto: CreateAiSessionDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tutor.createSession(user.id, dto);
  }

  @Get('sessions/:sessionId')
  getSession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tutor.getSession(user.id, sessionId);
  }

  @Post('sessions/:sessionId/messages')
  sendMessage(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @Body() dto: SendAiMessageDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tutor.sendMessage(user.id, sessionId, dto.message);
  }

  @Post('sessions/:sessionId/feedback')
  generateFeedback(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.tutor.generateSessionFeedback(user.id, sessionId);
  }

  @Get('recommendations')
  getRecommendations(@CurrentUser() user: AuthenticatedUser) {
    return this.tutor.getRecommendations(user.id);
  }
}
