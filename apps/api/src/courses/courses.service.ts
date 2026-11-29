import { Injectable, NotFoundException } from '@nestjs/common';
import { CefrCode, PublicationStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { CourseListDto } from './course-list.dto.js';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: CourseListDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const cefrCode = query.cefr?.toUpperCase();
    const validCefrCode =
      cefrCode && Object.values(CefrCode).includes(cefrCode as CefrCode)
        ? (cefrCode as CefrCode)
        : undefined;
    const where = {
      status: PublicationStatus.PUBLISHED,
      ...(validCefrCode
        ? { cefrLevel: { code: validCefrCode } }
        : {}),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.course.findMany({
        where,
        include: { programme: true, cefrLevel: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { title: 'asc' },
      }),
      this.prisma.course.count({ where }),
    ]);
    return { items, total, page, limit };
  }

  async findPublished(id: string) {
    const course = await this.prisma.course.findFirst({
      where: { id, status: PublicationStatus.PUBLISHED },
      include: { programme: true, cefrLevel: true },
    });
    if (!course) {
      throw new NotFoundException('Published course not found');
    }
    return course;
  }
}
