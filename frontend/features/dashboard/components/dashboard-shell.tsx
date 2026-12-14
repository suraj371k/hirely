"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useCurrentUser } from "@/features/auth/hooks";
import { useMyOrganization } from "@/features/organization/hooks";
import AppSidebar, { AppSidebarSkeleton } from "./app-sidebar";
import DashboardTopbar from "./dashboard-topbar";

function FullPageMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center bg-white">
      <p className="text-[13px] text-zinc-500">{children}</p>
    </div>
  );
}

// Wraps every dashboard page: makes sure the visitor is a logged-in employer
// with an organization, then renders the sidebar + topbar around the page.
export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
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

  if (userError && !unauthenticated) {
    return (
      <FullPageMessage>
        We couldn&apos;t load your account. Please refresh the page.
      </FullPageMessage>
    );
  }

  // The layout and the page are always rendered (Next.js needs the page segment
  // in the tree for instant navigation). Until access is confirmed the sidebar
  // shows skeletons and the page content is kept hidden.
  const ready = Boolean(user && organization && !notEmployer);

  return (
    <SidebarProvider>
      {user && organization && ready ? (
        <AppSidebar user={user} organization={organization} />
      ) : (
        <AppSidebarSkeleton />
      )}
      <SidebarInset>
        <DashboardTopbar organizationName={ready ? organization?.name : undefined} />
        <main
          aria-busy={!ready}
          className={`flex-1 p-6 ${ready ? "" : "invisible"}`}
        >
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
