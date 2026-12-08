import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  // 32 random bytes, hex encoded (returned by POST /auth/verify-reset-otp)
  @IsString()
  @Matches(/^[a-f0-9]{64}$/, { message: 'Invalid reset token' })
  token: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt ignores everything past 72 bytes
  newPassword: string;
}
