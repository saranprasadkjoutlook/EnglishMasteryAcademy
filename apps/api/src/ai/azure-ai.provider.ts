import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiTutorProvider } from './ai-provider.interface.js';
import { AiTutorContext, AiTutorResponse } from './ai.types.js';

@Injectable()
export class AzureAiProvider implements AiTutorProvider {
  constructor(private readonly config: ConfigService) {}

  async chat(context: AiTutorContext): Promise<AiTutorResponse> {
    const endpoint = this.config.get<string>('AZURE_AI_ENDPOINT');
    const deployment = this.config.get<string>('AZURE_AI_CHAT_DEPLOYMENT');
    const apiKey = this.config.get<string>('AZURE_AI_API_KEY');
    if (!endpoint || !deployment || !apiKey) {
      throw new ServiceUnavailableException(
        'Azure AI conversation is not configured',
      );
    }

    const systemPrompt =
      `You are Mastery Academy's constructive English tutor. ` +
      `Adapt language to CEFR ${context.cefrLevel}. Objective: ${context.objective}. ` +
      `Address weaknesses: ${context.weaknessAreas.join(', ') || 'not identified yet'}. ` +
      `Correct mistakes respectfully, explain why, and suggest natural alternatives. ` +
      `Keep the learner safe and avoid collecting unnecessary personal information.`;
    const url = `${endpoint.replace(/\/$/, '')}/openai/deployments/${encodeURIComponent(deployment)}/chat/completions?api-version=${encodeURIComponent(this.config.get<string>('AZURE_AI_API_VERSION', '2024-10-21'))}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          ...context.recentMessages.map((message) => ({
            role: message.role,
            content: message.content,
          })),
          { role: 'user', content: context.userMessage },
        ],
        temperature: 0.5,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new BadGatewayException('The AI conversation provider returned an error');
    }
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      model?: string;
      usage?: { total_tokens?: number };
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      throw new BadGatewayException('The AI provider returned an empty response');
    }

    return {
      content,
      provider: 'azure-openai',
      model: payload.model ?? deployment,
      tokenCount: payload.usage?.total_tokens,
    };
  }
}
