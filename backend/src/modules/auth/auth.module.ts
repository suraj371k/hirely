import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { PrismaModule } from '../../infrastructure/prisma/prisma.module.js';
import { AuthService } from './auth.service.js';
import { TokenService } from './token.service.js';
import { MailModule } from '../mail/mail.module.js';

@Module({
  imports: [PrismaModule, JwtModule.register({}), MailModule],
  controllers: [AuthController],
  providers: [AuthService, TokenService],
  exports: [TokenService],
})
export class AuthModule {}
