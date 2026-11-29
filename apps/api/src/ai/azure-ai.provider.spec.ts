import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import { AzureAiProvider } from './azure-ai.provider.js';

describe('AzureAiProvider', () => {
  it('fails explicitly when Azure AI configuration is absent', async () => {
    const provider = new AzureAiProvider(
      new ConfigService({}),
    );

    await expect(
      provider.chat({
        cefrLevel: 'B1',
        objective: 'Practise introductions',
        userMessage: 'Hello',
        recentMessages: [],
        weaknessAreas: [],
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
