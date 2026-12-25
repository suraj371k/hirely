import { Controller, Get, Param, Query } from '@nestjs/common';
import { PublicJobsQueryDto } from './dto/public-jobs-query.dto.js';
import { JobsService } from './jobs.service.js';

@Controller('public/jobs')
export class PublicJobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  list(@Query() query: PublicJobsQueryDto) {
    return this.jobsService.publicList(query);
  }
  @Get('facets')
  facets() {
    return this.jobsService.publicFacets();
  }

  @Get(':slug')
  getOne(@Param('slug') slug: string) {
    return this.jobsService.publicBySlug(slug);
  }
}
