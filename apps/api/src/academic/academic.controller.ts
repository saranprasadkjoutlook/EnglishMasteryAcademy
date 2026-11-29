import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Permissions } from '../auth/permissions.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AcademicService } from './academic.service.js';
import { CreateLessonDto, CreateModuleDto, UpdateProgressDto } from './academic.dto.js';

@ApiTags('Academic')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AcademicController {
  constructor(private readonly academic: AcademicService) {}

  @Post('curriculum/modules')
  @Permissions('curriculum.manage')
  createModule(@Body() dto: CreateModuleDto) {
    return this.academic.createModule(dto);
  }

  @Post('curriculum/lessons')
  @Permissions('curriculum.manage')
  createLesson(@Body() dto: CreateLessonDto) {
    return this.academic.createLesson(dto);
  }

  @Get('courses/:courseId/curriculum')
  getCurriculum(@Param('courseId', ParseUUIDPipe) courseId: string) {
    return this.academic.getCurriculum(courseId);
  }

  @Patch('progress/lessons/:lessonId')
  updateProgress(
    @Param('lessonId', ParseUUIDPipe) lessonId: string,
    @Body() dto: UpdateProgressDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.academic.updateLessonProgress(user.id, lessonId, dto.percent);
  }

  @Get('progress/competencies')
  getCompetencies(@CurrentUser() user: AuthenticatedUser) {
    return this.academic.getCompetencies(user.id);
  }
}
