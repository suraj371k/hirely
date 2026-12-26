import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { ResumeUploadFile } from './resume.service.js';
import { Throttle } from '@nestjs/throttler';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { ResumeService, MAX_RESUME_BYTES } from './resume.service.js';

@Controller('resumes')
@UseGuards(AccessTokenGuard)
export class ResumesController {
  constructor(private readonly resumeService: ResumeService) {}

  @Get()
  list(@Req() request: AuthenticatedRequest) {
    return this.resumeService.listMine(request.userId);
  }

  @Post('upload')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @UseInterceptors(
    FileInterceptor('resume', {
      storage: undefined, // memory — streamed straight to Cloudinary
      limits: { fileSize: MAX_RESUME_BYTES },
    }),
  )
  upload(
    @Req() request: AuthenticatedRequest,
    @UploadedFile() file: ResumeUploadFile,
  ) {
    return this.resumeService.upload(request.userId, file);
  }

  @Delete(':id')
  remove(
    @Req() request: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.resumeService.removeMine(request.userId, id);
  }
}
