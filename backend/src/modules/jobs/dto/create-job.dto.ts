import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  ApplicationField,
  Department,
  EmploymentType,
  RequirementImportance,
  RequirementType,
  SalaryPeriod,
  ScreeningQuestionType,
  WorkMode,
} from '../../../generated/prisma/enums.js';

// 3. Requirements (AI screening)
export class JobRequirementDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsEnum(RequirementType)
  type?: RequirementType;

  @IsOptional()
  @IsEnum(RequirementImportance)
  importance?: RequirementImportance;
}

// 4. Application: screening questions
export class JobScreeningQuestionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(300)
  question: string;

  @IsOptional()
  @IsEnum(ScreeningQuestionType)
  type?: ScreeningQuestionType;

  // only used when type = MULTIPLE_CHOICE
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  options?: string[];

  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

// 4. Application: candidate fields (a row = shown on the form)
export class JobCandidateFieldDto {
  @IsEnum(ApplicationField)
  field: ApplicationField;

  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

// 5. Interview plan: evaluation rubric
export class JobRubricCriterionDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  // percent, 1-100
  @IsInt()
  @Min(1)
  @Max(100)
  weight: number;
}

export class CreateJobDto {
  // 1. Basics
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  title: string;

  @IsOptional()
  @IsEnum(Department)
  department?: Department;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsEnum(WorkMode)
  workMode?: WorkMode;

  @IsOptional()
  @IsEnum(EmploymentType)
  employmentType?: EmploymentType;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  openings?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMin?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  salaryMax?: number;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  salaryCurrency?: string;

  @IsOptional()
  @IsEnum(SalaryPeriod)
  salaryPeriod?: SalaryPeriod;

  @IsOptional()
  @IsDateString()
  closingDate?: string;

  // 2. Description
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  aboutRole?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  responsibilities?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  lookingFor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10000)
  benefits?: string;

  // 3. Requirements
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  minExperienceYears?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => JobRequirementDto)
  requirements?: JobRequirementDto[];

  // 4. Application
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => JobScreeningQuestionDto)
  screeningQuestions?: JobScreeningQuestionDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4)
  @ValidateNested({ each: true })
  @Type(() => JobCandidateFieldDto)
  candidateFields?: JobCandidateFieldDto[];

  // 5. Interview plan
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  interviewDurationMinutes?: number;

  @IsOptional()
  @IsBoolean()
  liveCodingEnabled?: boolean;

  // hours before the interview, e.g. [24, 1]
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(720, { each: true })
  reminderHoursBefore?: number[];

  // Membership ids (not user ids) of interviewers in the job's organization
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique()
  @IsUUID('all', { each: true })
  interviewerMembershipIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(15)
  @ValidateNested({ each: true })
  @Type(() => JobRubricCriterionDto)
  rubric?: JobRubricCriterionDto[];
}
