import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { ApplyAnswerDto, ApplyDto } from './dto/applyDto.js';

type JobQuestion = {
  id: string;
  question: string;
  type: 'TEXT' | 'YES_NO' | 'MULTIPLE_CHOICE';
  options: string[];
  required: boolean;
};

@Injectable()
export class ApplyService {
  constructor(private readonly prisma: PrismaService) {}

  async apply(userId: string, slug: string, dto: ApplyDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { type: true },
    });
    if (!user) throw new UnauthorizedException('Account not found');
    if (user.type !== 'CANDIDATE') {
      throw new ForbiddenException('Only candidate accounts can apply to jobs');
    }

    const job = await this.prisma.job.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        OR: [{ closingDate: null }, { closingDate: { gt: new Date() } }],
      },
      select: {
        id: true,
        screeningQuestions: {
          orderBy: { sortOrder: 'asc' },
          select: {
            id: true,
            question: true,
            type: true,
            options: true,
            required: true,
          },
        },
      },
    });
    if (!job) {
      throw new NotFoundException('This job is not accepting applications');
    }

    const answers = this.validateAnswers(
      job.screeningQuestions,
      dto.answers ?? [],
    );

    // Resume must exist, belong to the caller, and not be deleted.
    // savedResume snapshots the storage key so the application keeps its
    // own copy even if the candidate later deletes/replaces the Resume row.
    let savedResumeKey: string | null = null;
    if (dto.resumeId) {
      const resume = await this.prisma.resume.findFirst({
        where: { id: dto.resumeId, userId, deletedAt: null },
        select: { storageKey: true },
      });
      if (!resume) {
        throw new BadRequestException('Resume not found. Please upload it again.');
      }
      savedResumeKey = resume.storageKey;
    }

    try {
      const application = await this.prisma.apply.create({
        data: {
          userId,
          jobId: job.id,
          ...(dto.resumeId ? { resumeId: dto.resumeId } : {}),
          savedResume: savedResumeKey,
          phone: dto.phone,
          location: dto.location,
          experience: dto.experience,
          noticePeriod: dto.noticePeriod,
          answers: { create: answers },
        },
        select: { id: true, createdAt: true },
      });

      return { message: 'Application submitted', application };
    } catch (error) {
      // Unique (userId, jobId): the candidate already applied to this job
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('You have already applied to this job');
      }
      throw error;
    }
  }

  private validateAnswers(
    questions: JobQuestion[],
    submitted: ApplyAnswerDto[],
  ) {
    const questionIds = new Set(questions.map((q) => q.id));
    const given = new Map<string, string>();

    for (const item of submitted) {
      if (!questionIds.has(item.questionId)) {
        throw new BadRequestException(
          'An answer refers to a question that does not belong to this job',
        );
      }
      if (given.has(item.questionId)) {
        throw new BadRequestException(
          'Each question can only be answered once',
        );
      }
      given.set(item.questionId, item.answer.trim());
    }

    const errors: string[] = [];
    const rows: { questionId: string; question: string; answer: string }[] = [];

    for (const q of questions) {
      const raw = given.get(q.id) ?? '';

      if (!raw) {
        if (q.required) errors.push(`Answer required: "${q.question}"`);
        continue;
      }

      let answer = raw;

      if (q.type === 'YES_NO') {
        answer = raw.toLowerCase();
        if (answer !== 'yes' && answer !== 'no') {
          errors.push(`Answer "${q.question}" with yes or no`);
          continue;
        }
      } else if (q.type === 'MULTIPLE_CHOICE' && !q.options.includes(raw)) {
        errors.push(`Choose one of the listed options for "${q.question}"`);
        continue;
      }

      rows.push({ questionId: q.id, question: q.question, answer });
    }

    if (errors.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        message: errors,
        error: 'Bad Request',
      });
    }

    return rows;
  }
}
