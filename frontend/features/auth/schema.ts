import * as z from "zod";

// signup schema
export const SignupSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["CANDIDATE", "COMPANY"], "Please select a role"),
});

export type SignupInput = z.infer<typeof SignupSchema>;
export type SignupRole = SignupInput["role"];

// What the user fills in on the signup pages. The role is not a form field:
// /signup always sends CANDIDATE and /signup/company always sends COMPANY.
export const SignupFormSchema = SignupSchema.omit({ role: true });
export type SignupFormInput = z.infer<typeof SignupFormSchema>;

// login schema
export const LoginSchema = z.object({
  email: z.email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof LoginSchema>;

// verify otp schema
export const verifyOtpSchema = z.object({
  email: z.email("Please enter a valid email address"),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export type VerifyInput = z.infer<typeof verifyOtpSchema>;

// send otp schema
export const SendOtpSchema = z.object({
  email: z.email(),
});

export type SendOtpInput = z.infer<typeof SendOtpSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email address"),
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export const VerifyResetOtpSchema = verifyOtpSchema;

export type VerifyResetOtpInput = z.infer<typeof VerifyResetOtpSchema>;

export const ResetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be no more than 72 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;

// Responses (match what the backend actually returns)
export const AuthUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  authType: z.string(),
  type: z.string(),
  avatarUrl: z.string().nullable(),
  emailVerifiedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

// POST /auth/login and POST /auth/verify-otp -> { user, redirectTo } (tokens are in httpOnly cookies)
// redirectTo is decided by the backend: "/create-organization" for employers without an org, otherwise "/"
export type AuthResponse = { user: AuthUser; redirectTo: string };

// POST /auth/signup -> { message, email }
export type SignupResponse = { message: string; email: string };

// POST /auth/send-otp -> { message }
export type MessageResponse = { message: string };
