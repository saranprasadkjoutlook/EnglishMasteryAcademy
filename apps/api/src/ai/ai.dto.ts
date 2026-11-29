import { IsBoolean, IsIn, IsString, MaxLength } from 'class-validator';

export class CreateAiSessionDto {
  @IsIn(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

  @IsString()
  @MaxLength(200)
  objective: string;

  @IsBoolean()
  consentCaptured: boolean;
}

export class SendAiMessageDto {
  @IsString()
  @MaxLength(4000)
  message: string;
}
