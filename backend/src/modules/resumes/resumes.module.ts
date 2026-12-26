import { Module } from '@nestjs/common';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ResumesController } from './resumes.controller.js';
import { ResumeService } from './resume.service.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ResumesController],
  providers: [ResumeService],
  exports: [ResumeService],
})
export class ResumesModule {}
