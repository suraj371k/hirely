"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";

import { useCurrentUser } from "@/features/auth/hooks";
import { useMyOrganization } from "./hooks";

// Same access rules as DashboardShell, for pages that live outside the
// sidebar layout: logged-in employer with an organization, else redirect.
export function useEmployerAccess() {
  const router = useRouter();
  const { data: user, error: userError } = useCurrentUser();
  const { data: orgData } = useMyOrganization();

  const organization = orgData?.organization ?? null;
  const unauthenticated =
    isAxiosError(userError) && userError.response?.status === 401;
  const notEmployer = user !== undefined && user.type !== "COMPANY";
  const needsOrganization =
    user !== undefined &&
    !notEmployer &&
    orgData !== undefined &&
    organization === null;

  useEffect(() => {
    if (unauthenticated) router.replace("/login");
    else if (notEmployer) router.replace("/");
    else if (needsOrganization) router.replace("/create-organization");
  }, [unauthenticated, notEmployer, needsOrganization, router]);

  return {
    ready: Boolean(user && organization && !notEmployer),
    loadFailed: Boolean(userError) && !unauthenticated,
    organization,
  };
}
