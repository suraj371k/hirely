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
import { CreateOrganizationDto } from './dto/create-organization.dto.js';

const MAX_SLUG_ATTEMPTS = 5;

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  private slugify(name: string) {
    const slug = name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/g, '');

    return slug || 'org';
  }

  // First try the plain slug ("acme-corp"); on collision add a short random suffix
  private candidateSlug(base: string, attempt: number) {
    return attempt === 0 ? base : `${base}-${randomBytes(2).toString('hex')}`;
  }

  async getMine(userId: string) {
    const membership = await this.prisma.membership.findFirst({
      where: { userId },
      include: { organization: true },
      orderBy: { createdAt: 'asc' },
    });

    return {
      organization: membership
        ? { ...membership.organization, role: membership.role }
        : null,
    };
  }

  async create(userId: string, dto: CreateOrganizationDto) {
    const name = typeof dto?.name === 'string' ? dto.name.trim() : '';
    if (name.length < 2 || name.length > 80) {
      throw new BadRequestException(
        'Organization name must be between 2 and 80 characters',
      );
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    if (user.type !== 'COMPANY') {
      throw new ForbiddenException(
        'Only employer accounts can create an organization',
      );
    }

    // One organization per admin for now
    const existing = await this.prisma.membership.findFirst({
      where: { userId },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('You already have an organization');
    }

    const base = this.slugify(name);

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      try {
        const organization = await this.prisma.organization.create({
          data: {
            name,
            slug: this.candidateSlug(base, attempt),
            members: { create: { userId, role: 'OWNER' } },
          },
        });
        return { organization: { ...organization, role: 'OWNER' as const } };
      } catch (error) {
        const slugTaken =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002';
        if (!slugTaken) throw error;
      }
    }

    throw new ConflictException('Could not generate a unique organization URL');
  }

  // Everyone in the caller's organization. Used to pick interviewers for a job,
  // which are referenced by membershipId (not userId).
  async getMembers(userId: string) {
    const mine = await this.prisma.membership.findFirst({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: { organizationId: true },
    });
    if (!mine) {
      throw new ForbiddenException('You must belong to an organization');
    }

    const memberships = await this.prisma.membership.findMany({
      where: { organizationId: mine.organizationId },
      include: {
        user: { select: { id: true, name: true, email: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      members: memberships.map((m) => ({
        membershipId: m.id,
        userId: m.user.id,
        name: m.user.name,
        email: m.user.email,
        avatarUrl: m.user.avatarUrl,
        role: m.role,
      })),
    };
  }}
