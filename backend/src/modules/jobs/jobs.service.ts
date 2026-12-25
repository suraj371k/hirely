import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateJobDto } from './dto/create-job.dto.js';
import { UpdateJobDto } from './dto/update-job.dto.js';
import { ListJobsQueryDto } from './dto/list-jobs-query.dto.js';
import { PublicJobsQueryDto } from './dto/public-jobs-query.dto.js';

const MAX_SLUG_ATTEMPTS = 5;
const DEFAULT_PAGE_SIZE = 20;

const jobInclude = {
  requirements: { orderBy: { sortOrder: 'asc' } },
  screeningQuestions: { orderBy: { sortOrder: 'asc' } },
  candidateFields: true,
  rubric: { orderBy: { sortOrder: 'asc' } },
  interviewers: {
    include: {
      membership: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  },
} satisfies Prisma.JobInclude;

type JobWithRelations = Prisma.JobGetPayload<{ include: typeof jobInclude }>;

type SectionKey =
  | 'basics'
  | 'description'
  | 'requirements'
  | 'application'
  | 'interviewPlan';

type Readiness = {
  ready: boolean;
  readySections: number;
  totalSections: number;
  sections: Record<SectionKey, { ready: boolean; missing: string[] }>;
};

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  // ───────────── helpers ─────────────

  // The caller's organization (same "first membership" rule as OrganizationService.getMine)
  private async getMembership(userId: string, requireWrite: boolean) {
    const membership = await this.prisma.membership.findFirst({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) {
      throw new ForbiddenException('You must belong to an organization');
    }
    if (requireWrite && membership.role === 'INTERVIEWER') {
      throw new ForbiddenException(
        'Only organization owners and admins can manage jobs',
      );
    }
    return membership;
  }

  private async findOwnedJob(
    db: Prisma.TransactionClient,
    id: string,
    organizationId: string,
  ) {
    const job = await db.job.findFirst({
      where: { id, organizationId },
      include: jobInclude,
    });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  private slugify(title: string) {
    const slug = title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50)
      .replace(/-+$/g, '');
    return slug || 'job';
  }

  private clean(value: string | null | undefined) {
    if (value === undefined || value === null) return value;
    return value.trim() || null;
  }

  private assertSalaryRange(min?: number | null, max?: number | null) {
    if (min != null && max != null && min > max) {
      throw new BadRequestException(
        'Minimum salary cannot be greater than maximum salary',
      );
    }
  }

  private assertRubric(rubric?: { weight: number }[]) {
    if (!rubric) return;
    const total = rubric.reduce((sum, c) => sum + c.weight, 0);
    if (total > 100) {
      throw new BadRequestException('Rubric weights cannot exceed 100%');
    }
  }

  // Only the scalar columns the person actually sent
  private scalarData(dto: UpdateJobDto) {
    const data: Prisma.JobUncheckedUpdateInput = {};

    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.department !== undefined) data.department = dto.department;
    if (dto.location !== undefined) data.location = this.clean(dto.location);
    if (dto.workMode !== undefined) data.workMode = dto.workMode;
    if (dto.employmentType !== undefined) data.employmentType = dto.employmentType;
    if (dto.openings != null) data.openings = dto.openings;
    if (dto.salaryMin !== undefined) data.salaryMin = dto.salaryMin;
    if (dto.salaryMax !== undefined) data.salaryMax = dto.salaryMax;
    if (dto.salaryCurrency != null) data.salaryCurrency = dto.salaryCurrency.trim();
    if (dto.salaryPeriod != null) data.salaryPeriod = dto.salaryPeriod;
    if (dto.closingDate !== undefined) {
      data.closingDate = dto.closingDate ? new Date(dto.closingDate) : null;
    }

    if (dto.aboutRole !== undefined) data.aboutRole = this.clean(dto.aboutRole);
    if (dto.responsibilities !== undefined)
      data.responsibilities = this.clean(dto.responsibilities);
    if (dto.lookingFor !== undefined) data.lookingFor = this.clean(dto.lookingFor);
    if (dto.benefits !== undefined) data.benefits = this.clean(dto.benefits);

    if (dto.minExperienceYears !== undefined)
      data.minExperienceYears = dto.minExperienceYears;

    if (dto.interviewDurationMinutes !== undefined)
      data.interviewDurationMinutes = dto.interviewDurationMinutes;
    if (dto.liveCodingEnabled != null)
      data.liveCodingEnabled = dto.liveCodingEnabled;
    if (dto.reminderHoursBefore != null)
      data.reminderHoursBefore = [...dto.reminderHoursBefore].sort((a, b) => b - a);

    return data;
  }

  // Replace each child list that was sent; leave the others alone
  private async replaceChildren(
    tx: Prisma.TransactionClient,
    jobId: string,
    organizationId: string,
    dto: UpdateJobDto,
  ) {
    if (dto.requirements) {
      await tx.jobRequirement.deleteMany({ where: { jobId } });
      await tx.jobRequirement.createMany({
        data: dto.requirements.map((r, i) => ({
          jobId,
          name: r.name.trim(),
          type: r.type,
          importance: r.importance,
          sortOrder: i,
        })),
      });
    }

    if (dto.screeningQuestions) {
      const questions = dto.screeningQuestions.map((q, i) => {
        const type = q.type ?? 'TEXT';
        const options =
          type === 'MULTIPLE_CHOICE'
            ? (q.options ?? []).map((o) => o.trim()).filter(Boolean)
            : [];
        if (type === 'MULTIPLE_CHOICE' && options.length < 2) {
          throw new BadRequestException(
            `Screening question ${i + 1}: multiple choice needs at least 2 options`,
          );
        }
        return {
          jobId,
          question: q.question.trim(),
          type,
          options,
          required: q.required ?? false,
          sortOrder: i,
        };
      });
      await tx.jobScreeningQuestion.deleteMany({ where: { jobId } });
      await tx.jobScreeningQuestion.createMany({ data: questions });
    }

    if (dto.candidateFields) {
      const fields = dto.candidateFields.map((f) => f.field);
      if (new Set(fields).size !== fields.length) {
        throw new BadRequestException('Duplicate candidate fields');
      }
      await tx.jobCandidateField.deleteMany({ where: { jobId } });
      await tx.jobCandidateField.createMany({
        data: dto.candidateFields.map((f) => ({
          jobId,
          field: f.field,
          required: f.required ?? false,
        })),
      });
    }

    if (dto.rubric) {
      await tx.jobRubricCriterion.deleteMany({ where: { jobId } });
      await tx.jobRubricCriterion.createMany({
        data: dto.rubric.map((c, i) => ({
          jobId,
          name: c.name.trim(),
          description: this.clean(c.description) ?? null,
          weight: c.weight,
          sortOrder: i,
        })),
      });
    }

    if (dto.interviewerMembershipIds) {
      const ids = [...new Set(dto.interviewerMembershipIds)];
      const valid = await tx.membership.count({
        where: { id: { in: ids }, organizationId },
      });
      if (valid !== ids.length) {
        throw new BadRequestException(
          'Every interviewer must be a member of your organization',
        );
      }
      await tx.jobInterviewer.deleteMany({ where: { jobId } });
      await tx.jobInterviewer.createMany({
        data: ids.map((membershipId) => ({ jobId, membershipId })),
      });
    }
  }

  // Shape for the API: flatten interviewers, attach publish-readiness
  private present(job: JobWithRelations) {
    const { interviewers, ...rest } = job;
    return {
      ...rest,
      interviewers: interviewers.map((i) => ({
        membershipId: i.membershipId,
        role: i.membership.role,
        userId: i.membership.user.id,
        name: i.membership.user.name,
        email: i.membership.user.email,
        avatarUrl: i.membership.user.avatarUrl,
      })),
      readiness: this.getReadiness(job),
    };
  }

  // Drives the "5 of 5 sections ready" banner and gates publishing
  private getReadiness(job: JobWithRelations): Readiness {
    const filled = (v: string | null) => !!v && v.trim().length > 0;
    const missing = (checks: [boolean, string][]) =>
      checks.filter(([ok]) => !ok).map(([, label]) => label);

    const rubricTotal = job.rubric.reduce((s, c) => s + c.weight, 0);

    const sections: Readiness['sections'] = {
      basics: { ready: false, missing: missing([
        [filled(job.title), 'Job title'],
        [!!job.department, 'Department'],
        [filled(job.location), 'Location'],
        [!!job.workMode, 'Work mode'],
        [!!job.employmentType, 'Employment type'],
        [job.openings >= 1, 'Openings'],
      ]) },
      description: { ready: false, missing: missing([
        [filled(job.aboutRole), 'About the role'],
      ]) },
      requirements: { ready: false, missing: missing([
        [job.requirements.length >= 1, 'At least one requirement'],
      ]) },
      application: { ready: false, missing: missing([
        [job.candidateFields.length >= 1, 'At least one candidate field'],
      ]) },
      interviewPlan: { ready: false, missing: missing([
        [!!job.interviewDurationMinutes, 'Interview duration'],
        [job.interviewers.length >= 1, 'At least one interviewer'],
        [job.rubric.length >= 1, 'Evaluation rubric'],
        [job.rubric.length === 0 || rubricTotal === 100, 'Rubric weights must total 100%'],
      ]) },
    };

    for (const key of Object.keys(sections) as SectionKey[]) {
      sections[key].ready = sections[key].missing.length === 0;
    }

    const readySections = Object.values(sections).filter((s) => s.ready).length;
    return {
      ready: readySections === 5,
      readySections,
      totalSections: 5,
      sections,
    };
  }

  private assertReadyToPublish(job: JobWithRelations) {
    const readiness = this.getReadiness(job);
    if (!readiness.ready) {
      throw new BadRequestException({
        message: 'Job is not ready to publish',
        readiness,
      });
    }
    if (job.closingDate && job.closingDate.getTime() <= Date.now()) {
      throw new BadRequestException('Closing date must be in the future');
    }
    if (
      job.salaryMin != null &&
      job.salaryMax != null &&
      job.salaryMin > job.salaryMax
    ) {
      throw new BadRequestException(
        'Minimum salary cannot be greater than maximum salary',
      );
    }
  }

  // ───────────── CRUD ─────────────

  async create(userId: string, dto: CreateJobDto) {
    const membership = await this.getMembership(userId, true);
    this.assertSalaryRange(dto.salaryMin, dto.salaryMax);
    this.assertRubric(dto.rubric);

    const jobId = await this.prisma.$transaction(async (tx) => {
      const job = await tx.job.create({
        data: {
          organizationId: membership.organizationId,
          createdById: userId,
          title: dto.title.trim(),
          ...this.scalarData({ ...dto, title: undefined }),
        } as Prisma.JobUncheckedCreateInput,
      });
      await this.replaceChildren(tx, job.id, membership.organizationId, dto);
      return job.id;
    }, { maxWait: 10_000, timeout: 30_000 });

    return { job: await this.getOne(userId, jobId).then((r) => r.job) };
  }

  async list(userId: string, query: ListJobsQueryDto) {
    const membership = await this.getMembership(userId, false);
    const page = query.page ?? 1;
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;
    const search = query.search?.trim();

    const where: Prisma.JobWhereInput = {
      organizationId: membership.organizationId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.department ? { department: query.department } : {}),
      ...(query.location?.trim()
        ? { location: { contains: query.location.trim(), mode: 'insensitive' } }
        : {}),
      ...(query.ownerId ? { createdById: query.ownerId } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { location: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: { _count: { select: { requirements: true, interviewers: true } } },
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getOne(userId: string, id: string) {
    const membership = await this.getMembership(userId, false);
    const job = await this.findOwnedJob(this.prisma, id, membership.organizationId);
    return { job: this.present(job) };
  }

  async update(userId: string, id: string, dto: UpdateJobDto) {
    const membership = await this.getMembership(userId, true);

    await this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedJob(tx, id, membership.organizationId);
      if (existing.status === 'CLOSED') {
        throw new ConflictException('Closed jobs cannot be edited');
      }

      this.assertSalaryRange(
        dto.salaryMin !== undefined ? dto.salaryMin : existing.salaryMin,
        dto.salaryMax !== undefined ? dto.salaryMax : existing.salaryMax,
      );
      this.assertRubric(dto.rubric);

      await tx.job.update({ where: { id }, data: this.scalarData(dto) });
      await this.replaceChildren(tx, id, membership.organizationId, dto);

      // A live job must stay publishable after every edit
      if (existing.status === 'PUBLISHED') {
        this.assertReadyToPublish(
          await this.findOwnedJob(tx, id, membership.organizationId),
        );
      }
      // Many sequential queries over a high-latency DB can exceed Prisma's
      // default 5s interactive-transaction timeout (P2028); allow for a
      // cold DB wake-up plus the child-list replacements above.
    }, { maxWait: 10_000, timeout: 30_000 });

    return this.getOne(userId, id);
  }

  async remove(userId: string, id: string) {
    const membership = await this.getMembership(userId, true);
    const job = await this.findOwnedJob(
      this.prisma,
      id,
      membership.organizationId,
    );
    if (job.status === 'PUBLISHED') {
      throw new ConflictException('Close the job before deleting it');
    }
    await this.prisma.job.delete({ where: { id } });
    return { success: true };
  }

  // ───────────── lifecycle ─────────────

  async publish(userId: string, id: string) {
    const membership = await this.getMembership(userId, true);
    const job = await this.findOwnedJob(
      this.prisma,
      id,
      membership.organizationId,
    );

    if (job.status === 'PUBLISHED') {
      throw new ConflictException('Job is already published');
    }
    if (job.status === 'CLOSED') {
      throw new ConflictException('Closed jobs cannot be published again');
    }
    this.assertReadyToPublish(job);

    const base = this.slugify(job.title);

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      const slug =
        job.slug ?? (attempt === 0 ? base : `${base}-${randomBytes(2).toString('hex')}`);
      try {
        await this.prisma.job.update({
          where: { id },
          data: { status: 'PUBLISHED', slug, publishedAt: new Date() },
        });
        return this.getOne(userId, id);
      } catch (error) {
        const slugTaken =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002';
        if (!slugTaken || job.slug) throw error;
      }
    }

    throw new ConflictException('Could not generate a unique job link');
  }

  async close(userId: string, id: string) {
    const membership = await this.getMembership(userId, true);
    const job = await this.findOwnedJob(
      this.prisma,
      id,
      membership.organizationId,
    );
    if (job.status !== 'PUBLISHED') {
      throw new ConflictException('Only published jobs can be closed');
    }
    await this.prisma.job.update({
      where: { id },
      data: { status: 'CLOSED', closedAt: new Date() },
    });
    return this.getOne(userId, id);
  }

  // ───────────── public (candidates, no auth) ─────────────
  // Explicit allowlists only: never expose rubric, interviewers,
  // createdById, readiness, or org internals to the public board.

  private async publicOpenWhere(
    query: PublicJobsQueryDto,
  ): Promise<Prisma.JobWhereInput> {
    const search = query.search?.trim();
    const location = query.location?.trim();

    return {
      // Candidates only ever see live jobs that have not passed closing date
      status: 'PUBLISHED',
      OR: [{ closingDate: null }, { closingDate: { gt: new Date() } }],
      ...(query.organizationId ? { organizationId: query.organizationId } : {}),
      ...(query.department ? { department: query.department } : {}),
      ...(query.workMode ? { workMode: query.workMode } : {}),
      ...(query.employmentType ? { employmentType: query.employmentType } : {}),
      ...(location
        ? { location: { contains: location, mode: 'insensitive' as const } }
        : {}),
      ...(search
        ? {
            AND: [
              {
                OR: [
                  { title: { contains: search, mode: 'insensitive' as const } },
                  { location: { contains: search, mode: 'insensitive' as const } },
                  {
                    organization: {
                      name: { contains: search, mode: 'insensitive' as const },
                    },
                  },
                ],
              },
            ],
          }
        : {}),
    };
  }

  async publicList(query: PublicJobsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;
    const where = await this.publicOpenWhere(query);

    const [items, total] = await Promise.all([
      this.prisma.job.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          slug: true,
          title: true,
          department: true,
          location: true,
          workMode: true,
          employmentType: true,
          openings: true,
          salaryMin: true,
          salaryMax: true,
          salaryCurrency: true,
          salaryPeriod: true,
          closingDate: true,
          minExperienceYears: true,
          publishedAt: true,
          organization: { select: { name: true, slug: true, logoUrl: true } },
          requirements: {
            orderBy: { sortOrder: 'asc' },
            select: { name: true },
          },
        },
      }),
      this.prisma.job.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async publicBySlug(slug: string) {
    const job = await this.prisma.job.findFirst({
      where: {
        slug,
        status: 'PUBLISHED',
        OR: [{ closingDate: null }, { closingDate: { gt: new Date() } }],
      },
      select: {
        id: true,
        slug: true,
        title: true,
        department: true,
        location: true,
        workMode: true,
        employmentType: true,
        openings: true,
        salaryMin: true,
        salaryMax: true,
        salaryCurrency: true,
        salaryPeriod: true,
        closingDate: true,
        aboutRole: true,
        responsibilities: true,
        lookingFor: true,
        benefits: true,
        minExperienceYears: true,
        publishedAt: true,
        organization: { select: { name: true, slug: true, logoUrl: true } },
        requirements: {
          orderBy: { sortOrder: 'asc' },
          select: { name: true, type: true, importance: true },
        },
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
        candidateFields: {
          select: { field: true, required: true },
        },
      },
    });

    if (!job) throw new NotFoundException('Job not found');

    return { job };
  }

  async publicFacets() {
    const where: Prisma.JobWhereInput = {
      status: 'PUBLISHED',
      OR: [{ closingDate: null }, { closingDate: { gt: new Date() } }],
    };

    const [departmentRows, locationRows, workModeRows, employmentRows, orgRows] =
      await Promise.all([
        this.prisma.job.groupBy({
          by: ['department'],
          where,
          _count: { _all: true },
        }),
        this.prisma.job.groupBy({
          by: ['location'],
          where,
          _count: { _all: true },
        }),
        this.prisma.job.groupBy({
          by: ['workMode'],
          where,
          _count: { _all: true },
        }),
        this.prisma.job.groupBy({
          by: ['employmentType'],
          where,
          _count: { _all: true },
        }),
        this.prisma.job.groupBy({
          by: ['organizationId'],
          where,
          _count: { _all: true },
        }),
      ]);

    const orgIds = orgRows.map((r) => r.organizationId);
    const orgs = orgIds.length
      ? await this.prisma.organization.findMany({
          where: { id: { in: orgIds } },
          select: { id: true, name: true, slug: true, logoUrl: true },
        })
      : [];

    const countByOrg = new Map(
      orgRows.map((r) => [r.organizationId, r._count._all]),
    );

    return {
      departments: departmentRows
        .filter((r) => r.department != null)
        .map((r) => ({
          value: r.department,
          count: r._count._all,
        })),
      locations: locationRows
        .filter((r) => r.location != null && r.location.trim() !== '')
        .map((r) => ({ value: r.location as string, count: r._count._all }))
        .sort((a, b) => a.value.localeCompare(b.value)),
      workModes: workModeRows
        .filter((r) => r.workMode != null)
        .map((r) => ({ value: r.workMode, count: r._count._all })),
      employmentTypes: employmentRows
        .filter((r) => r.employmentType != null)
        .map((r) => ({
          value: r.employmentType,
          count: r._count._all,
        })),
      organizations: orgs.map((org) => ({
        ...org,
        count: countByOrg.get(org.id) ?? 0,
      })),
    };
  }
}
