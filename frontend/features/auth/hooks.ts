import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  forgotPassword,
  getCurrentUser,
  login,
  logout,
  resetPassword,
  sendOtp,
  signup,
  verifyEmail,
  verifyResetOtp,
} from "./api";
import { useRouter } from "next/navigation";

const authKey = ["me"];

// Fallback if the backend doesn't send a redirect. The backend normally decides:
// employers without an organization go to /create-organization.
// Change this to your dashboard route when it exists.
const POST_AUTH_REDIRECT = "/";

export function useSignup() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: signup,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: authKey });
      // role=company lets the verify page link back to the company signup
      const roleParam = variables.role === "COMPANY" ? "&role=company" : "";
      router.push(
        `/verify-email?email=${encodeURIComponent(data.email)}${roleParam}`,
      );
    },
  });
}

// The logged-in user (GET /auth/me). Errors with a 401 when not logged in.
export function useCurrentUser() {
  return useQuery({
    queryKey: authKey,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logout,
    // Leave even if the request fails, so the user is never stuck on a page
    onSettled: () => {
      queryClient.clear();
      router.replace("/login");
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
      router.replace(data.redirectTo ?? POST_AUTH_REDIRECT);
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
      router.replace(data.redirectTo ?? POST_AUTH_REDIRECT);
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
