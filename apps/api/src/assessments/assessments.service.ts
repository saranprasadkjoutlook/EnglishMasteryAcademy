import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PublicationStatus, SubmissionStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { AcademicService } from '../academic/academic.service.js';
import { CreateSubmissionDto } from './assessment.dto.js';

@Injectable()
export class AssessmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly academic: AcademicService,
  ) {}

  async findPublished(id: string) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id, status: PublicationStatus.PUBLISHED },
      include: {
        lesson: { include: { module: true } },
        competency: true,
        questions: {
          orderBy: { sortOrder: 'asc' },
          include: { options: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
    if (!assessment) throw new NotFoundException('Published assessment not found');

    return {
      ...assessment,
      questions: assessment.questions.map(({ options, ...question }) => ({
        ...question,
        options: options.map(({ isCorrect: _isCorrect, ...option }) => option),
      })),
    };
  }

  async submit(assessmentId: string, dto: CreateSubmissionDto, userId: string) {
    const assessment = await this.prisma.assessment.findFirst({
      where: { id: assessmentId, status: PublicationStatus.PUBLISHED },
      include: { questions: true },
    });
    if (!assessment) throw new NotFoundException('Published assessment not found');

    const enrolment = await this.prisma.enrolment.findFirst({
      where: { id: dto.enrolmentId, userId, status: 'ACTIVE' },
    });
    if (!enrolment) throw new ForbiddenException('Active enrolment is required');

    const attemptCount = await this.prisma.submission.count({
      where: { assessmentId, enrolmentId: enrolment.id },
    });
    if (assessment.maxAttempts !== null && attemptCount >= assessment.maxAttempts) {
      throw new ForbiddenException('Maximum attempts reached');
    }

    const previousAttempt = await this.prisma.submission.findFirst({
      where: { assessmentId, enrolmentId: enrolment.id },
      orderBy: { attemptNo: 'desc' },
    });
    const attemptNo = (previousAttempt?.attemptNo ?? 0) + 1;
    const submission = await this.prisma.submission.create({
      data: {
        assessmentId,
        enrolmentId: enrolment.id,
        attemptNo,
        status: SubmissionStatus.IN_PROGRESS,
      },
    });

    let pointsEarned = 0;
    let pointsPossible = 0;
    for (const question of assessment.questions) {
      const answer = dto.answers.find((item) => item.questionId === question.id);
      const option = answer?.optionId
        ? await this.prisma.answerOption.findUnique({ where: { id: answer.optionId } })
        : null;
      const isCorrect =
        question.type === 'SINGLE_CHOICE'
          ? Boolean(option?.isCorrect && option.questionId === question.id)
          : null;
      const points = isCorrect ? Number(question.points) : 0;
      pointsEarned += points;
      pointsPossible += Number(question.points);

      await this.prisma.answerSubmission.create({
        data: {
          submissionId: submission.id,
          questionId: question.id,
          textAnswer: answer?.textAnswer,
          optionId: answer?.optionId,
          isCorrect,
          pointsEarned: points,
        },
      });
    }

    const score = pointsPossible > 0 ? (pointsEarned / pointsPossible) * 100 : 0;
    const scoredSubmission = await this.prisma.submission.update({
      where: { id: submission.id },
      data: {
        status: SubmissionStatus.SCORED,
        score,
        submittedAt: new Date(),
        scoredAt: new Date(),
      },
    });

    if (assessment.competencyId) {
      await this.academic.evaluateMastery(
        enrolment.id,
        assessment.competencyId,
        submission.id,
        score,
      );
    }

    return {
      id: scoredSubmission.id,
      attemptNo,
      status: scoredSubmission.status,
      score,
      passingScore: Number(assessment.passingScore),
      passed: score >= Number(assessment.passingScore),
    };
  }
}
