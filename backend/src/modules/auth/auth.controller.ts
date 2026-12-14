import { Body, Controller, Get, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { SignupDto } from './dto/signupDto.js';
import { LoginDto } from './dto/loginDto.js';
import { ACCESS_TOKEN_TTL_MS, REFRESH_TOKEN_TTL_MS } from './token.service.js';
import { SendOtpDto } from './dto/sendOtpDto.js';
import { VerifyOtpDto } from './dto/verifyOtpDto.js';
import { Throttle } from '@nestjs/throttler';
import { ForgotPasswordDto } from './dto/forgotPasswordDto.js';
import { VerifyResetOtpDto } from './dto/verifyResetOtpDto.js';
import { ResetPasswordDto } from './dto/resetPasswordDto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private getCookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
    };
  }

  private setAuthCookies(
    response: Response,
    accessToken: string,
    refreshToken: string,
  ) {
    const cookieOptions = this.getCookieOptions();
    response.cookie('access_token', accessToken, {
      ...cookieOptions,
      maxAge: ACCESS_TOKEN_TTL_MS,
    });
    response.cookie('refresh_token', refreshToken, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_TTL_MS,
    });
  }

  @Throttle({ default: { limit: 3 } })
  @Post('send-otp')
  sendOtp(@Body() otpDto: SendOtpDto) {
    return this.authService.sendOtp(otpDto);
  }

  @Throttle({ default: { limit: 5 } })
  @Post('verify-otp')
  async verifyOtp(
    @Body() verifyOtpDto: VerifyOtpDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.verifyOtp(verifyOtpDto);
    this.setAuthCookies(response, accessToken, refreshToken);

    return { user, redirectTo: await this.authService.getPostAuthRedirect(user) };
  }

  @Throttle({ default: { limit: 10 } })
  @Post('signup')
  signupUser(@Body() signupDto: SignupDto) {
    return this.authService.signup(signupDto);
  }

  @Throttle({ default: { limit: 10 } })
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.login(loginDto);
    this.setAuthCookies(response, accessToken, refreshToken);

    return { user, redirectTo: await this.authService.getPostAuthRedirect(user) };
  }

  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.logout(request.cookies?.refresh_token);

    const cookieOptions = this.getCookieOptions();
    response.clearCookie('access_token', cookieOptions);
    response.clearCookie('refresh_token', cookieOptions);

    return { message: 'Logged out' };
  }

  @Throttle({ default: { limit: 10 } })
  @Post('refresh')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { accessToken, refreshToken, user } = await this.authService.refresh(
      request.cookies?.refresh_token,
    );
    this.setAuthCookies(response, accessToken, refreshToken);

    return { user };
  }

  @Throttle({ default: { limit: 3 } })
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Throttle({ default: { limit: 5 } })
  @Post('verify-reset-otp')
  verifyResetOtp(@Body() dto: VerifyResetOtpDto) {
    return this.authService.verifyResetOtp(dto);
  }

  @Throttle({ default: { limit: 5 } })
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Get('me')
  getCurrentUser(@Req() request: Request) {
    return this.authService.getCurrentUser(request.cookies?.access_token);
  }
}
