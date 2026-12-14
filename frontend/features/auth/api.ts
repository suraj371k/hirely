import { apiClient } from "@/lib/apiClient";
import {
  AuthResponse,
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  MessageResponse,
  SendOtpInput,
  SignupInput,
  SignupResponse,
  VerifyInput,
  VerifyResetOtpInput,
} from "./schema";

export const signup = async (data: SignupInput): Promise<SignupResponse> => {
  const res = await apiClient.post("/auth/signup", data);
  return res.data;
};

export const login = async (data: LoginInput): Promise<AuthResponse> => {
  const res = await apiClient.post("/auth/login", data);
  return res.data;
};

export const getCurrentUser = async (): Promise<AuthUser> => {
  const res = await apiClient.get("/auth/me");
  return res.data;
};

export const logout = async (): Promise<MessageResponse> => {
  const res = await apiClient.post("/auth/logout");
  return res.data;
};

export const verifyEmail = async (data: VerifyInput): Promise<AuthResponse> => {
  const res = await apiClient.post("/auth/verify-otp", data);
  return res.data;
};

export const sendOtp = async (data: SendOtpInput): Promise<MessageResponse> => {
  const res = await apiClient.post("/auth/send-otp", data);
  return res.data;
};

export const forgotPassword = async (
  data: ForgotPasswordInput,
): Promise<MessageResponse> => {
  const res = await apiClient.post("/auth/forgot-password", data);
  return res.data;
};

export const verifyResetOtp = async (
  data: VerifyResetOtpInput,
): Promise<{ resetToken: string }> => {
  const res = await apiClient.post("/auth/verify-reset-otp", data);
  return res.data;
};

export const resetPassword = async (data: {
  token: string;
  newPassword: string;
}): Promise<MessageResponse> => {
  const res = await apiClient.post("/auth/reset-password", data);
  return res.data;
};
