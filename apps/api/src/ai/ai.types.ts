export interface AiTutorContext {
  cefrLevel: string;
  objective: string;
  userMessage: string;
  recentMessages: Array<{ role: 'user' | 'assistant'; content: string }>;
  weaknessAreas: string[];
}

export interface AiTutorResponse {
  content: string;
  provider: string;
  model: string;
  tokenCount?: number;
}
