"use client";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/features/auth/hooks";

export default function PublicJobHeader({
  organizationName,
}: {
  organizationName?: string;
}) {
  const { data: user } = useCurrentUser();
  const isLoggedIn = Boolean(user);

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        {organizationName ? (
          <Link
            href="/candidate/jobs"
            className="flex items-center gap-2 outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
          >
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-md border border-zinc-300 bg-white text-[11px] font-semibold text-zinc-700"
            >
              {organizationName.charAt(0).toUpperCase()}
            </span>
            <span className="text-[13px] font-semibold text-zinc-950">
              {organizationName}
            </span>
          </Link>
        ) : (
          <Link
            href="/candidate/jobs"
            className="text-[13px] font-semibold text-zinc-950 outline-none focus-visible:ring-[3px] focus-visible:ring-blue-600/20"
          >
            Jobs
          </Link>
        )}

        {isLoggedIn ? (
          <span className="text-[13px] text-zinc-600">
            Hi, {user?.name.split(/\s+/)[0]}
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              className="h-8 rounded-md px-3 text-[13px] font-medium text-zinc-700 shadow-none hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Link href="/login">Log in</Link>
            </Button>
            <Button
              asChild
              className="h-8 rounded-md bg-[#2563EB] px-3.5 text-[13px] font-medium text-white shadow-none hover:bg-[#1D4ED8]"
            >
              <Link href="/signup">Sign up</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
