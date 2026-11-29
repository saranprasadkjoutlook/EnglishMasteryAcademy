import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthController } from './auth/auth.controller.js';
import { CoursesModule } from './courses/courses.module.js';
import { DatabaseModule } from './database/database.module.js';
import { AcademicModule } from './academic/academic.module.js';
import { AssessmentsModule } from './assessments/assessments.module.js';
import { AiModule } from './ai/ai.module.js';
import { AdministrationModule } from './administration/administration.module.js';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PaymentsModule } from './payments/payments.module.js';
import { CommerceModule } from './commerce/commerce.module.js';
import { MediaModule } from './media/media.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { CertificatesModule } from './certificates/certificates.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 120 },
    ]),
    DatabaseModule,
    AuthModule,
    CoursesModule,
    AcademicModule,
    AssessmentsModule,
    AiModule,
    AdministrationModule,
    PaymentsModule,
    CommerceModule,
    MediaModule,
    NotificationsModule,
    CertificatesModule,
  ],
  controllers: [AppController, AuthController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
