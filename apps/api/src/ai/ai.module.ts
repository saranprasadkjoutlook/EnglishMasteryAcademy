import { Module } from '@nestjs/common';
import { AI_TUTOR_PROVIDER } from './ai-provider.interface.js';
import { AiTutorController } from './ai-tutor.controller.js';
import { AiTutorService } from './ai-tutor.service.js';
import { AzureAiProvider } from './azure-ai.provider.js';

@Module({
  controllers: [AiTutorController],
  providers: [
    AzureAiProvider,
    AiTutorService,
    {
      provide: AI_TUTOR_PROVIDER,
      useExisting: AzureAiProvider,
    },
  ],
  exports: [AiTutorService],
})
export class AiModule {}
