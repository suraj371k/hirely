import { PartialType } from '@nestjs/mapped-types';
import { CreateJobDto } from './create-job.dto.js';

// Every field optional. For the nested lists (requirements, screeningQuestions,
// candidateFields, rubric, interviewerMembershipIds): when a list is sent it
// REPLACES the stored list; when omitted it is left untouched.
export class UpdateJobDto extends PartialType(CreateJobDto) {}
