import axios, { type InternalAxiosRequestConfig } from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
});

// Access tokens last 15 minutes; when one expires the API returns 401 and the
// interceptor below exchanges the refresh_token cookie (7 days) for a new pair
// via POST /auth/refresh, then retries the original request once.
//
// Credential endpoints are excluded: a 401 there means bad credentials, not an
// expired session, and refreshing would mask the real error (or loop).
const SKIP_REFRESH_PATHS = [
  "/auth/login",
  "/auth/signup",
  "/auth/verify-otp",
  "/auth/send-otp",
  "/auth/forgot-password",
  "/auth/verify-reset-otp",
  "/auth/reset-password",
  "/auth/logout",
  "/auth/refresh",
];

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

function isSkipRefreshUrl(url?: string) {
  return SKIP_REFRESH_PATHS.some((path) => url?.includes(path));
}

// Single-flight: concurrent 401s share one in-flight refresh request and
// each retries its own request when it resolves. Uses a bare axios call so
// the refresh request itself never passes through this interceptor.
let refreshPromise: Promise<void> | null = null;

function refreshSession(): Promise<void> {
  refreshPromise ??= (async () => {
    try {
      await axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true });
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !original ||
      original._retry ||
      isSkipRefreshUrl(original.url)
    ) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      await refreshSession();
    } catch {
      // Refresh token missing/expired/revoked: surface the original 401 so
      // callers handle it (e.g. the dashboard shell redirects to /login).
      return Promise.reject(error);
    }

    return apiClient(original);
  },
);
