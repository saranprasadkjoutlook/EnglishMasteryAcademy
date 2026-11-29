import { Injectable, NotFoundException } from '@nestjs/common';
import { CertificateStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class CertificatesService {
  constructor(private readonly prisma: PrismaService) {}

  listMine(userId: string) {
    return this.prisma.certificate.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { issuedAt: 'desc' },
    });
  }

  async verify(certificateId: string) {
    const certificate = await this.prisma.certificate.findUnique({
      where: { id: certificateId },
      include: { course: { select: { title: true } } },
    });
    if (!certificate) throw new NotFoundException('Certificate not found');
    return {
      certificateNo: certificate.certificateNo,
      courseTitle: certificate.course.title,
      status: certificate.status,
      issuedAt: certificate.issuedAt,
      valid:
        certificate.status === CertificateStatus.ISSUED &&
        (!certificate.expiresAt || certificate.expiresAt > new Date()),
    };
  }
}
