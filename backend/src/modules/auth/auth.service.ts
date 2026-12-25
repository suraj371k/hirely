import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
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
import { ForgotPasswordDto } from './dto/forgotPasswordDto.js';
import { VerifyResetOtpDto } from './dto/verifyResetOtpDto.js';
import { ResetPasswordDto } from './dto/resetPasswordDto.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly mail: MailService,
  ) {}

  private readonly logger = new Logger(AuthService.name);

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
    ], { maxWait: 10_000, timeout: 30_000 });

    await this.mail.sendOtp(user.email, otp);
  }

  private async issueSession<
    T extends { id: string; password: string | null },
  >(user: T, tx?: Prisma.TransactionClient) {
    const accessToken = this.tokenService.generateAccessToken(user.id);
    const refreshToken = this.tokenService.generateRefreshToken(user.id);

    await (tx ?? this.prisma).refreshToken.create({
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
    }, { maxWait: 10_000, timeout: 30_000 });

    return this.issueSession(verifiedUser);
  }

  // Employers go to the create-organization page until they have one,
  // then to the dashboard. Candidates go home.
  async getPostAuthRedirect(user: { id: string; type: string }) {
    if (user.type !== 'COMPANY') return '/';

    const membership = await this.prisma.membership.findFirst({
      where: { userId: user.id },
      select: { id: true },
    });

    return membership ? '/admin/dashboard' : '/create-organization';
  }

  async signup(signupDto: SignupDto) {
    const email = this.normalizeEmail(signupDto.email);
    const hashedPassword = await bcrypt.hash(signupDto.password, 10);
    // Only accept known values, even if request validation is bypassed
    const type = signupDto.role === 'COMPANY' ? 'COMPANY' : 'CANDIDATE';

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
            data: { name: signupDto.name, password: hashedPassword, type },
          })
        : await this.prisma.user.create({
            data: { name: signupDto.name, email, password: hashedPassword, type },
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

  async refresh(refreshToken?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token required');
    }

    let payload;
    try {
      payload = this.tokenService.verifyRefreshToken(refreshToken);
    } catch (error) {
      if (error instanceof jsonwebtoken.JsonWebTokenError) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }
      throw error;
    }

    const tokenHash = this.tokenService.hashToken(refreshToken);

    return this.prisma.$transaction(async (tx) => {
      const record = await tx.refreshToken.findUnique({
        where: { tokenHash },
      });
      if (
        !record ||
        record.revokedAt ||
        record.expiresAt <= new Date() ||
        record.userId !== payload.sub
      ) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      // Rotate: atomically revoke the presented token before issuing its
      // replacement, so a replayed refresh token can only be used once.
      const revoked = await tx.refreshToken.updateMany({
        where: { id: record.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count !== 1) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      const user = await tx.user.findUnique({
        where: { id: record.userId },
      });
      if (!user) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      return this.issueSession(user, tx);
    }, { maxWait: 10_000, timeout: 30_000 });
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

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = this.normalizeEmail(dto.email);
    const generic = {
      message:
        'If the email is registered, a password reset code has been sent.',
    };

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      this.logger.warn(`Forgot password: no account for ${email}, nothing sent`);
      return generic;
    }

    const last = await this.prisma.passwordResetOtp.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });
    if (
      last &&
      Date.now() - last.createdAt.getTime() < OTP_RESEND_COOLDOWN_MS
    ) {
      const waitSeconds = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - (Date.now() - last.createdAt.getTime())) / 1000,
      );
      this.logger.warn(
        `Forgot password: cooldown active for ${email}, nothing sent (try again in ${waitSeconds}s)`,
      );
      return generic;
    }

    const otp = this.generateRandom();

    const otpHash = await bcrypt.hash(otp, 10);

    await this.prisma.$transaction([
      this.prisma.passwordResetOtp.deleteMany({
        where: { userId: user.id, consumedAt: null },
      }),
      this.prisma.passwordResetOtp.create({
        data: {
          userId: user.id,
          otpHash,
          expiresAt: new Date(Date.now() + OTP_TTL_MS),
        },
      }),
    ], { maxWait: 10_000, timeout: 30_000 });

    try {
      await this.mail.sendOtp(email, otp);
    } catch (err) {
      // Don't surface this to the client, or you reintroduce enumeration.
      // MailService already logged the detailed SMTP error.
      this.logger.error(
        `Forgot password: reset code for user ${user.id} was created but the email failed to send`,
      );
    }

    return generic;
  }

  async verifyResetOtp(dto: VerifyResetOtpDto) {
    const email = this.normalizeEmail(dto.email);
    const invalid = new BadRequestException('Invalid or expired code');

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw invalid;

    const record = await this.prisma.passwordResetOtp.findFirst({
      where: {
        userId: user.id,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) throw invalid;

    // Count the attempt BEFORE comparing, so parallel guesses can't dodge the limit
    const updated = await this.prisma.passwordResetOtp.update({
      where: { id: record.id },
      data: { attempts: { increment: 1 } },
    });
    if (updated.attempts > MAX_OTP_ATTEMPTS) throw invalid;

    const ok = await bcrypt.compare(dto.otp, record.otpHash);
    if (!ok) throw invalid;

    // Raw token goes to the client; only its hash is stored (same as refresh tokens)
    const resetToken = crypto.randomBytes(32).toString('hex');

    await this.prisma.$transaction(
      async (tx) => {
        // consumedAt: null guard means one OTP can only ever mint one token
        const consumed = await tx.passwordResetOtp.updateMany({
          where: { id: record.id, consumedAt: null },
          data: { consumedAt: new Date() },
        });
        if (consumed.count === 0) throw invalid;

        // Only the newest token should be usable
        await tx.passwordResetToken.deleteMany({
          where: { userId: user.id, usedAt: null },
        });
        await tx.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash: this.tokenService.hashToken(resetToken),
            expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
          },
        });
      },
      { maxWait: 10_000, timeout: 30_000 },
    );

    return { resetToken };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const invalid = new BadRequestException('Invalid or expired reset token');

    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: this.tokenService.hashToken(dto.token) },
    });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw invalid;
    }

    const hashedPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.$transaction(
      async (tx) => {
        // usedAt: null guard stops the same token being replayed in parallel
        const used = await tx.passwordResetToken.updateMany({
          where: { id: record.id, usedAt: null },
          data: { usedAt: new Date() },
        });
        if (used.count === 0) throw invalid;

        await tx.user.update({
          where: { id: record.userId },
          data: { password: hashedPassword },
        });

        // Kill every existing session: whoever knew the old password is logged out
        await tx.refreshToken.updateMany({
          where: { userId: record.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });

        // Any other outstanding reset codes are now void
        await tx.passwordResetOtp.updateMany({
          where: { userId: record.userId, consumedAt: null },
          data: { consumedAt: new Date() },
        });
      },
      { maxWait: 10_000, timeout: 30_000 },
    );

    return { message: 'Password reset successful. Please log in.' };
  }
}
