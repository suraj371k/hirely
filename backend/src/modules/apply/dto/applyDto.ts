import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Experience, NoticePeriod } from '../../../generated/prisma/client.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ApplyAnswerDto {
  @IsUUID()
  questionId: string;

  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  answer: string;
}

export class ApplyDto {
  // Resume uploaded earlier via POST /resumes/upload (must belong to caller)
  @IsOptional()
  @IsUUID()
  resumeId?: string;

  @Transform(trim)
  @IsString()
  @Length(5, 20)
  phone: string;

  @Transform(trim)
  @IsString()
  @Length(2, 120)
  location: string;

  @IsEnum(Experience)
  experience: Experience;

  @IsEnum(NoticePeriod)
  noticePeriod: NoticePeriod;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ApplyAnswerDto)
  answers?: ApplyAnswerDto[];
}
