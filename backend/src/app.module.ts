import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { OrganizationModule } from './modules/organization/organization.module.js';
import { UsageModule } from './modules/usage/usage.module.js';
import { InterviewModule } from './modules/interview/interview.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { JobsModule } from './modules/jobs/jobs.module.js';
import { ApplyModule } from './modules/apply/apply.module.js';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './modules/health/health.module.js';
import { ResumesModule } from './modules/resumes/resumes.module.js';
import { CloudinaryModule } from './config/cloudinary.module.js';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    OrganizationModule,
    UsageModule,
    InterviewModule,
    JobsModule,
    ApplyModule,
    ResumesModule,
    CloudinaryModule,
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          // Global ceiling per IP. Sensitive endpoints (OTP, login, refresh)
          // pin stricter per-route limits via @Throttle — see AuthController.
          // 10/min here is unusable for a dashboard SPA: one page load fires
          // ~8 requests and refetches push it over, causing 429 storms.
          ttl: 60000,
          limit: 100,
        },
      ],
    }),
    HealthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
