import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { ApplyService } from './apply.service.js';
import { ApplyDto } from './dto/applyDto.js';

@Controller('jobs')
@UseGuards(AccessTokenGuard)
export class ApplyController {
  constructor(private readonly applyService: ApplyService) {}

  // POST /jobs/:slug/apply: a logged-in candidate applies to a published job
  @Post(':slug/apply')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  apply(
    @Req() request: AuthenticatedRequest,
    @Param('slug') slug: string,
    @Body() dto: ApplyDto,
  ) {
    return this.applyService.apply(request.userId, slug, dto);
  }
}
