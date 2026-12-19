import { Module } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { RolesGuard } from './roles.guard.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

@Module({
  controllers: [AuthController],
  providers: [JwtAuthGuard, RolesGuard, AuthService],
  exports: [AuthService, JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
