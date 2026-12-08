import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';
import { SignupDto } from './dto/signupDto.js';
import { Prisma } from '../../generated/prisma/client.js';
import { REFRESH_TOKEN_TTL_MS, TokenService } from './token.service.js';
import { LoginDto } from './dto/loginDto.js';
import jsonwebtoken from 'jsonwebtoken';
import { MailService } from '../mail/mail.service.js';
import { SendOtpDto } from './dto/sendOtpDto.js';
import { VerifyOtpDto } from './dto/verifyOtpDto.js';
import crypto from 'crypto';

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly mail: MailService,
  ) {}

  private normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  generateRandom() {
    return crypto.randomInt(100000, 1000000).toString();
  }

  private async createAndSendOtp(user: { id: string; email: string }) {
    const last = await this.prisma.emailVerificationToken.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (
      last &&
      Date.now() - last.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
      return;
    }

    const otp = this.generateRandom();
    const otpHash = await bcrypt.hash(otp, 10);

    // Invalidate any previous unused OTPs and create the new one atomically.
    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.deleteMany({
        where: { userId: user.id, consumedAt: null },
      }),
      this.prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          otpHash,
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      }),
    ]);

    await this.mail.sendOtp(user.email, otp);
  }

  private async issueSession<T extends { id: string; password: string | null }>(
    user: T,
  ) {
    const accessToken = this.tokenService.generateAccessToken(user.id);
    const refreshToken = this.tokenService.generateRefreshToken(user.id);

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: this.tokenService.hashToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    const { password: _omit, ...safeUser } = user;
    return { accessToken, refreshToken, user: safeUser };
  }

  async sendOtp(otpDto: SendOtpDto) {
    const email = this.normalizeEmail(otpDto.email);
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Same response whether or not the email exists (no user enumeration)
    if (user && !user.emailVerifiedAt) {
      await this.createAndSendOtp(user);
    }

    return {
      message: 'If the email is registered, a verification code has been sent.',
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const email = this.normalizeEmail(dto.email);
    const invalid = new BadRequestException('Invalid or expired code');

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerifiedAt) throw invalid;

    const record = await this.prisma.emailVerificationToken.findFirst({
      where: {
        userId: user.id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) throw invalid;

    // Count the attempt BEFORE comparing, so parallel guesses can't dodge the limit
    const updated = await this.prisma.emailVerificationToken.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    if (updated.attempts > MAX_OTP_ATTEMPTS) throw invalid;

    const ok = await bcrypt.compare(dto.otp, record.otpHash);
    if (!ok) throw invalid;

    const verifiedUser = await this.prisma.$transaction(async (tx) => {
      // updateMany with consumedAt: null guards against double use
      const consumed = await tx.emailVerificationToken.updateMany({
        where: { id: record.id, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      if (consumed.count === 0) throw invalid;

      return tx.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: new Date() },
      });
    });

    return this.issueSession(verifiedUser);
  }

  async signup(signupDto: SignupDto) {
    const email = this.normalizeEmail(signupDto.email);
    const hashedPassword = await bcrypt.hash(signupDto.password, 10);

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing?.emailVerifiedAt) {
      throw new ConflictException('Email already exist');
    }

    let user;
    try {
      user = existing
        ? // abandoned unverified signup: let them retry with new details
          await this.prisma.user.update({
            where: { id: existing.id },
            data: { name: signupDto.name, password: hashedPassword },
          })
        : await this.prisma.user.create({
            data: { name: signupDto.name, email, password: hashedPassword },
          });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already exist');
      }
      throw error;
    }

    await this.createAndSendOtp(user);

    return { message: 'Verification code sent to your email', email };
  }

  async login(loginDto: LoginDto) {
    const email = this.normalizeEmail(loginDto.email);
    const user = await this.prisma.user.findUnique({ where: { email } });

    const passwordValid = user?.password
      ? await bcrypt.compare(loginDto.password, user.password)
      : false;

    if (!user || !passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Only reveal this after the password is correct
    if (!user.emailVerifiedAt) {
      throw new ForbiddenException('Email not verified');
    }

    return this.issueSession(user);
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) {
      return;
    }

    await this.prisma.refreshToken.updateMany({
      where: {
        tokenHash: this.tokenService.hashToken(refreshToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  async getCurrentUser(accessToken?: string) {
    if (!accessToken) {
      throw new UnauthorizedException('Authentication required');
    }

    let payload;
    try {
      payload = this.tokenService.verifyAccessToken(accessToken);
    } catch (error) {
      if (error instanceof jsonwebtoken.JsonWebTokenError) {
        throw new UnauthorizedException('Invalid or expired access token');
      }
      throw error;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { password: _omit, ...safeUser } = user;
    return safeUser;
  }
}
