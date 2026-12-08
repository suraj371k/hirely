import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID, createHash } from 'crypto';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;
export const ACCESS_TOKEN_TTL_MS = ACCESS_TOKEN_TTL_SECONDS * 1000;
export const REFRESH_TOKEN_TTL_MS = REFRESH_TOKEN_TTL_SECONDS * 1000;

export interface TokenPayload {
  sub: string;
}

@Injectable()
export class TokenService {
  constructor(private readonly jwt: JwtService) {}

  private getSecret(name: 'ACCESS_TOKEN_SECRET' | 'REFRESH_TOKEN_SECRET') {
    const secret = process.env[name];
    if (!secret) {
      throw new Error(`${name} is not set in .env`);
    }
    return secret;
  }

  generateAccessToken(userId: string): string {
    return this.jwt.sign(
      { sub: userId },
      {
        secret: this.getSecret('ACCESS_TOKEN_SECRET'),
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      },
    );
  }

  generateRefreshToken(userId: string): string {
    return this.jwt.sign(
      { sub: userId },
      {
        secret: this.getSecret('REFRESH_TOKEN_SECRET'),
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
        jwtid: randomUUID(), // keeps every refresh token unique
      },
    );
  }

  verifyAccessToken(token: string): TokenPayload {
    return this.jwt.verify<TokenPayload>(token, {
      secret: this.getSecret('ACCESS_TOKEN_SECRET'),
    });
  }

  verifyRefreshToken(token: string): TokenPayload {
    return this.jwt.verify<TokenPayload>(token, {
      secret: this.getSecret('REFRESH_TOKEN_SECRET'),
    });
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
