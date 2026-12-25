import { Module } from '@nestjs/common';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { ApplyController } from './apply.controller.js';
import { ApplyService } from './apply.service.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ApplyController],
  providers: [ApplyService],
})
export class ApplyModule {}
