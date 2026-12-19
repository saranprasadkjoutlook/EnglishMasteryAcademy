import { IsString, Matches, MinLength } from 'class-validator';

export class LocalLoginDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_-]+$/)
  loginName: string;

  @IsString()
  @MinLength(8)
  password: string;
}
