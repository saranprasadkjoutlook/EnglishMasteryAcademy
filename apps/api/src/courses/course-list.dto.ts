import { IsOptional, IsPositive, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CourseListDto {
  @IsOptional()
  @IsString()
  cefr?: string;

  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsPositive()
  limit = 12;
}
