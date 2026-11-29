import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { AiMessageRole, AiSessionStatus, CefrCode } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../database/prisma.service.js';
import { AI_TUTOR_PROVIDER } from './ai-provider.interface.js';
import type { AiTutorProvider } from './ai-provider.interface.js';
import { AiTutorContext } from './ai.types.js';
import { CreateAiSessionDto } from './ai.dto.js';

@Injectable()
export class AiTutorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    @Inject(AI_TUTOR_PROVIDER) private readonly provider: AiTutorProvider,
  ) {}

  async createSession(userId: string, dto: CreateAiSessionDto) {
    if (!dto.consentCaptured) {
      throw new BadRequestException('Tutoring consent must be captured');
    }
    return this.prisma.aiTutorSession.create({
      data: {
        userId,
        cefrLevelCode: dto.cefrLevel as CefrCode,
        objective: dto.objective,
        consentCaptured: true,
      },
    });
  }

  async sendMessage(userId: string, sessionId: string, message: string) {
    const session = await this.prisma.aiTutorSession.findFirst({
      where: { id: sessionId, userId, status: AiSessionStatus.ACTIVE },
    });
    if (!session) throw new NotFoundException('Active AI tutor session not found');

    const dailyLimit = this.config.get<number>('AI_DAILY_MESSAGE_LIMIT', 30);
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentUserMessages = await this.prisma.aiConversationMessage.count({
      where: {
        sessionId,
        role: AiMessageRole.USER,
        createdAt: { gte: since },
      },
    });
    if (recentUserMessages >= dailyLimit) {
      throw new HttpException(
        'Daily AI tutor message limit reached',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const recent = await this.prisma.aiConversationMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      take: 12,
    });
    const weaknesses = await this.prisma.studentCompetency.findMany({
      where: {
        enrolment: { userId },
        status: { not: 'MASTERED' },
      },
      include: { competency: true },
      take: 5,
      orderBy: { updatedAt: 'desc' },
    });

    const context: AiTutorContext = {
      cefrLevel: session.cefrLevelCode,
      objective: session.objective,
      userMessage: message,
      recentMessages: recent.reverse().filter((entry) =>
        entry.role === AiMessageRole.USER || entry.role === AiMessageRole.ASSISTANT,
      ).map((entry) => ({
        role: entry.role === AiMessageRole.USER ? 'user' : 'assistant',
        content: entry.content,
      })),
      weaknessAreas: weaknesses.map((entry) => entry.competency.title),
    };

    await this.prisma.aiConversationMessage.create({
      data: {
        sessionId,
        role: AiMessageRole.USER,
        content: message,
        provider: 'client',
      },
    });

    const response = await this.provider.chat(context);
    const assistantMessage = await this.prisma.aiConversationMessage.create({
      data: {
        sessionId,
        role: AiMessageRole.ASSISTANT,
        content: response.content,
        tokenCount: response.tokenCount,
        provider: response.provider,
        model: response.model,
      },
    });

    return {
      id: assistantMessage.id,
      content: response.content,
      provider: response.provider,
      model: response.model,
    };
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.aiTutorSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        feedback: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!session) throw new NotFoundException('AI tutor session not found');
    return session;
  }

  async generateSessionFeedback(userId: string, sessionId: string) {
    const session = await this.prisma.aiTutorSession.findFirst({
      where: { id: sessionId, userId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!session) throw new NotFoundException('AI tutor session not found');

    const userMessages = session.messages.filter(
      (message) => message.role === AiMessageRole.USER,
    );
    const content = {
      summary: `${userMessages.length} practice turn(s) completed.`,
      cefrLevel: session.cefrLevelCode,
      objective: session.objective,
      recommendations: await this.getRecommendations(userId),
      review: 'Review provider-generated feedback in the latest tutor responses.',
    };
    const feedback = await this.prisma.aiFeedback.create({
      data: { sessionId, type: 'SESSION_SUMMARY', content },
    });
    await this.prisma.aiTutorSession.update({
      where: { id: sessionId },
      data: { status: AiSessionStatus.CLOSED, closedAt: new Date() },
    });
    return feedback;
  }

  async getRecommendations(userId: string) {
    const weaknesses = await this.prisma.studentCompetency.findMany({
      where: {
        enrolment: { userId },
        status: { not: 'MASTERED' },
      },
      include: { competency: true },
      take: 5,
      orderBy: { evidenceCount: 'asc' },
    });
    return weaknesses.map((entry) => ({
      competency: entry.competency.title,
      type: entry.competency.type,
      recommendation:
        entry.status === 'DEVELOPING'
          ? 'Complete a guided practice activity and review constructive feedback.'
          : 'Complete two additional evidence tasks to confirm mastery.',
    }));
  }
}
