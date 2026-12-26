import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { v2 as CloudinaryType } from 'cloudinary';

// Structural subset of Multer's File (memory storage). Declared locally
// because @types/multer's global augmentation is excluded by tsconfig
// "types", and its named exports don't include a File type.
export interface ResumeUploadFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import { CLOUDINARY } from '../../config/cloudinary.config.js';

export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

@Injectable()
export class ResumeService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CLOUDINARY) private readonly cloudinary: typeof CloudinaryType,
  ) {}

  async upload(userId: string, file: ResumeUploadFile) {
    if (!file) {
      throw new BadRequestException('No resume file was uploaded');
    }
    if (file.size > MAX_RESUME_BYTES) {
      throw new BadRequestException(
        `Resume is too large. Maximum size is ${MAX_RESUME_BYTES / (1024 * 1024)} MB`,
      );
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Resume must be a PDF or DOCX file');
    }

    const uploaded = await this.uploadToCloudinary(userId, file);

    const resume = await this.prisma.$transaction(async (tx) => {
      const existingCount = await tx.resume.count({
        where: { userId, deletedAt: null },
      });

      return tx.resume.create({
        data: {
          userId,
          fileName: file.originalname,
          storageKey: uploaded.publicId,
          mimeType: file.mimetype,
          sizeBytes: file.size,
          isDefault: existingCount === 0,
        },
        select: {
          id: true,
          fileName: true,
          mimeType: true,
          sizeBytes: true,
          isDefault: true,
          createdAt: true,
        },
      });
    });

    return { resume };
  }

  async listMine(userId: string) {
    const resumes = await this.prisma.resume.findMany({
      where: { userId, deletedAt: null },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        isDefault: true,
        createdAt: true,
      },
    });
    return { resumes };
  }

  async removeMine(userId: string, resumeId: string) {
    const resume = await this.prisma.resume.findFirst({
      where: { id: resumeId, userId, deletedAt: null },
      select: { id: true, storageKey: true },
    });
    if (!resume) throw new NotFoundException('Resume not found');

    try {
      await this.cloudinary.uploader.destroy(resume.storageKey, {
        resource_type: 'raw',
      });
    } catch {
      // Row removal matters more than the orphaned Cloudinary asset.
    }

    await this.prisma.resume.update({
      where: { id: resume.id },
      data: { deletedAt: new Date() },
    });

    return { success: true };
  }

  private uploadToCloudinary(
    userId: string,
    file: ResumeUploadFile,
  ): Promise<{ publicId: string; secureUrl: string }> {
    return new Promise((resolve, reject) => {
      const stream = this.cloudinary.uploader.upload_stream(
        {
          folder: `hirely/resumes/${userId}`,
          resource_type: 'raw',
          use_filename: false,
        },
        (error, result) => {
          if (error || !result) {
            reject(
              error ??
                new BadRequestException(
                  'Resume upload failed. Please try again.',
                ),
            );
            return;
          }
          resolve({
            publicId: result.public_id,
            secureUrl: result.secure_url,
          });
        },
      );

      stream.on('error', reject);
      stream.end(file.buffer);
    });
  }
}
