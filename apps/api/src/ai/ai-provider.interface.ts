import { AiTutorContext, AiTutorResponse } from './ai.types.js';

export const AI_TUTOR_PROVIDER = 'AI_TUTOR_PROVIDER';

export interface AiTutorProvider {
  chat(context: AiTutorContext): Promise<AiTutorResponse>;
}
