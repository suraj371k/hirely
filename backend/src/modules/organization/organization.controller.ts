import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import {
  AccessTokenGuard,
  type AuthenticatedRequest,
} from '../auth/guards/access-token.guard.js';
import { CreateOrganizationDto } from './dto/create-organization.dto.js';
import { OrganizationService } from './organization.service.js';

@Controller('organizations')
@UseGuards(AccessTokenGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get('me')
  getMine(@Req() request: AuthenticatedRequest) {
    return this.organizationService.getMine(request.userId);
  }

  @Get('members')
  getMembers(@Req() request: AuthenticatedRequest) {
    return this.organizationService.getMembers(request.userId);
  }
  @Post()
  create(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateOrganizationDto,
  ) {
    return this.organizationService.create(request.userId, dto);
  }
}
