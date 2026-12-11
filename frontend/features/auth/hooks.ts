import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  forgotPassword,
  login,
  resetPassword,
  sendOtp,
  signup,
  verifyEmail,
  verifyResetOtp,
} from "./api";
import { useRouter } from "next/navigation";

const authKey = ["me"];

// Where to send the user once they're logged in (after login or email verification).
// Change this to your dashboard / onboarding route when it exists.
const POST_AUTH_REDIRECT = "/";

export function useSignup() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: signup,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: authKey });
      router.push(`/verify-email?email=${encodeURIComponent(data.email)}`);
    },
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      queryClient.setQueryData(authKey, data.user);
      router.replace(POST_AUTH_REDIRECT);
    },
    onError: async (error, variables) => {
      if (isAxiosError(error) && error.response?.status === 403) {
        try {
          await sendOtp({ email: variables.email });
        } catch {}
        router.push(
          `/verify-email?email=${encodeURIComponent(variables.email)}`,
        );
      }
    },
  });
}

export function useVerifySignupOtp() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => {
      // The backend has already set the auth cookies; cache the user so the
      // rest of the app sees them as logged in without another round trip.
      queryClient.setQueryData(authKey, data.user);
      router.replace(POST_AUTH_REDIRECT);
    },
  });
}

export function useSendOtp() {
  return useMutation({
    mutationFn: sendOtp,
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: forgotPassword,
  });
}

export function useVerifyResetOtp() {
  const router = useRouter();

  return useMutation({
    mutationFn: verifyResetOtp,
    onSuccess: ({ resetToken }, { email }) => {
      window.sessionStorage.setItem("passwordResetToken", resetToken);
      router.push(
        `/forgot-password/set-new-password?email=${encodeURIComponent(email)}`,
      );
    },
  });
}

export function useResetPassword() {
  const router = useRouter();

  return useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      window.sessionStorage.removeItem("passwordResetToken");
      router.replace("/forgot-password/password-updated");
    },
  });
}
