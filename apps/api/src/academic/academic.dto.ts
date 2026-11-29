import { IsArray, IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateModuleDto {
  @IsUUID()
  courseId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  @Min(1)
  sortOrder: number;
}

export class CreateLessonDto {
  @IsUUID()
  moduleId: string;

  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  objectives: string[];

  @IsInt()
  @Min(1)
  sortOrder: number;
}

export class UpdateProgressDto {
  @IsInt()
  @Min(0)
  percent: number;
}
