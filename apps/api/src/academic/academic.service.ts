import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LessonProgressStatus, MasteryStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { CreateLessonDto, CreateModuleDto } from './academic.dto.js';

@Injectable()
export class AcademicService {
  constructor(private readonly prisma: PrismaService) {}

  async createModule(dto: CreateModuleDto) {
    const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
    if (!course) throw new NotFoundException('Course not found');
    return this.prisma.module.create({ data: dto });
  }

  async createLesson(dto: CreateLessonDto) {
    const module = await this.prisma.module.findUnique({ where: { id: dto.moduleId } });
    if (!module) throw new NotFoundException('Module not found');
    return this.prisma.lesson.create({
      data: {
        moduleId: dto.moduleId,
        title: dto.title,
        description: dto.description,
        objectives: dto.objectives,
        sortOrder: dto.sortOrder,
      },
    });
  }

  async getCurriculum(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        cefrLevel: true,
        modules: {
          orderBy: { sortOrder: 'asc' },
          include: {
            lessons: {
              orderBy: { sortOrder: 'asc' },
              include: { activities: { orderBy: { sortOrder: 'asc' } } },
            },
          },
        },
      },
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async updateLessonProgress(userId: string, lessonId: string, percent: number) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: true },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');

    const enrolment = await this.prisma.enrolment.findFirst({
      where: { userId, courseId: lesson.module.courseId, status: 'ACTIVE' },
    });
    if (!enrolment) {
      throw new ForbiddenException('Active enrolment is required');
    }

    const clampedPercent = Math.min(100, Math.max(0, percent));
    const status =
      clampedPercent >= 100
        ? LessonProgressStatus.COMPLETED
        : clampedPercent > 0
          ? LessonProgressStatus.IN_PROGRESS
          : LessonProgressStatus.NOT_STARTED;
    return this.prisma.lessonProgress.upsert({
      where: {
        enrolmentId_lessonId: {
          enrolmentId: enrolment.id,
          lessonId,
        },
      },
      update: {
        percent: clampedPercent,
        status,
        ...(clampedPercent > 0 ? { startedAt: new Date() } : {}),
        ...(clampedPercent >= 100 ? { completedAt: new Date() } : {}),
      },
      create: {
        enrolmentId: enrolment.id,
        lessonId,
        percent: clampedPercent,
        status,
        startedAt: clampedPercent > 0 ? new Date() : null,
        completedAt: clampedPercent >= 100 ? new Date() : null,
      },
    });
  }

  async getCompetencies(userId: string) {
    return this.prisma.studentCompetency.findMany({
      where: { enrolment: { userId } },
      include: { competency: true, masteryRecords: { orderBy: { decidedAt: 'desc' } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async evaluateMastery(
    enrolmentId: string,
    competencyId: string,
    submissionId: string,
    score: number,
  ) {
    const policy = await this.prisma.masteryPolicy.findUnique({
      where: { competencyId },
    });
    if (!policy) return null;

    const scoredSubmissions = await this.prisma.submission.findMany({
      where: {
        enrolmentId,
        status: 'SCORED',
        assessment: { competencyId },
      },
      orderBy: { scoredAt: 'desc' },
      take: policy.evidenceCount,
    });
    const evidenceScores = scoredSubmissions.map((submission) => Number(submission.score ?? 0));
    if (evidenceScores.length === 0) evidenceScores.push(score);
    const evidenceCount = evidenceScores.length;
    const averageScore =
      evidenceScores.reduce((total, evidence) => total + evidence, 0) / evidenceCount;

    const mastered =
      evidenceCount >= policy.evidenceCount &&
      averageScore >= Number(policy.minimumScore);
    const status = mastered
      ? MasteryStatus.MASTERED
      : evidenceCount > 0
        ? MasteryStatus.PROFICIENT
        : MasteryStatus.DEVELOPING;

    const existingCompetency = await this.prisma.studentCompetency.findUnique({
      where: { enrolmentId_competencyId: { enrolmentId, competencyId } },
    });
    const bestScore = Math.max(
      existingCompetency ? Number(existingCompetency.bestScore) : 0,
      averageScore,
    );
    const studentCompetency = await this.prisma.studentCompetency.upsert({
      where: { enrolmentId_competencyId: { enrolmentId, competencyId } },
      update: {
        status,
        bestScore,
        evidenceCount,
        lastAssessedAt: new Date(),
        masteredAt: mastered ? new Date() : null,
      },
      create: {
        enrolmentId,
        competencyId,
        status,
        bestScore: averageScore,
        evidenceCount,
        lastAssessedAt: new Date(),
        masteredAt: mastered ? new Date() : null,
      },
    });

    return this.prisma.masteryRecord.create({
      data: {
        enrolmentId,
        studentCompetencyId: studentCompetency.id,
        submissionId,
        status,
        score: averageScore,
        evidenceSummary: {
          evidenceCount,
          evidenceScores,
          minimumScore: Number(policy.minimumScore),
          requiredEvidenceCount: policy.evidenceCount,
        },
      },
    });
  }
}
