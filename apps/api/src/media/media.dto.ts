import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateMediaUploadDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsIn([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/wav',
    'video/mp4',
  ])
  contentType: string;

  @IsInt()
  @Min(1)
  @Max(100 * 1024 * 1024)
  sizeBytes: number;

  @IsOptional()
  @IsBoolean()
  consentCaptured?: boolean;
}
