import { isAxiosError } from "axios";

export function passwordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;
  return score;
}

/**
 * Turns any thrown error into a message safe to show in the UI.
 * Handles Nest's `{ message: string | string[] }` error body and the
 * throttler's 429.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (!isAxiosError(error)) return fallback;

  if (!error.response) {
    return "Can't reach the server. Check your connection and try again.";
  }

  if (error.response.status === 429) {
    return "Too many attempts. Please wait a minute and try again.";
  }

  const message = (error.response.data as { message?: string | string[] })
    ?.message;
  if (Array.isArray(message)) return message[0] ?? fallback;
  if (typeof message === "string" && message) return message;

  return fallback;
}
