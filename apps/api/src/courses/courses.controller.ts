import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CourseListDto } from './course-list.dto.js';
import { CoursesService } from './courses.service.js';

@ApiTags('Courses')
@Controller('courses')
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}

  @Get()
  @ApiOkResponse({ description: 'Lists published courses.' })
  list(@Query() query: CourseListDto) {
    return this.courses.list(query);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Returns a published course.' })
  find(@Param('id', ParseUUIDPipe) id: string) {
    return this.courses.findPublished(id);
  }
}
