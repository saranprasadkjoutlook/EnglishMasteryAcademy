import { IsArray, IsOptional, IsString, IsUUID } from 'class-validator';

export class SubmissionAnswerDto {
  @IsUUID()
  questionId: string;

  @IsOptional()
  @IsUUID()
  optionId?: string;

  @IsOptional()
  @IsString()
  textAnswer?: string;
}

export class CreateSubmissionDto {
  @IsUUID()
  enrolmentId: string;

  @IsArray()
  answers: SubmissionAnswerDto[];
}
