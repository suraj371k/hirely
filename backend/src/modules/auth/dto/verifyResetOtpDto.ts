import { VerifyOtpDto } from './verifyOtpDto.js';

// Same shape as the signup OTP check ({ email, otp }), kept as its own class
// so the reset flow can change independently of email verification.
export class VerifyResetOtpDto extends VerifyOtpDto {}
